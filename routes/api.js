// routes/api.js

const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const chatController = require('../controllers/chatController'); // <-- Impor controller baru
const { isAuthenticated } = require('../middleware/auth');

// API Endpoint untuk update stok manual (terproteksi)
router.post('/products/stock', isAuthenticated, productController.apiUpdateStock);

// =============================================
// == RUTE API BARU UNTUK CHATBOT ==
// =============================================
// Ini adalah endpoint publik yang akan dipanggil oleh chatbot EJS
router.post('/chat', chatController.handleChat);

module.exports = router;