// routes/admin.js

const express = require('express');
const router = express.Router();
const multer = require('multer');
const adminController = require('../controllers/adminController');
const productController = require('../controllers/productController');
const { isAuthenticated, isGuest } = require('../middleware/auth');

// Konfigurasi Multer untuk file upload (simpan di memori)
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

// --- Rute Autentikasi ---

// GET Halaman Login (hanya bisa diakses jika belum login)
router.get('/login', isGuest, adminController.getLoginPage);

// POST Proses Login
router.post('/login', isGuest, adminController.postLogin);

// GET Proses Logout (hanya bisa diakses jika sudah login)
router.get('/logout', isAuthenticated, adminController.getLogout);

// --- Rute Dashboard ---

// GET Halaman Dashboard (terproteksi)
router.get('/dashboard', isAuthenticated, adminController.getDashboardPage);

// --- Rute CRUD Produk (terproteksi) ---

// GET Halaman Manajemen Produk (List Produk)
router.get('/products', isAuthenticated, productController.getProductsPage);

// POST Tambah Produk Baru (Handle form + upload gambar)
router.post('/products/add', isAuthenticated, upload.single('image'), productController.postAddProduct);

// GET Halaman Edit Produk (Menampilkan form edit)
router.get('/products/edit/:id', isAuthenticated, productController.getEditProductPage);

// POST Update Produk (Handle form edit + upload gambar opsional)
router.post('/products/edit/:id', isAuthenticated, upload.single('image'), productController.postEditProduct);

// POST Hapus Produk
router.post('/products/delete/:id', isAuthenticated, productController.postDeleteProduct);

module.exports = router;