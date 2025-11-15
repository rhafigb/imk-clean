// middleware/auth.js

/**
 * Middleware untuk mengecek apakah admin sudah login.
 * Jika sudah login, lanjutkan ke request berikutnya.
 * Jika belum, redirect ke halaman login.
 */
const isAuthenticated = (req, res, next) => {
  if (req.session.admin) {
    // Admin sudah login, lanjutkan
    next();
  } else {
    // Admin belum login, redirect ke halaman login
    res.redirect('/admin/login');
  }
};

/**
 * Middleware untuk mengecek apakah admin SUDAH login.
 * Jika sudah, redirect ke dashboard (misalnya, agar tidak bisa akses halaman login lagi).
 */
const isGuest = (req, res, next) => {
  if (req.session.admin) {
    res.redirect('/admin/dashboard');
  } else {
    next();
  }
};

module.exports = {
  isAuthenticated,
  isGuest
};