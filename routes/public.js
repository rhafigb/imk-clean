// routes/public.js

const express = require('express');
const router = express.Router();
const publicController = require('../controllers/publicController');

// Rute Halaman Utama
router.get('/', publicController.getHomePage);

// Rute Halaman Katalog (dengan query search & filter)
router.get('/katalog', publicController.getKatalogPage);

// Rute Halaman Detail Produk
router.get('/produk/:id', publicController.getDetailPage);

// Rute Halaman Tentang Kami
router.get('/about', publicController.getAboutPage);

// Rute Halaman Chatbot (Dummy)
router.get('/chatbot', publicController.getChatbotPage);

module.exports = router;