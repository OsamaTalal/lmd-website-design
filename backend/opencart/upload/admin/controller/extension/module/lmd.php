<?php
class ControllerExtensionModuleLmd extends Controller {
	private $error = array();

	private $fields = array(
		'status' => 0, 'site' => '', 'inline' => 0, 'free' => 1500, 'fee' => 35, 'tax_class' => '', 'country_id' => 184,
		'pay_apple' => '', 'pay_mada' => '', 'pay_card' => '', 'pay_tabby' => '', 'pay_tamara' => '', 'pay_cod' => '',
		'large' => '', 'diffusers' => '', 'preorder_status' => '', 'map' => '',
		'webhook' => '', 'cron_key' => '', 'refill_days' => 45, 'review_days' => 3, 'maps_key' => '', 'secret' => '',
	);

	public function index() {
		$this->load->language('extension/module/lmd');
		$this->document->setTitle($this->language->get('heading_title'));
		$this->load->model('setting/setting');
		$back = $this->url->link('marketplace/extension', 'user_token=' . $this->session->data['user_token'] . '&type=module', true);

		if ($this->request->server['REQUEST_METHOD'] == 'POST' && $this->validate()) {
			$save = array();
			foreach ($this->fields as $k => $d) {
				$save['module_lmd_' . $k] = isset($this->request->post['module_lmd_' . $k]) ? trim($this->request->post['module_lmd_' . $k]) : $d;
			}
			$this->model_setting_setting->editSetting('module_lmd', $save);
			$this->session->data['success'] = $this->language->get('text_success');
			$this->response->redirect($back);
		}

		$data = array('error_warning' => isset($this->error['warning']) ? $this->error['warning'] : '');
		$data['breadcrumbs'] = array(
			array('text' => $this->language->get('text_home'), 'href' => $this->url->link('common/dashboard', 'user_token=' . $this->session->data['user_token'], true)),
			array('text' => $this->language->get('text_extension'), 'href' => $back),
			array('text' => $this->language->get('heading_title'), 'href' => $this->url->link('extension/module/lmd', 'user_token=' . $this->session->data['user_token'], true)),
		);
		$data['action'] = $this->url->link('extension/module/lmd', 'user_token=' . $this->session->data['user_token'], true);
		$data['cancel'] = $back;

		$this->load->model('setting/extension');
		$codes = $this->model_setting_extension->getInstalled('payment');
		$this->load->model('localisation/stock_status');
		$statuses = $this->model_localisation_stock_status->getStockStatuses();
		$this->load->model('localisation/tax_class');
		$taxes = $this->model_localisation_tax_class->getTaxClasses();

		$rows = array();
		foreach ($this->fields as $k => $d) {
			$key = 'module_lmd_' . $k;
			$value = isset($this->request->post[$key]) ? $this->request->post[$key] : ($this->config->get($key) !== null ? $this->config->get($key) : $d);
			$row = array('name' => $key, 'value' => $value, 'label' => $this->language->get('entry_' . $k), 'help' => $this->language->get('help_' . $k), 'type' => 'text', 'options' => array());
			if ($row['help'] == 'help_' . $k) {
				$row['help'] = '';
			}
			if ($k == 'status' || $k == 'inline') {
				$row['type'] = 'select';
				$row['options'] = array(array(0, $this->language->get('text_disabled')), array(1, $this->language->get('text_enabled')));
			} elseif (strpos($k, 'pay_') === 0) {
				$row['type'] = 'select';
				$row['options'][] = array('', $this->language->get('text_hidden'));
				foreach ($codes as $c) {
					$row['options'][] = array($c, $c);
				}
			} elseif ($k == 'preorder_status') {
				$row['type'] = 'select';
				$row['options'][] = array('', $this->language->get('text_none'));
				foreach ($statuses as $s) {
					$row['options'][] = array($s['stock_status_id'], $s['name']);
				}
			} elseif ($k == 'tax_class') {
				$row['type'] = 'select';
				$row['options'][] = array('', $this->language->get('text_same'));
				foreach ($taxes as $t) {
					$row['options'][] = array($t['tax_class_id'], $t['title']);
				}
			} elseif ($k == 'map') {
				$row['type'] = 'textarea';
			}
			$rows[] = $row;
		}
		$data['rows'] = $rows;
		$catalog = $this->config->get('config_secure') ? HTTPS_CATALOG : HTTP_CATALOG;
		$data['feed'] = $catalog . 'index.php?route=extension/module/lmd/feed';
		$data['cron'] = $catalog . 'index.php?route=extension/module/lmd/cron&key=' . urlencode((string)$this->config->get('module_lmd_cron_key'));
		foreach (array('heading_title', 'text_edit', 'text_feed', 'text_cron', 'button_save', 'button_cancel') as $t) {
			$data[$t] = $this->language->get($t);
		}
		$data['header'] = $this->load->controller('common/header');
		$data['column_left'] = $this->load->controller('common/column_left');
		$data['footer'] = $this->load->controller('common/footer');
		$this->response->setOutput($this->load->view('extension/module/lmd', $data));
	}

	public function install() {
		$p = DB_PREFIX;
		$this->db->query("CREATE TABLE IF NOT EXISTS `{$p}lmd_order` (order_id INT NOT NULL PRIMARY KEY, event_id VARCHAR(80) NOT NULL, phone VARCHAR(12) NOT NULL, consent TINYINT NOT NULL DEFAULT 0, attribution TEXT, items TEXT NOT NULL, sent_refill TINYINT NOT NULL DEFAULT 0, sent_review TINYINT NOT NULL DEFAULT 0, KEY phone (phone)) DEFAULT CHARSET=utf8mb4");
		$this->db->query("CREATE TABLE IF NOT EXISTS `{$p}lmd_lead` (lead_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, phone VARCHAR(12) NOT NULL, name VARCHAR(64) NOT NULL DEFAULT '', items TEXT NOT NULL, lang VARCHAR(2) NOT NULL DEFAULT 'ar', sent_1 TINYINT NOT NULL DEFAULT 0, sent_24 TINYINT NOT NULL DEFAULT 0, date_added DATETIME NOT NULL, KEY phone (phone), KEY date_added (date_added)) DEFAULT CHARSET=utf8mb4");
		$this->db->query("CREATE TABLE IF NOT EXISTS `{$p}lmd_notify` (notify_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY, product_id INT NOT NULL, phone VARCHAR(12) NOT NULL DEFAULT '', sent TINYINT NOT NULL DEFAULT 0, date_added DATETIME NOT NULL, KEY product_id (product_id)) DEFAULT CHARSET=utf8mb4");
		$this->db->query("CREATE TABLE IF NOT EXISTS `{$p}lmd_hit` (hit_key CHAR(40) NOT NULL PRIMARY KEY, slot INT NOT NULL, n INT NOT NULL) DEFAULT CHARSET=utf8mb4");
		$this->db->query("CREATE TABLE IF NOT EXISTS `{$p}lmd_review` (review_id INT NOT NULL PRIMARY KEY, order_id INT NOT NULL, product_id INT NOT NULL, KEY order_id (order_id)) DEFAULT CHARSET=utf8mb4");
		$this->load->model('setting/event');
		$this->model_setting_event->deleteEventByCode('lmd');
		$this->model_setting_event->addEvent('lmd', 'catalog/controller/checkout/success/before', 'extension/module/lmd/onSuccess');
		$this->model_setting_event->addEvent('lmd', 'catalog/controller/checkout/failure/before', 'extension/module/lmd/onFailure');
		$this->model_setting_event->addEvent('lmd', 'catalog/controller/checkout/checkout/before', 'extension/module/lmd/onFailure');
		$this->load->model('setting/setting');
		$start = array();
		foreach ($this->fields as $k => $d) {
			$start['module_lmd_' . $k] = $d;
		}
		$start['module_lmd_cron_key'] = bin2hex(random_bytes(16));
		$start['module_lmd_secret'] = bin2hex(random_bytes(24));
		$this->model_setting_setting->editSetting('module_lmd', $start);
	}

	/** Orders and leads stay in the database: removing the module never removes customer records. */
	public function uninstall() {
		$this->load->model('setting/event');
		$this->model_setting_event->deleteEventByCode('lmd');
	}

	private function validate() {
		if (!$this->user->hasPermission('modify', 'extension/module/lmd')) {
			$this->error['warning'] = $this->language->get('error_permission');
		}
		$hook = isset($this->request->post['module_lmd_webhook']) ? trim($this->request->post['module_lmd_webhook']) : '';
		if ($hook !== '' && stripos($hook, 'https://') !== 0) {
			$this->error['warning'] = $this->language->get('error_webhook');
		}
		return !$this->error;
	}
}
