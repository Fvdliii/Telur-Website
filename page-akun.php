<?php
/** Template: Akun Saya */
if (!is_user_logged_in()) {
    wp_safe_redirect(add_query_arg('kembali', rawurlencode(telurqu_url('akun')), telurqu_url('masuk')));
    exit;
}
$user  = wp_get_current_user();
$nama  = $user->display_name ? $user->display_name : $user->user_login;
$info  = isset($_GET['info']) ? sanitize_key(wp_unslash($_GET['info'])) : '';
$awal  = function_exists('mb_substr') ? mb_strtoupper(mb_substr($nama, 0, 1)) : strtoupper(substr($nama, 0, 1));
$since = date_i18n('j F Y', strtotime($user->user_registered));
get_header();
?>

<main id="main-content">
  <section class="page-banner">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="<?php echo esc_url(telurqu_url('beranda')); ?>">Beranda</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Akun Saya</span>
      </nav>
      <h1>Akun Saya</h1>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="auth-wrap panel-card">
        <?php if ($info && telurqu_pesan($info)) : ?>
          <div class="auth-alert is-ok" role="status"><?php echo esc_html(telurqu_pesan($info)); ?></div>
        <?php endif; ?>

        <div class="akun-head">
          <span class="akun-avatar" aria-hidden="true"><?php echo esc_html($awal); ?></span>
          <div>
            <h2 style="font-size:1.3rem;margin:0;">Halo, <?php echo esc_html($nama); ?>!</h2>
            <p class="akun-meta"><?php echo esc_html($user->user_email); ?></p>
            <p class="akun-meta">Bergabung sejak <?php echo esc_html($since); ?></p>
          </div>
        </div>

        <p class="akun-note">Pesanan Anda diproses lewat WhatsApp: pilih produk, isi keranjang, lalu kirim pesanan ke penjual. Nama Anda akan terisi otomatis saat checkout.</p>

        <div class="akun-actions">
          <a class="btn btn-primary" href="<?php echo esc_url(telurqu_url('katalog')); ?>">Belanja Telur</a>
          <a class="btn btn-secondary" href="<?php echo esc_url(telurqu_url('keranjang')); ?>">Lihat Keranjang</a>
          <a class="btn btn-outline" href="<?php echo esc_url(admin_url('profile.php')); ?>">Ubah Profil &amp; Kata Sandi</a>
          <a class="btn btn-outline" href="<?php echo esc_url(wp_logout_url(add_query_arg('info', 'keluar', telurqu_url('masuk')))); ?>">Keluar</a>
        </div>
      </div>
    </div>
  </section>
</main>

<?php get_footer();
