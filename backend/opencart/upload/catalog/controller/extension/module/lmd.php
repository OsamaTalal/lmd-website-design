<?php
/**
 * La Maison Dorée storefront API for OpenCart 3.0.3.x (PHP 7.1+).
 *
 * The new site is static HTML. Everything that must be trusted (price, stock, delivery cost,
 * totals, the order itself) is worked out here from the store's own database. The browser only
 * sends product ids and quantities, never prices.
 *
 * Public:  products, quote, order, pay, status, lead, notify, consult, geocode, feed, reviews, review
 * Private: cron (needs the key from the module settings)
 */
class ControllerExtensionModuleLmd extends Controller {
	const METHODS = array('apple', 'mada', 'card', 'tabby', 'tamara', 'cod');

	/* ---------- endpoints ---------- */

	public function products() {
		$this->boot('GET');
		$out = array();
		foreach ($this->model_extension_module_lmd->getProducts() as $row) {
			$out[$this->publicId($row['product_id'])] = array('price' => $this->gross($row), 'stock' => $this->inStock($row), 'r' => (float)$row['rating'], 'n' => (int)$row['reviews']);
		}
		$this->response->addHeader('Cache-Control: public, max-age=300');
		$this->json(array('products' => $out));
	}

	public function quote() {
		$in = $this->boot('POST');
		$this->json($this->price($in));
	}

	public function order() {
		$in = $this->boot('POST');
		$this->limit('order', 12);

		$pay = isset($in['pay']) && in_array($in['pay'], self::METHODS, true) ? $in['pay'] : '';
		$code = $pay ? (string)$this->setting('pay_' . $pay) : '';
		if (!$code || !$this->config->get('payment_' . $code . '_status')) {
			$this->fail('payment_unavailable', 'طريقة الدفع غير متاحة حاليًا، اختر طريقة أخرى.', 'This payment method is not available right now. Please choose another.');
		}

		$a = isset($in['address']) && is_array($in['address']) ? $in['address'] : array();
		$phone = $this->phone($this->str($a, 'phone', 20));
		$name = $this->str($a, 'name', 64);
		$city = $this->str($a, 'city', 64);
		$district = $this->str($a, 'district', 100);
		$street = $this->str($a, 'street', 128);
		if (!$phone || utf8_strlen($name) < 3 || !$city || !$district || !$street) {
			$this->fail('address', 'تأكد من رقم الجوال والعنوان.', 'Please check the mobile number and address.');
		}
		$email = $this->str($a, 'email', 96);
		if ($email && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
			$email = '';
		}

		$q = $this->price($in);
		if (!$q['lines']) {
			$this->fail('empty', 'السلة فارغة.', 'Your cart is empty.');
		}
		if ($q['sold_out']) {
			$this->fail('sold_out', 'نفدت إحدى القطع أثناء الطلب: ' . implode('، ', $q['sold_out']), 'A piece sold out while you were ordering: ' . implode(', ', $q['sold_out']));
		}

		$gift = isset($in['gift']) && is_array($in['gift']) ? $in['gift'] : null;
		$notes = array();
		if (preg_match('/^\d{4}-\d\d-\d\d$/', $this->str($in, 'day', 10)) && in_array($this->str($in, 'slot', 3), array('am', 'pm', 'eve'), true)) {
			$notes[] = 'Delivery slot: ' . $in['day'] . ' ' . $in['slot'];
		}
		if (preg_match('/^-?\d{1,2}\.\d+,-?\d{1,3}\.\d+$/', $this->str($in, 'pin', 40))) {
			$notes[] = 'Map: https://www.google.com/maps?q=' . $in['pin'];
		}
		if (preg_match('/^[A-Za-z]{4}\d{4}$/', $this->str($a, 'natl', 8))) {
			$notes[] = 'Short national address: ' . strtoupper($a['natl']);
		}
		if (!empty($q['shipping']['contact'])) {
			$notes[] = 'Delivery cost to be agreed with the customer before delivery.';
		}
		if ($gift) {
			$notes[] = 'GIFT for ' . $this->str($gift, 'gname', 64) . ($this->phone($this->str($gift, 'gphone', 20)) ? ' (+966' . $this->phone($gift['gphone']) . ')' : '')
				. (!empty($gift['ghide']) ? "\nHIDE THE PRICE ON THE INVOICE" : '')
				. ($this->str($gift, 'gmsg', 150) !== '' ? "\nCard: " . $this->str($gift, 'gmsg', 150) : '');
		}

		$attr = isset($in['attr']) && is_array($in['attr']) ? $in['attr'] : array();
		$event_id = preg_match('/^purchase\.[a-z0-9.]{6,60}$/', $this->str($in, 'event_id', 80)) ? $in['event_id'] : 'purchase.' . bin2hex(random_bytes(8));

		$data = $this->orderData($q, array('name' => $name, 'phone' => $phone, 'email' => $email, 'city' => $city, 'district' => $district, 'street' => $street), $code, $pay, implode("\n", $notes), $attr);
		$this->load->model('checkout/order');
		$order_id = $this->model_checkout_order->addOrder($data);
		$this->model_extension_module_lmd->saveOrder($order_id, $event_id, !empty($in['consent']), $attr, $q['lines'], $phone);

		// What the gateway extensions expect to find when they draw their own form.
		$this->session->data['order_id'] = $order_id;
		$this->session->data['lmd_order_id'] = $order_id;
		$this->session->data['lmd_lang'] = $this->lang();
		$this->session->data['payment_method'] = array('code' => $code, 'title' => $data['payment_method'], 'terms' => '', 'sort_order' => 0);
		$this->session->data['shipping_method'] = array('code' => 'lmd.lmd', 'title' => $data['shipping_method'], 'cost' => $q['shipping']['net'], 'tax_class_id' => 0, 'text' => '');
		$address = array('firstname' => $data['payment_firstname'], 'lastname' => $data['payment_lastname'], 'company' => '', 'address_1' => $data['payment_address_1'], 'address_2' => $data['payment_address_2'], 'postcode' => '', 'city' => $city, 'zone_id' => $data['payment_zone_id'], 'zone' => $data['payment_zone'], 'zone_code' => '', 'country_id' => $data['payment_country_id'], 'country' => $data['payment_country'], 'iso_code_2' => 'SA', 'iso_code_3' => 'SAU', 'address_format' => '', 'custom_field' => array());
		$this->session->data['payment_address'] = $address;
		$this->session->data['shipping_address'] = $address;
		$this->session->data['guest'] = array('customer_group_id' => $data['customer_group_id'], 'firstname' => $data['firstname'], 'lastname' => $data['lastname'], 'email' => $data['email'], 'telephone' => $data['telephone'], 'custom_field' => array(), 'shipping_address' => true);
		$this->session->data['comment'] = $data['comment'];
		$this->cart->clear();
		foreach ($q['lines'] as $line) {
			$this->cart->add($line['product_id'], $line['quantity']);
		}

		$out = array('no' => (string)$order_id, 'total' => $q['total']);
		if ($code == 'cod') {
			$this->model_checkout_order->addOrderHistory($order_id, $this->config->get('payment_cod_order_status_id'));
			$out['done'] = $this->thanksUrl($order_id);
		} else {
			$out['pay'] = $this->url->link('extension/module/lmd/pay', '', true);
			$out['inline'] = (bool)$this->setting('inline');
		}
		$this->json($out);
	}

	/** The gateway's own form, on a page that carries only the brand. */
	public function pay() {
		$this->boot('GET', false);
		$code = isset($this->session->data['payment_method']['code']) ? $this->session->data['payment_method']['code'] : '';
		if (empty($this->session->data['lmd_order_id']) || !preg_match('/^[a-z0-9_]+$/i', $code)) {
			$this->response->redirect($this->siteUrl('checkout/'));
		}
		$ar = $this->lang() == 'ar';
		$form = $this->load->controller('extension/payment/' . $code);
		if ($form instanceof Exception || !is_string($form)) {
			$this->log->write('LMD: payment extension "' . $code . '" did not return a form');
			$this->response->redirect($this->siteUrl('checkout/?failed=1'));
		}
		$css = htmlspecialchars($this->siteUrl('static/css/site.css', false), ENT_QUOTES, 'UTF-8');
		$this->response->addHeader('Cache-Control: no-store');
		$this->response->setOutput('<!DOCTYPE html><html lang="' . ($ar ? 'ar' : 'en') . '" dir="' . ($ar ? 'rtl' : 'ltr') . '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>La Maison Dorée</title><link rel="stylesheet" href="' . $css . '"><script src="catalog/view/javascript/jquery/jquery-2.1.1.min.js"></script></head><body class="p-co"><main class="wrap" style="max-width:560px;padding-top:24px">' . $form . '</main></body></html>');
	}

	public function status() {
		$this->boot('GET');
		$id = isset($this->request->get['o']) ? (int)$this->request->get['o'] : 0;
		$key = isset($this->request->get['k']) ? (string)$this->request->get['k'] : '';
		if (!$id || !hash_equals($this->sign($id), $key)) {
			$this->fail('not_found', '', '', 404);
		}
		$row = $this->model_extension_module_lmd->getOrder($id);
		if (!$row) {
			$this->fail('not_found', '', '', 404);
		}
		$items = array();
		foreach (json_decode($row['items'], true) ?: array() as $l) {
			$items[] = array('id' => $this->publicId($l['product_id']), 'q' => (int)$l['quantity']);
		}
		$this->json(array('order' => array('no' => (string)$id, 'total' => (int)round($row['total']), 'event_id' => $row['event_id'], 'items' => $items)));
	}

	/** Phone typed at checkout, with consent: used for one reminder after 1 hour and one after 24 hours. */
	public function lead() {
		$in = $this->boot('POST');
		$this->limit('lead', 20);
		$phone = $this->phone($this->str($in, 'phone', 20));
		if ($phone) {
			$this->model_extension_module_lmd->saveLead($phone, $this->str($in, 'name', 64), $this->items($in), $this->lang());
		}
		$this->json(array('ok' => true));
	}

	public function reviews() {
		$this->boot('GET');
		$id = isset($this->request->get['id']) ? $this->storeId((string)$this->request->get['id']) : 0;
		$out = array();
		foreach ($id ? $this->model_extension_module_lmd->getReviews($id) : array() as $r) {
			$out[] = array('stars' => (int)$r['rating'], 'name' => html_entity_decode($r['author'], ENT_QUOTES, 'UTF-8'), 'text' => html_entity_decode($r['text'], ENT_QUOTES, 'UTF-8'), 'date' => $r['date_added'], 'verified' => (bool)$r['verified']);
		}
		$this->json(array('reviews' => $out));
	}

	/** Nothing appears on the site until someone approves it in Catalog > Reviews. */
	public function review() {
		$in = $this->boot('POST');
		$this->limit('review', 5);
		$id = $this->storeId($this->str($in, 'id', 32));
		$stars = isset($in['stars']) ? (int)$in['stars'] : 0;
		$name = $this->str($in, 'name', 40);
		$text = $this->str($in, 'text', 800);
		if (!$id || !$this->model_extension_module_lmd->getProducts(array($id)) || $stars < 1 || $stars > 5 || utf8_strlen($name) < 2 || utf8_strlen($text) < 10) {
			$this->fail('fields', 'اختر النجوم واكتب اسمك ورأيك.', 'Choose the stars and write your name and opinion.');
		}
		if (!$this->model_extension_module_lmd->saveReview($id, $stars, $name, $text, (int)$this->str($in, 'order', 10), $this->phone($this->str($in, 'phone', 20)))) {
			$this->fail('again', 'وصلنا تقييمك لهذه القطعة من قبل، شكرًا لك.', 'We already have your review of this piece. Thank you.');
		}
		$this->json(array('ok' => true));
	}

	public function notify() {
		$in = $this->boot('POST');
		$this->limit('notify', 20);
		$id = $this->storeId($this->str($in, 'id', 32));
		if ($id) {
			$this->model_extension_module_lmd->saveNotify($id, $this->phone($this->str($in, 'phone', 20)));
		}
		$this->json(array('ok' => true));
	}

	public function consult() {
		$in = $this->boot('POST');
		$this->limit('consult', 6);
		$phone = $this->phone($this->str($in, 'phone', 20));
		$name = $this->str($in, 'name', 64);
		if (!$phone || !$name) {
			$this->fail('fields', 'تأكد من الاسم ورقم الجوال.', 'Please check the name and mobile number.');
		}
		$this->model_extension_module_lmd->send($this->setting('webhook'), array('type' => 'consultation', 'phone' => '966' . $phone, 'name' => $name, 'space' => $this->str($in, 'space', 60), 'note' => $this->str($in, 'note', 500)));
		$mail = new Mail($this->config->get('config_mail_engine'));
		foreach (array('parameter', 'smtp_hostname', 'smtp_username', 'smtp_port', 'smtp_timeout') as $k) {
			$mail->$k = $this->config->get('config_mail_' . $k);
		}
		$mail->smtp_password = html_entity_decode((string)$this->config->get('config_mail_smtp_password'), ENT_QUOTES, 'UTF-8');
		$mail->setTo($this->config->get('config_email'));
		$mail->setFrom($this->config->get('config_email'));
		$mail->setSender('La Maison Dorée');
		$mail->setSubject('طلب استشارة تصميم: ' . $name);
		$mail->setText("الاسم: $name\nالجوال: +966$phone\nالمساحة: " . $this->str($in, 'space', 60) . "\nملاحظات: " . $this->str($in, 'note', 500));
		try {
			$mail->send();
		} catch (Exception $e) {
			$this->log->write('LMD consult mail: ' . $e->getMessage());
		}
		$this->json(array('ok' => true));
	}

	/** Pin to district and street. Works once a Google Geocoding key is saved in the settings. */
	public function geocode() {
		$in = $this->boot('POST');
		$this->limit('geocode', 10);
		$pin = $this->str($in, 'pin', 40);
		$key = $this->setting('maps_key');
		$out = array();
		if ($key && preg_match('/^-?\d{1,2}\.\d+,-?\d{1,3}\.\d+$/', $pin)) {
			$c = curl_init('https://maps.googleapis.com/maps/api/geocode/json?' . http_build_query(array('latlng' => $pin, 'language' => $this->lang(), 'key' => $key)));
			curl_setopt_array($c, array(CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 6));
			$r = json_decode((string)curl_exec($c), true);
			curl_close($c);
			foreach (isset($r['results'][0]['address_components']) ? $r['results'][0]['address_components'] : array() as $p) {
				if (array_intersect(array('sublocality', 'neighborhood'), $p['types']) && empty($out['district'])) {
					$out['district'] = $p['long_name'];
				}
				if (in_array('route', $p['types'])) {
					$out['street'] = $p['long_name'];
				}
			}
		}
		$this->json($out ?: array('ok' => true));
	}

	/** Google-format feed with live price and stock: Meta, TikTok and Snapchat all read it. */
	public function feed() {
		$this->boot('GET', false);
		$file = DIR_APPLICATION . '../feed.xml';
		$xml = is_file($file) ? file_get_contents($file) : '';
		$live = array();
		foreach ($this->model_extension_module_lmd->getProducts() as $row) {
			$live[$this->publicId($row['product_id'])] = array($this->gross($row), $this->inStock($row));
		}
		// Names, links and images come from the build; price and stock from the store, right now.
		$xml = preg_replace_callback('~<item><g:id>([^<]+)</g:id>.*?</item>~s', function ($m) use ($live) {
			if (!isset($live[$m[1]])) {
				return '';
			}
			$x = preg_replace('~<g:price>[^<]*</g:price>~', '<g:price>' . number_format($live[$m[1]][0], 2, '.', '') . ' SAR</g:price>', $m[0]);
			return $live[$m[1]][1] ? $x : preg_replace('~<g:availability>[^<]*</g:availability>~', '<g:availability>out of stock</g:availability>', $x);
		}, $xml);
		$this->response->addHeader('Content-Type: application/xml; charset=utf-8');
		$this->response->setOutput($xml);
	}

	/** Every 10 minutes: abandoned checkout (1h, 24h), refill reminder, review request, back in stock. */
	public function cron() {
		$this->boot('GET', false);
		$key = isset($this->request->get['key']) ? (string)$this->request->get['key'] : '';
		if (!$this->setting('cron_key') || !hash_equals((string)$this->setting('cron_key'), $key)) {
			$this->fail('forbidden', '', '', 403);
		}
		$m = $this->model_extension_module_lmd;
		$hook = $this->setting('webhook');
		$sent = array('abandoned_1h' => 0, 'abandoned_24h' => 0, 'refill' => 0, 'review' => 0, 'back_in_stock' => 0);
		if (!$hook) {
			$this->json(array('sent' => $sent, 'note' => 'No webhook saved, nothing was sent.'));
			return;
		}
		foreach (array('abandoned_1h' => 1, 'abandoned_24h' => 24) as $type => $hours) {
			foreach ($m->dueLeads($hours) as $l) {
				$restore = array();
				foreach (json_decode($l['items'], true) ?: array() as $i) {
					$restore[] = $this->publicId($i['id']) . ':' . (int)$i['q'];
				}
				$url = $this->siteUrl(($l['lang'] == 'ar' ? '' : 'en/') . 'checkout/?restore=' . rawurlencode(implode(',', $restore)), false);
				if ($m->send($hook, array('type' => $type, 'phone' => '966' . $l['phone'], 'name' => $l['name'], 'lang' => $l['lang'], 'url' => $url))) {
					$m->markLead($l['lead_id'], $hours);
					$sent[$type]++;
				}
			}
		}
		foreach (array('refill' => (int)$this->setting('refill_days', 45), 'review' => (int)$this->setting('review_days', 3)) as $type => $days) {
			foreach ($m->dueOrders($type, $days, $this->config->get('config_complete_status')) as $o) {
				$ids = array_map(function ($l) { return $l['product_id']; }, json_decode($o['items'], true) ?: array());
				if ($type == 'refill' && !array_intersect($ids, $m->categoryProducts((string)$this->setting('diffusers')))) {
					$m->markOrder($o['order_id'], $type);
					continue;
				}
				if ($m->send($hook, array('type' => $type, 'phone' => '966' . $o['phone'], 'name' => $o['firstname'], 'order' => $o['order_id'], 'url' => $this->siteUrl($type == 'refill' ? 'fragrance/refills/' : ($ids ? '?review=' . rawurlencode($this->publicId($ids[0])) : ''), false)))) {
					$m->markOrder($o['order_id'], $type);
					$sent[$type]++;
				}
			}
		}
		foreach ($m->dueNotify() as $n) {
			if ($n['phone'] && $m->send($hook, array('type' => 'back_in_stock', 'phone' => '966' . $n['phone'], 'product' => $this->publicId($n['product_id'])))) {
				$m->markNotify($n['notify_id']);
				$sent['back_in_stock']++;
			}
		}
		$this->json(array('sent' => $sent));
	}

	/* ---------- events: bring the customer back to the new site after paying ---------- */

	public function onSuccess(&$route, &$args) {
		if (empty($this->session->data['lmd_order_id'])) {
			return null;
		}
		$id = (int)$this->session->data['lmd_order_id'];
		$this->load->model('extension/module/lmd');
		$row = $this->model_extension_module_lmd->getOrder($id);
		// Only an order the gateway has really confirmed counts as success.
		$ok = $row && (int)$row['order_status_id'] > 0;
		$lang = isset($this->session->data['lmd_lang']) ? $this->session->data['lmd_lang'] : 'ar';
		if ($ok) {
			$this->cart->clear();
			foreach (array('lmd_order_id', 'order_id', 'payment_method', 'shipping_method', 'guest', 'comment', 'payment_address', 'shipping_address', 'lmd_lang') as $k) {
				unset($this->session->data[$k]);
			}
		}
		return $this->leave($ok ? $this->thanksUrl($id, $lang) : $this->siteUrl(($lang == 'ar' ? '' : 'en/') . 'checkout/?failed=1', false));
	}

	public function onFailure(&$route, &$args) {
		if (empty($this->session->data['lmd_order_id'])) {
			return null;
		}
		$lang = isset($this->session->data['lmd_lang']) ? $this->session->data['lmd_lang'] : 'ar';
		unset($this->session->data['lmd_order_id']);
		return $this->leave($this->siteUrl(($lang == 'ar' ? '' : 'en/') . 'checkout/?failed=1', false));
	}

	/** Works whether the gateway page fills the window or sits inside the checkout page. */
	private function leave($url) {
		$j = json_encode($url, JSON_HEX_TAG | JSON_HEX_AMP | JSON_UNESCAPED_SLASHES);
		$this->response->addHeader('Cache-Control: no-store');
		$this->response->setOutput('<!DOCTYPE html><meta charset="utf-8"><title>La Maison Dorée</title><script>(window.top||window).location.replace(' . $j . ')</script><noscript><a href="' . htmlspecialchars($url, ENT_QUOTES, 'UTF-8') . '">La Maison Dorée</a></noscript>');
		return '';
	}

	/* ---------- pricing ---------- */

	private function price($in) {
		$items = $this->items($in);
		$rows = array();
		foreach ($this->model_extension_module_lmd->getProducts(array_column($items, 'id')) as $row) {
			$rows[$row['product_id']] = $row;
		}
		$lines = array();
		$sold = array();
		$sub = $net = 0;
		$large = false;
		$big = $this->model_extension_module_lmd->categoryProducts((string)$this->setting('large'));
		foreach ($items as $i) {
			if (!isset($rows[$i['id']])) {
				continue;
			}
			$r = $rows[$i['id']];
			if (!$this->inStock($r) || ($r['subtract'] && !$this->config->get('config_stock_checkout') && $r['quantity'] < $i['q'] && !$this->preorder($r))) {
				$sold[] = html_entity_decode($r['name'], ENT_QUOTES, 'UTF-8');
			}
			$gross = $this->gross($r);
			$unit = $this->net($gross, $r['tax_class_id']);
			$lines[] = array('product_id' => (int)$r['product_id'], 'name' => $r['name'], 'model' => $r['model'], 'quantity' => $i['q'], 'price' => $unit, 'tax' => $gross - $unit, 'gross' => $gross);
			$sub += $gross * $i['q'];
			$net += $unit * $i['q'];
			$large = $large || in_array((int)$r['product_id'], $big);
		}

		$coupon = null;
		$code = $this->str($in, 'coupon', 20);
		if ($code !== '' && $lines) {
			// OpenCart's own rules decide (dates, limits, minimum, products), through its own cart.
			$this->cart->clear();
			foreach ($lines as $l) {
				$this->cart->add($l['product_id'], $l['quantity']);
			}
			$this->load->model('extension/total/coupon');
			$c = $this->model_extension_total_coupon->getCoupon($code);
			if ($c) {
				$base = 0;
				foreach ($lines as $l) {
					if (!$c['product'] || in_array($l['product_id'], $c['product'])) {
						$base += $l['gross'] * $l['quantity'];
					}
				}
				$amount = (int)round($c['type'] == 'P' ? $base * $c['discount'] / 100 : min($c['discount'], $base));
				if ($amount > 0) {
					$coupon = array('code' => $c['code'], 'amount' => $amount);
				}
			}
		}

		$city = $this->str($in, 'city', 64);
		if ($city === '' && isset($in['address']['city'])) {
			$city = $this->str($in['address'], 'city', 64);
		}
		$ar = $this->lang() == 'ar';
		$fee = (int)$this->setting('fee', 35);
		if ($large && $city !== '' && $city != 'Riyadh') {
			$ship = array('cost' => 0, 'contact' => 1, 'label' => $ar ? 'نتواصل معك بالتكلفة قبل التوصيل' : 'We’ll contact you with the cost before delivery');
		} elseif ($sub >= (int)$this->setting('free', 1500)) {
			$ship = array('cost' => 0, 'label' => $ar ? 'مجاني' : 'Free');
		} else {
			$ship = array('cost' => $fee, 'label' => $fee . ' ' . ($ar ? 'ر.س' : 'SAR'));
		}
		$ship['net'] = $this->net($ship['cost'], (int)$this->setting('tax_class', $rows ? (int)reset($rows)['tax_class_id'] : 0));
		return array('lines' => $lines, 'sold_out' => $sold, 'sub' => $sub, 'net' => $net, 'coupon' => $coupon, 'shipping' => $ship, 'total' => $sub - ($coupon ? $coupon['amount'] : 0) + $ship['cost']);
	}

	/** One VAT-inclusive whole number, the same on the page, in the cart and on the invoice. */
	private function gross($row) {
		$p = $row['special'] !== null ? $row['special'] : ($row['discount'] !== null ? $row['discount'] : $row['price']);
		return (int)round($this->tax->calculate((float)$p, (int)$row['tax_class_id'], true));
	}

	private function net($gross, $tax_class_id) {
		$rate = $this->tax->calculate(1000000, (int)$tax_class_id, true) / 1000000;
		return $rate > 0 ? round($gross / $rate, 4) : (float)$gross;
	}

	private function inStock($r) {
		return $r['quantity'] > 0 || $this->preorder($r) || (bool)$this->config->get('config_stock_checkout');
	}

	private function preorder($r) {
		return (int)$this->setting('preorder_status') && (int)$r['stock_status_id'] == (int)$this->setting('preorder_status');
	}

	/* ---------- the order, in the shape OpenCart stores it ---------- */

	private function orderData($q, $a, $code, $pay, $comment, $attr) {
		$parts = preg_split('/\s+/u', $a['name'], 2);
		$first = $parts[0];
		$last = isset($parts[1]) ? $parts[1] : '.';
		$this->load->model('localisation/country');
		$country_id = (int)$this->setting('country_id', 184);
		$country = $this->model_localisation_country->getCountry($country_id);
		$ar = $this->lang() == 'ar';
		$names = array('apple' => 'Apple Pay', 'mada' => $ar ? 'مدى' : 'mada', 'card' => $ar ? 'بطاقة ائتمانية' : 'Visa / Mastercard', 'tabby' => 'Tabby', 'tamara' => 'Tamara', 'cod' => $ar ? 'الدفع عند الاستلام' : 'Cash on delivery');
		$email = $a['email'] ?: $a['phone'] . '@' . $this->setting('guest_domain', 'guest.lamaisondoree.com');
		$customer = $this->customer->isLogged();
		$d = array(
			'invoice_prefix' => $this->config->get('config_invoice_prefix'),
			'store_id' => (int)$this->config->get('config_store_id'),
			'store_name' => $this->config->get('config_name'),
			'store_url' => HTTPS_SERVER ?: HTTP_SERVER,
			'customer_id' => $customer ? (int)$this->customer->getId() : 0,
			'customer_group_id' => $customer ? (int)$this->customer->getGroupId() : (int)$this->config->get('config_customer_group_id'),
			'firstname' => $first, 'lastname' => $last, 'email' => $email, 'telephone' => '+966' . $a['phone'], 'custom_field' => array(),
			'payment_method' => $names[$pay], 'payment_code' => $code,
			'shipping_method' => $q['shipping']['label'], 'shipping_code' => 'lmd.lmd',
			'comment' => $comment, 'total' => $q['total'],
			'affiliate_id' => 0, 'commission' => 0, 'marketing_id' => 0,
			'tracking' => isset($attr['last']['utm_campaign']) ? utf8_substr((string)$attr['last']['utm_campaign'], 0, 60) : '',
			'language_id' => (int)$this->config->get('config_language_id'),
			'currency_id' => $this->currency->getId('SAR'), 'currency_code' => 'SAR', 'currency_value' => $this->currency->getValue('SAR') ?: 1,
			'ip' => $this->ip(), 'forwarded_ip' => '', 'vouchers' => array(),
			'user_agent' => isset($this->request->server['HTTP_USER_AGENT']) ? utf8_substr($this->request->server['HTTP_USER_AGENT'], 0, 255) : '',
			'accept_language' => isset($this->request->server['HTTP_ACCEPT_LANGUAGE']) ? utf8_substr($this->request->server['HTTP_ACCEPT_LANGUAGE'], 0, 255) : '',
		);
		foreach (array('payment', 'shipping') as $t) {
			$d += array($t . '_firstname' => $first, $t . '_lastname' => $last, $t . '_company' => '', $t . '_address_1' => $a['street'], $t . '_address_2' => $a['district'], $t . '_city' => $a['city'], $t . '_postcode' => '', $t . '_zone' => $a['city'], $t . '_zone_id' => 0, $t . '_country' => $country ? $country['name'] : 'Saudi Arabia', $t . '_country_id' => $country_id, $t . '_address_format' => '', $t . '_custom_field' => array());
		}
		$tax = 0;
		foreach ($q['lines'] as $l) {
			$d['products'][] = array('product_id' => $l['product_id'], 'name' => $l['name'], 'model' => $l['model'], 'option' => array(), 'download' => array(), 'quantity' => $l['quantity'], 'subtract' => 1, 'price' => $l['price'], 'total' => $l['price'] * $l['quantity'], 'tax' => $l['tax'], 'reward' => 0);
			$tax += $l['tax'] * $l['quantity'];
		}
		$tax += $q['shipping']['cost'] - $q['shipping']['net'];
		$cut = 0;
		if ($q['coupon']) {
			// The discount carries VAT too, so it lowers the net amount and the VAT together.
			$cut = round($q['coupon']['amount'] * ($q['sub'] ? $q['net'] / $q['sub'] : 1), 4);
			$tax -= $q['coupon']['amount'] - $cut;
		}
		$d['totals'][] = array('code' => 'sub_total', 'title' => $ar ? 'المجموع قبل الضريبة' : 'Subtotal before VAT', 'value' => $q['net'], 'sort_order' => 1);
		if ($q['coupon']) {
			$d['totals'][] = array('code' => 'coupon', 'title' => ($ar ? 'رمز ' : 'Code ') . '(' . $q['coupon']['code'] . ')', 'value' => -$cut, 'sort_order' => 2);
		}
		$d['totals'][] = array('code' => 'shipping', 'title' => ($ar ? 'التوصيل: ' : 'Delivery: ') . $q['shipping']['label'], 'value' => $q['shipping']['net'], 'sort_order' => 3);
		$d['totals'][] = array('code' => 'tax', 'title' => $ar ? 'ضريبة القيمة المضافة' : 'VAT', 'value' => round($tax, 4), 'sort_order' => 5);
		$d['totals'][] = array('code' => 'total', 'title' => $ar ? 'الإجمالي شامل الضريبة' : 'Total incl. VAT', 'value' => $q['total'], 'sort_order' => 9);
		return $d;
	}

	/* ---------- helpers ---------- */

	private function boot($method, $json = true) {
		$this->load->model('extension/module/lmd');
		if (!$this->config->get('module_lmd_status')) {
			$this->fail('off', '', '', 503);
		}
		if ($json && $this->request->server['REQUEST_METHOD'] != $method) {
			$this->fail('method', '', '', 405);
		}
		if ($method != 'POST') {
			return array();
		}
		// A JSON body from our own pages only: a form on another site cannot send this content type.
		$type = isset($this->request->server['CONTENT_TYPE']) ? $this->request->server['CONTENT_TYPE'] : '';
		$origin = isset($this->request->server['HTTP_ORIGIN']) ? parse_url($this->request->server['HTTP_ORIGIN'], PHP_URL_HOST) : '';
		$host = parse_url('http://' . $this->request->server['HTTP_HOST'], PHP_URL_HOST);
		if (stripos($type, 'application/json') !== 0 || ($origin && $origin !== $host)) {
			$this->fail('origin', '', '', 403);
		}
		$raw = file_get_contents('php://input', false, null, 0, 65536);
		$in = json_decode($raw, true);
		if (!is_array($in)) {
			$this->fail('json', '', '', 400);
		}
		return $in;
	}

	private function items($in) {
		$out = array();
		foreach (isset($in['items']) && is_array($in['items']) ? array_slice($in['items'], 0, 60) : array() as $i) {
			$id = isset($i['id']) && is_scalar($i['id']) ? $this->storeId((string)$i['id']) : 0;
			$q = isset($i['q']) ? (int)$i['q'] : 0;
			if ($id && $q > 0) {
				$out[$id] = array('id' => $id, 'q' => min(20, $q + (isset($out[$id]) ? $out[$id]['q'] : 0)));
			}
		}
		return array_values($out);
	}

	/** Pieces the store did not have when the site was built carry a word id; the settings map them. */
	private function idMap() {
		static $map = null;
		if ($map === null) {
			$map = array();
			foreach (preg_split('/[\r\n,]+/', (string)$this->setting('map')) as $l) {
				if (preg_match('/^\s*([a-z-]+)\s*:\s*(\d+)\s*$/', $l, $m)) {
					$map[$m[1]] = (int)$m[2];
				}
			}
		}
		return $map;
	}

	private function storeId($id) {
		$map = $this->idMap();
		return ctype_digit($id) ? (int)$id : (isset($map[$id]) ? $map[$id] : 0);
	}

	private function publicId($id) {
		$k = array_search((int)$id, $this->idMap(), true);
		return $k === false ? (string)$id : $k;
	}

	private function str($a, $k, $max) {
		$v = isset($a[$k]) && is_scalar($a[$k]) ? trim((string)$a[$k]) : '';
		$v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', '', $v);
		return utf8_substr(htmlspecialchars($v, ENT_COMPAT, 'UTF-8', false), 0, $max);
	}

	private function phone($v) {
		$d = preg_replace('/\D/', '', (string)$v);
		$d = preg_replace('/^(00966|966|0)/', '', $d);
		return preg_match('/^5\d{8}$/', $d) ? $d : '';
	}

	private function setting($k, $default = '') {
		$v = $this->config->get('module_lmd_' . $k);
		return $v === null || $v === '' ? $default : $v;
	}

	private function lang() {
		if (isset($this->request->get['language']) && is_string($this->request->get['language'])) {
			return strpos($this->request->get['language'], 'en') === 0 ? 'en' : 'ar';
		}
		if (isset($this->session->data['lmd_lang'])) {
			return $this->session->data['lmd_lang'];
		}
		return strpos((string)$this->config->get('config_language'), 'en') === 0 ? 'en' : 'ar';
	}

	private function siteUrl($path, $localised = true) {
		$base = rtrim($this->setting('site', HTTPS_SERVER ?: HTTP_SERVER), '/') . '/';
		return $base . ($localised && isset($this->session->data['lmd_lang']) && $this->session->data['lmd_lang'] == 'en' ? 'en/' : '') . $path;
	}

	private function thanksUrl($id, $lang = null) {
		$lang = $lang ?: $this->lang();
		return $this->siteUrl(($lang == 'ar' ? '' : 'en/') . 'thank-you/?o=' . (int)$id . '&k=' . $this->sign($id), false);
	}

	private function sign($id) {
		return substr(hash_hmac('sha256', 'lmd-order-' . (int)$id, (string)$this->setting('secret', $this->config->get('config_encryption'))), 0, 32);
	}

	private function ip() {
		return isset($this->request->server['REMOTE_ADDR']) ? $this->request->server['REMOTE_ADDR'] : '';
	}

	private function limit($name, $max) {
		if ($this->model_extension_module_lmd->hits($name, $this->ip()) > $max) {
			$this->fail('busy', 'محاولات كثيرة، انتظر دقيقة ثم أعد المحاولة.', 'Too many attempts. Wait a minute and try again.', 429);
		}
	}

	private function json($d, $code = 200) {
		if ($code != 200) {
			http_response_code($code);
		}
		$this->response->addHeader('Content-Type: application/json; charset=utf-8');
		$this->response->setOutput(json_encode($d, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
	}

	private function fail($error, $ar, $en, $code = 422) {
		http_response_code($code);
		header('Content-Type: application/json; charset=utf-8');
		echo json_encode(array_filter(array('error' => $error, 'message_ar' => $ar, 'message_en' => $en)), JSON_UNESCAPED_UNICODE);
		exit;
	}
}
