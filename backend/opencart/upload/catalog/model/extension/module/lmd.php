<?php
class ModelExtensionModuleLmd extends Model {
	/** Price rows for the given ids, or for every enabled product. */
	public function getProducts($ids = null) {
		$group = (int)$this->config->get('config_customer_group_id');
		$where = '';
		if ($ids !== null) {
			$ids = array_filter(array_map('intval', $ids));
			if (!$ids) {
				return array();
			}
			$where = " AND p.product_id IN (" . implode(',', $ids) . ")";
		}
		return $this->db->query("SELECT p.product_id, p.model, p.quantity, p.subtract, p.stock_status_id, p.price, p.tax_class_id, pd.name,
			(SELECT ROUND(AVG(r.rating), 2) FROM `" . DB_PREFIX . "review` r WHERE r.product_id = p.product_id AND r.status = '1') AS rating,
			(SELECT COUNT(*) FROM `" . DB_PREFIX . "review` r WHERE r.product_id = p.product_id AND r.status = '1') AS reviews,
			(SELECT price FROM `" . DB_PREFIX . "product_discount` d WHERE d.product_id = p.product_id AND d.customer_group_id = '" . $group . "' AND d.quantity = '1' AND ((d.date_start = '0000-00-00' OR d.date_start < NOW()) AND (d.date_end = '0000-00-00' OR d.date_end > NOW())) ORDER BY d.priority ASC, d.price ASC LIMIT 1) AS discount,
			(SELECT price FROM `" . DB_PREFIX . "product_special` s WHERE s.product_id = p.product_id AND s.customer_group_id = '" . $group . "' AND ((s.date_start = '0000-00-00' OR s.date_start < NOW()) AND (s.date_end = '0000-00-00' OR s.date_end > NOW())) ORDER BY s.priority ASC, s.price ASC LIMIT 1) AS special
			FROM `" . DB_PREFIX . "product` p
			JOIN `" . DB_PREFIX . "product_to_store` p2s ON (p2s.product_id = p.product_id AND p2s.store_id = '" . (int)$this->config->get('config_store_id') . "')
			LEFT JOIN `" . DB_PREFIX . "product_description` pd ON (pd.product_id = p.product_id AND pd.language_id = '" . (int)$this->config->get('config_language_id') . "')
			WHERE p.status = '1' AND p.date_available <= NOW()" . $where)->rows;
	}

	/** "20,59" (category ids) to a flat list of product ids. */
	public function categoryProducts($csv) {
		static $memo = array();
		$ids = implode(',', array_filter(array_map('intval', explode(',', $csv))));
		if (!$ids) {
			return array();
		}
		if (!isset($memo[$ids])) {
			$rows = $this->db->query("SELECT DISTINCT p2c.product_id FROM `" . DB_PREFIX . "product_to_category` p2c JOIN `" . DB_PREFIX . "category_path` cp ON (cp.category_id = p2c.category_id) WHERE cp.path_id IN (" . $ids . ")")->rows;
			$memo[$ids] = array_map('intval', array_column($rows, 'product_id'));
		}
		return $memo[$ids];
	}

	public function saveOrder($order_id, $event_id, $consent, $attr, $lines, $phone) {
		$items = array_map(function ($l) { return array('product_id' => $l['product_id'], 'quantity' => $l['quantity']); }, $lines);
		$this->db->query("INSERT INTO `" . DB_PREFIX . "lmd_order` SET order_id = '" . (int)$order_id . "', event_id = '" . $this->db->escape($event_id) . "', phone = '" . $this->db->escape($phone) . "', consent = '" . (int)$consent . "', attribution = '" . $this->db->escape(substr(json_encode($attr, JSON_UNESCAPED_UNICODE), 0, 4000)) . "', items = '" . $this->db->escape(json_encode($items)) . "'");
	}

	public function getOrder($order_id) {
		return $this->db->query("SELECT l.*, o.total, o.order_status_id FROM `" . DB_PREFIX . "lmd_order` l JOIN `" . DB_PREFIX . "order` o ON (o.order_id = l.order_id) WHERE l.order_id = '" . (int)$order_id . "'")->row;
	}

	/** Approved reviews only. They live in OpenCart's own table, so Catalog > Reviews is where they are checked. */
	public function getReviews($product_id) {
		return $this->db->query("SELECT r.author, r.text, r.rating, r.date_added, v.review_id AS verified FROM `" . DB_PREFIX . "review` r LEFT JOIN `" . DB_PREFIX . "lmd_review` v ON (v.review_id = r.review_id) WHERE r.product_id = '" . (int)$product_id . "' AND r.status = '1' ORDER BY r.date_added DESC LIMIT 200")->rows;
	}

	/** Saved switched off. An order that matches the phone and holds the piece marks it as a verified buyer. */
	public function saveReview($product_id, $stars, $name, $text, $order_id, $phone) {
		$verified = false;
		if ($order_id && $phone) {
			$row = $this->db->query("SELECT l.items FROM `" . DB_PREFIX . "lmd_order` l JOIN `" . DB_PREFIX . "order` o ON (o.order_id = l.order_id AND o.order_status_id > 0) WHERE l.order_id = '" . (int)$order_id . "' AND l.phone = '" . $this->db->escape($phone) . "'")->row;
			$verified = $row && in_array((int)$product_id, array_map('intval', array_column(json_decode($row['items'], true) ?: array(), 'product_id')), true);
			if ($verified && $this->db->query("SELECT review_id FROM `" . DB_PREFIX . "lmd_review` WHERE order_id = '" . (int)$order_id . "' AND product_id = '" . (int)$product_id . "'")->num_rows) {
				return false;
			}
		}
		$this->db->query("INSERT INTO `" . DB_PREFIX . "review` SET product_id = '" . (int)$product_id . "', customer_id = '" . (int)$this->customer->getId() . "', author = '" . $this->db->escape($name) . "', text = '" . $this->db->escape($text) . "', rating = '" . (int)$stars . "', status = '0', date_added = NOW(), date_modified = NOW()");
		if ($verified) {
			$this->db->query("INSERT INTO `" . DB_PREFIX . "lmd_review` SET review_id = '" . (int)$this->db->getLastId() . "', order_id = '" . (int)$order_id . "', product_id = '" . (int)$product_id . "'");
		}
		return true;
	}

	public function saveLead($phone, $name, $items, $lang) {
		$this->db->query("DELETE FROM `" . DB_PREFIX . "lmd_lead` WHERE phone = '" . $this->db->escape($phone) . "' AND sent_1 = 0");
		$this->db->query("INSERT INTO `" . DB_PREFIX . "lmd_lead` SET phone = '" . $this->db->escape($phone) . "', name = '" . $this->db->escape($name) . "', items = '" . $this->db->escape(json_encode($items)) . "', lang = '" . $this->db->escape($lang) . "', date_added = NOW()");
	}

	/** Skips anyone who has placed a confirmed order since they typed their number. */
	public function dueLeads($hours) {
		$col = $hours == 1 ? 'sent_1' : 'sent_24';
		return $this->db->query("SELECT l.* FROM `" . DB_PREFIX . "lmd_lead` l WHERE l." . $col . " = 0 AND l.date_added < DATE_SUB(NOW(), INTERVAL " . (int)$hours . " HOUR) AND l.date_added > DATE_SUB(NOW(), INTERVAL " . ((int)$hours + 48) . " HOUR)
			AND NOT EXISTS (SELECT 1 FROM `" . DB_PREFIX . "lmd_order` o JOIN `" . DB_PREFIX . "order` oo ON (oo.order_id = o.order_id AND oo.order_status_id > 0) WHERE o.phone = l.phone AND oo.date_added >= l.date_added) LIMIT 50")->rows;
	}

	public function markLead($id, $hours) {
		$this->db->query("UPDATE `" . DB_PREFIX . "lmd_lead` SET " . ($hours == 1 ? 'sent_1' : 'sent_24') . " = 1 WHERE lead_id = '" . (int)$id . "'");
	}

	/** Completed orders whose completion is N days old. Marketing reminders go only to people who agreed. */
	public function dueOrders($type, $days, $statuses) {
		$col = $type == 'refill' ? 'sent_refill' : 'sent_review';
		$in = implode(',', array_map('intval', (array)$statuses)) ?: '0';
		return $this->db->query("SELECT l.*, o.firstname FROM `" . DB_PREFIX . "lmd_order` l JOIN `" . DB_PREFIX . "order` o ON (o.order_id = l.order_id) WHERE l." . $col . " = 0 AND l.consent = 1 AND o.order_status_id IN (" . $in . ")
			AND (SELECT MIN(h.date_added) FROM `" . DB_PREFIX . "order_history` h WHERE h.order_id = o.order_id AND h.order_status_id IN (" . $in . ")) < DATE_SUB(NOW(), INTERVAL " . (int)$days . " DAY) LIMIT 50")->rows;
	}

	public function markOrder($order_id, $type) {
		$this->db->query("UPDATE `" . DB_PREFIX . "lmd_order` SET " . ($type == 'refill' ? 'sent_refill' : 'sent_review') . " = 1 WHERE order_id = '" . (int)$order_id . "'");
	}

	public function saveNotify($product_id, $phone) {
		$this->db->query("INSERT INTO `" . DB_PREFIX . "lmd_notify` SET product_id = '" . (int)$product_id . "', phone = '" . $this->db->escape($phone) . "', date_added = NOW()");
	}

	public function dueNotify() {
		return $this->db->query("SELECT n.* FROM `" . DB_PREFIX . "lmd_notify` n JOIN `" . DB_PREFIX . "product` p ON (p.product_id = n.product_id) WHERE n.sent = 0 AND n.phone <> '' AND p.quantity > 0 LIMIT 50")->rows;
	}

	public function markNotify($id) {
		$this->db->query("UPDATE `" . DB_PREFIX . "lmd_notify` SET sent = 1 WHERE notify_id = '" . (int)$id . "'");
	}

	/** Calls from one address in the current ten minutes. */
	public function hits($name, $ip) {
		$slot = (int)floor(time() / 600);
		$key = substr(sha1($name . '|' . $ip . '|' . $slot), 0, 40);
		$this->db->query("INSERT INTO `" . DB_PREFIX . "lmd_hit` SET hit_key = '" . $key . "', slot = '" . $slot . "', n = 1 ON DUPLICATE KEY UPDATE n = n + 1");
		if (mt_rand(1, 50) == 1) {
			$this->db->query("DELETE FROM `" . DB_PREFIX . "lmd_hit` WHERE slot < '" . ($slot - 6) . "'");
		}
		return (int)$this->db->query("SELECT n FROM `" . DB_PREFIX . "lmd_hit` WHERE hit_key = '" . $key . "'")->row['n'];
	}

	/** Hands a message to the WhatsApp provider or automation tool behind the webhook. */
	public function send($url, $data) {
		if (!$url || stripos($url, 'https://') !== 0) {
			return false;
		}
		$c = curl_init($url);
		curl_setopt_array($c, array(CURLOPT_POST => true, CURLOPT_POSTFIELDS => json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), CURLOPT_HTTPHEADER => array('Content-Type: application/json'), CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8));
		curl_exec($c);
		$ok = (int)curl_getinfo($c, CURLINFO_HTTP_CODE);
		curl_close($c);
		if ($ok < 200 || $ok > 299) {
			$this->log->write('LMD webhook answered ' . $ok . ' for ' . $data['type']);
			return false;
		}
		return true;
	}
}
