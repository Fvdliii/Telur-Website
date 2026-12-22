<?php
/** Template: Masuk / Daftar */
if (is_user_logged_in()) {
    wp_safe_redirect(telurqu_url('akun'));
    exit;
}
$galat   = isset($_GET['galat']) ? sanitize_key(wp_unslash($_GET['galat'])) : '';
$info    = isset($_GET['info']) ? sanitize_key(wp_unslash($_GET['info'])) : '';
$tab     = (isset($_GET['tab']) && $_GET['tab'] === 'daftar') ? 'daftar' : 'masuk';
$kembali = isset($_GET['kembali']) ? esc_url_raw(rawurldecode(wp_unslash($_GET['kembali']))) : '';
$kembali = $kembali ? wp_validate_redirect($kembali, '') : '';
$aksi    = admin_url('admin-post.php');
$boleh_daftar = (bool) get_option('users_can_register');
get_header();
?>

<main id="main-content">
  <section class="page-banner">
    <div class="container">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <a href="<?php echo esc_url(telurqu_url('beranda')); ?>">Beranda</a>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Masuk / Daftar</span>
      </nav>
      <h1>Masuk ke Akun Anda</h1>
      <p style="color:var(--text-secondary);margin:0;">Masuk atau buat akun agar belanja berikutnya lebih cepat.</p>
    </div>
  </section>

  <section class="section">
    <div class="container">
      <div class="auth-wrap panel-card" data-tab-awal="<?php echo esc_attr($tab); ?>">

        <?php if ($galat && telurqu_pesan($galat)) : ?>
          <div class="auth-alert is-error" role="alert"><?php echo esc_html(telurqu_pesan($galat)); ?></div>
        <?php elseif ($info && telurqu_pesan($info)) : ?>
          <div class="auth-alert is-ok" role="status"><?php echo esc_html(telurqu_pesan($info)); ?></div>
        <?php endif; ?>

        <div class="auth-tabs" role="tablist" aria-label="Masuk atau daftar">
          <button type="button" role="tab" class="auth-tab" data-tab="masuk" aria-selected="<?php echo $tab === 'masuk' ? 'true' : 'false'; ?>">Masuk</button>
          <button type="button" role="tab" class="auth-tab" data-tab="daftar" aria-selected="<?php echo $tab === 'daftar' ? 'true' : 'false'; ?>">Daftar Baru</button>
        </div>

        <!-- MASUK -->
        <form class="auth-panel" data-panel="masuk" method="post" action="<?php echo esc_url($aksi); ?>">
          <input type="hidden" name="action" value="telurqu_login" />
          <?php wp_nonce_field('telurqu_login', 'telurqu_nonce'); ?>
          <input type="hidden" name="kembali" value="<?php echo esc_attr($kembali); ?>" />

          <div class="field-group">
            <label for="login-log">Email atau Nama Pengguna</label>
            <input type="text" id="login-log" name="log" class="input-control" autocomplete="username" required />
          </div>
          <div class="field-group">
            <label for="login-pwd">Kata Sandi</label>
            <div class="pwd-row">
              <input type="password" id="login-pwd" name="pwd" class="input-control" autocomplete="current-password" required />
              <button type="button" class="pwd-toggle" data-pwd-toggle="login-pwd" aria-label="Tampilkan kata sandi">👁</button>
            </div>
          </div>
          <div class="auth-row">
            <label class="auth-check"><input type="checkbox" name="ingat" value="1" /> Ingat saya</label>
            <a href="<?php echo esc_url(wp_lostpassword_url(telurqu_url('masuk'))); ?>">Lupa kata sandi?</a>
          </div>
          <button type="submit" class="btn btn-primary btn-block">Masuk</button>
        </form>

        <!-- DAFTAR -->
        <form class="auth-panel" data-panel="daftar" method="post" action="<?php echo esc_url($aksi); ?>">
          <?php if (!$boleh_daftar) : ?>
            <div class="auth-alert is-error" role="note">
              Pendaftaran akun baru belum diaktifkan.
              <?php if (current_user_can('manage_options')) : ?>
                Aktifkan di Pengaturan → Umum → "Siapa saja dapat mendaftar".
              <?php endif; ?>
            </div>
          <?php else : ?>
            <input type="hidden" name="action" value="telurqu_register" />
            <?php wp_nonce_field('telurqu_register', 'telurqu_nonce'); ?>
            <div class="auth-hp" aria-hidden="true">
              <label>Jangan diisi <input type="text" name="situs_web" tabindex="-1" autocomplete="off" /></label>
            </div>
            <div class="field-group">
              <label for="reg-nama">Nama Lengkap</label>
              <input type="text" id="reg-nama" name="nama" class="input-control" autocomplete="name" required />
            </div>
            <div class="field-group">
              <label for="reg-email">Email</label>
              <input type="email" id="reg-email" name="email" class="input-control" autocomplete="email" required />
            </div>
            <div class="field-group">
              <label for="reg-pwd">Kata Sandi (minimal 8 karakter)</label>
              <div class="pwd-row">
                <input type="password" id="reg-pwd" name="pwd" class="input-control" autocomplete="new-password" minlength="8" required />
                <button type="button" class="pwd-toggle" data-pwd-toggle="reg-pwd" aria-label="Tampilkan kata sandi">👁</button>
              </div>
            </div>
            <div class="field-group">
              <label for="reg-pwd2">Ulangi Kata Sandi</label>
              <input type="password" id="reg-pwd2" name="pwd2" class="input-control" autocomplete="new-password" minlength="8" required />
            </div>
            <button type="submit" class="btn btn-primary btn-block">Buat Akun</button>
          <?php endif; ?>
        </form>

      </div>
    </div>
  </section>
</main>

<?php get_footer();
