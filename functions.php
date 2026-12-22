<?php
/**
 * TelurQu Nusantara - functions.php
 */
if (!defined('ABSPATH')) { exit; }

define('TELURQU_VERSION', wp_get_theme()->get('Version') ?: '1.0.0');

/** Halaman yang dibuat otomatis: slug => judul */
function telurqu_pages() {
    return array(
        'beranda'   => 'Beranda',
        'katalog'   => 'Katalog Telur',
        'produk'    => 'Detail Produk',
        'keranjang' => 'Keranjang',
        'tentang'   => 'Tentang & Tips',
        'masuk'     => 'Masuk / Daftar',
        'akun'      => 'Akun Saya',
    );
}

/** Tautan ke halaman toko (aman untuk permalink apa pun, termasuk "Plain") */
function telurqu_url($slug, $query = '') {
    if ($slug === 'beranda') {
        $page_id = (int) get_option('page_on_front');
        $url = ($page_id && get_option('show_on_front') === 'page') ? get_permalink($page_id) : home_url('/');
    } else {
        $page = get_page_by_path($slug);
        $url  = $page ? get_permalink($page) : home_url('/' . $slug . '/');
    }
    if ($query !== '') {
        $url .= (strpos($url, '?') === false ? '?' : '&') . $query;
    }
    return $url;
}

function telurqu_asset($path) {
    return trailingslashit(get_template_directory_uri()) . ltrim($path, '/');
}

/** ID halaman untuk atribut data-page (dipakai oleh JavaScript toko) */
function telurqu_current_page() {
    if (is_front_page()) return 'beranda';
    foreach (array('katalog', 'produk', 'keranjang', 'tentang') as $slug) {
        if (is_page($slug)) return $slug === 'produk' ? 'katalog' : $slug;
    }
    return '';
}

function telurqu_setup() {
    add_theme_support('title-tag');
    add_theme_support('html5', array('search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script'));
}
add_action('after_setup_theme', 'telurqu_setup');

/** CSS & JS */
function telurqu_enqueue() {
    $u = get_template_directory_uri();
    $v = TELURQU_VERSION;

    wp_enqueue_style('telurqu-fonts', 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap', array(), null);
    wp_enqueue_style('telurqu-style', $u . '/css/style.css', array(), $v);
    wp_enqueue_style('telurqu-anim', $u . '/css/animations.css', array('telurqu-style'), $v);

    wp_enqueue_style('telurqu-chatbot', $u . '/css/chatbot.css', array('telurqu-style'), $v);
    wp_enqueue_style('telurqu-akun', $u . '/css/akun.css', array('telurqu-style'), $v);

    $defer = array('strategy' => 'defer', 'in_footer' => false);
    wp_enqueue_script('telurqu-app', $u . '/js/app.js', array(), $v, $defer);

    $page = telurqu_current_page();
    if (is_page('produk')) { wp_enqueue_script('telurqu-produk', $u . '/js/produk.js', array('telurqu-app'), $v, $defer); }
    if ($page === 'katalog' && !is_page('produk')) { wp_enqueue_script('telurqu-katalog', $u . '/js/katalog.js', array('telurqu-app'), $v, $defer); }
    if ($page === 'keranjang') {
        wp_enqueue_script('telurqu-keranjang', $u . '/js/keranjang.js', array('telurqu-app'), $v, $defer);
        wp_enqueue_script('telurqu-qris', $u . '/js/qris.js', array('telurqu-keranjang'), $v, $defer);
    }
    wp_enqueue_script('telurqu-anim', $u . '/js/animations.js', array('telurqu-app'), $v, $defer);
    wp_enqueue_script('telurqu-chatbot', $u . '/js/chatbot.js', array('telurqu-app'), $v, $defer);
    if (is_page('masuk')) { wp_enqueue_script('telurqu-akun', $u . '/js/akun.js', array(), $v, $defer); }

    $halaman = array();
    foreach (array_keys(telurqu_pages()) as $slug) { $halaman[$slug] = telurqu_url($slug); }
    $user = wp_get_current_user();
    $masuk = is_user_logged_in();
    $cfg = array(
        'user'     => array(
            'masuk'    => $masuk,
            'nama'     => $masuk ? $user->display_name : '',
            'akun'     => telurqu_url('akun'),
            'masukUrl' => telurqu_url('masuk'),
        ),
        'halaman'  => $halaman,
        'dataUrl'  => trailingslashit($u) . 'data/',
        'assetUrl' => trailingslashit($u),
    );
    wp_add_inline_script('telurqu-app', 'window.TELURQU_WP = ' . wp_json_encode($cfg) . ';', 'before');
}
add_action('wp_enqueue_scripts', 'telurqu_enqueue');

/** Mode gelap tanpa kedipan + preload gambar hero + meta deskripsi */
function telurqu_head() {
    echo '<script>try{if(localStorage.getItem("telurqu_theme")==="dark"){document.documentElement.setAttribute("data-theme","dark");}}catch(e){}</script>' . "\n";
    if (is_front_page()) {
        echo '<link rel="preload" as="image" href="' . esc_url(telurqu_asset('images/hero-telur.jpg')) . '" />' . "\n";
        echo '<meta name="description" content="Pesan telur segar berkualitas langsung dari peternak lokal: ayam ras, kampung, bebek, puyuh, telur asin, omega-3, organik, dan curah untuk warung &amp; usaha kuliner." />' . "\n";
    }
}
add_action('wp_head', 'telurqu_head', 1);

/** Halaman toko dikelola dari data JSON, tidak perlu diindeks (keranjang & detail) */
function telurqu_noindex($robots) {
    if (is_page('keranjang') || is_page('produk') || is_page('masuk') || is_page('akun')) { $robots['noindex'] = true; $robots['follow'] = true; }
    return $robots;
}
add_filter('wp_robots', 'telurqu_noindex');

/** Buat halaman otomatis saat tema diaktifkan */
function telurqu_activate() {
    $ids = array();
    foreach (telurqu_pages() as $slug => $judul) {
        $existing = get_page_by_path($slug);
        if ($existing) { $ids[$slug] = $existing->ID; continue; }
        $ids[$slug] = wp_insert_post(array(
            'post_title'   => $judul,
            'post_name'    => $slug,
            'post_status'  => 'publish',
            'post_type'    => 'page',
            'post_content' => '',
        ));
    }
    if (!empty($ids['beranda']) && !is_wp_error($ids['beranda'])) {
        update_option('show_on_front', 'page');
        update_option('page_on_front', $ids['beranda']);
    }
    flush_rewrite_rules();
}
add_action('after_switch_theme', 'telurqu_activate');


/* ==========================================================================
   LOGIN, DAFTAR & AKUN (memakai sistem pengguna bawaan WordPress)
   ========================================================================== */

/** Pembatas percobaan per IP (mencegah tebak kata sandi). Mengembalikan true bila sudah melewati batas. */
function telurqu_throttle($aksi, $maks, $detik) {
    $ip  = isset($_SERVER['REMOTE_ADDR']) ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'])) : 'x';
    $key = 'telurqu_t_' . $aksi . '_' . md5($ip);
    $n   = (int) get_transient($key);
    set_transient($key, $n + 1, $detik);
    return ($n + 1) > $maks;
}

function telurqu_throttle_reset($aksi) {
    $ip = isset($_SERVER['REMOTE_ADDR']) ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR'])) : 'x';
    delete_transient('telurqu_t_' . $aksi . '_' . md5($ip));
}

function telurqu_kembali_masuk($kode, $tab = 'masuk', $kembali = '') {
    $args = array('galat' => $kode, 'tab' => $tab);
    if ($kembali) { $args['kembali'] = rawurlencode($kembali); }
    wp_safe_redirect(add_query_arg($args, telurqu_url('masuk')));
    exit;
}

function telurqu_handle_login() {
    $kembali = '';
    if (!empty($_POST['kembali'])) {
        $kembali = wp_validate_redirect(esc_url_raw(wp_unslash($_POST['kembali'])), '');
    }
    if (!isset($_POST['telurqu_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['telurqu_nonce'])), 'telurqu_login')) {
        telurqu_kembali_masuk('sesi', 'masuk', $kembali);
    }
    if (telurqu_throttle('login', 8, 15 * MINUTE_IN_SECONDS)) {
        telurqu_kembali_masuk('terlalu_banyak', 'masuk', $kembali);
    }
    $log = isset($_POST['log']) ? sanitize_text_field(wp_unslash($_POST['log'])) : '';
    $pwd = isset($_POST['pwd']) ? (string) wp_unslash($_POST['pwd']) : '';
    if ($log === '' || $pwd === '') {
        telurqu_kembali_masuk('login', 'masuk', $kembali);
    }
    if (is_email($log)) {
        $u = get_user_by('email', $log);
        if ($u) { $log = $u->user_login; }
    }
    $user = wp_signon(array(
        'user_login'    => $log,
        'user_password' => $pwd,
        'remember'      => !empty($_POST['ingat']),
    ), is_ssl());
    if (is_wp_error($user)) {
        telurqu_kembali_masuk('login', 'masuk', $kembali); // pesan sengaja umum
    }
    telurqu_throttle_reset('login');
    wp_safe_redirect($kembali ? $kembali : telurqu_url('akun'));
    exit;
}
add_action('admin_post_nopriv_telurqu_login', 'telurqu_handle_login');
add_action('admin_post_telurqu_login', 'telurqu_handle_login');

function telurqu_handle_register() {
    if (!isset($_POST['telurqu_nonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['telurqu_nonce'])), 'telurqu_register')) {
        telurqu_kembali_masuk('sesi', 'daftar');
    }
    if (!get_option('users_can_register')) {
        telurqu_kembali_masuk('daftar_tutup', 'daftar');
    }
    if (!empty($_POST['situs_web'])) { // honeypot untuk bot
        telurqu_kembali_masuk('gagal', 'daftar');
    }
    if (telurqu_throttle('register', 5, HOUR_IN_SECONDS)) {
        telurqu_kembali_masuk('terlalu_banyak', 'daftar');
    }
    $nama  = isset($_POST['nama']) ? sanitize_text_field(wp_unslash($_POST['nama'])) : '';
    $email = isset($_POST['email']) ? sanitize_email(wp_unslash($_POST['email'])) : '';
    $pwd   = isset($_POST['pwd']) ? (string) wp_unslash($_POST['pwd']) : '';
    $pwd2  = isset($_POST['pwd2']) ? (string) wp_unslash($_POST['pwd2']) : '';

    if ($nama === '')            { telurqu_kembali_masuk('nama_kosong', 'daftar'); }
    if (!is_email($email))       { telurqu_kembali_masuk('email_tidak_valid', 'daftar'); }
    if (strlen($pwd) < 8)        { telurqu_kembali_masuk('sandi_pendek', 'daftar'); }
    if ($pwd !== $pwd2)          { telurqu_kembali_masuk('sandi_beda', 'daftar'); }
    if (email_exists($email))    { telurqu_kembali_masuk('email_dipakai', 'daftar'); }

    $dasar = sanitize_user(strstr($email, '@', true), true);
    if ($dasar === '') { $dasar = 'pelanggan'; }
    $login = $dasar;
    for ($i = 0; username_exists($login) && $i < 10; $i++) {
        $login = $dasar . wp_rand(100, 9999);
    }
    $id = wp_create_user($login, $pwd, $email);
    if (is_wp_error($id)) {
        telurqu_kembali_masuk('gagal', 'daftar');
    }
    // Pastikan pelanggan baru tidak pernah mendapat peran istimewa
    if (in_array(get_option('default_role'), array('administrator', 'editor', 'author', 'contributor'), true)) {
        $wpu = new WP_User($id);
        $wpu->set_role('subscriber');
    }
    wp_update_user(array('ID' => $id, 'display_name' => $nama, 'first_name' => $nama, 'nickname' => $nama));
    wp_set_current_user($id);
    wp_set_auth_cookie($id);
    wp_safe_redirect(add_query_arg('info', 'daftar', telurqu_url('akun')));
    exit;
}
add_action('admin_post_nopriv_telurqu_register', 'telurqu_handle_register');
add_action('admin_post_telurqu_register', 'telurqu_handle_register');

/** Pelanggan tidak perlu melihat bilah admin WordPress */
function telurqu_admin_bar($show) {
    return current_user_can('edit_posts') ? $show : false;
}
add_filter('show_admin_bar', 'telurqu_admin_bar');

/** Pesan galat/info (tidak pernah menampilkan input pengguna) */
function telurqu_pesan($kode) {
    $peta = array(
        'login'             => 'Email/nama pengguna atau kata sandi salah.',
        'sesi'              => 'Sesi formulir sudah kedaluwarsa. Silakan coba lagi.',
        'terlalu_banyak'    => 'Terlalu banyak percobaan. Mohon tunggu beberapa menit lalu coba lagi.',
        'daftar_tutup'      => 'Pendaftaran akun baru sedang ditutup.',
        'nama_kosong'       => 'Nama lengkap wajib diisi.',
        'email_tidak_valid' => 'Format email tidak valid.',
        'email_dipakai'     => 'Email ini sudah terdaftar. Silakan masuk, atau gunakan "Lupa kata sandi".',
        'sandi_pendek'      => 'Kata sandi minimal 8 karakter.',
        'sandi_beda'        => 'Konfirmasi kata sandi tidak sama.',
        'gagal'             => 'Terjadi kesalahan. Silakan coba lagi.',
        'keluar'            => 'Anda sudah keluar dari akun.',
        'daftar'            => 'Akun berhasil dibuat. Selamat datang!',
    );
    return isset($peta[$kode]) ? $peta[$kode] : '';
}
