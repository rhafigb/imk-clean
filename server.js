// server.js
require('dotenv').config(); 
const express = require('express'); 
const path = require('path');
const session = require('express-session');
const { createClient } = require('@supabase/supabase-js');
const cookieParser = require('cookie-parser');
// (File nlpManager sudah tidak diimpor, ini benar)

// Inisialisasi Aplikasi dan Supabase
const app = express(); 
const PORT = process.env.PORT || 3000;

// =============================================
// == BLOK KODE PENTING YANG HILANG ADA DI SINI ==
// =============================================
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Kesalahan: Variabel SUPABASE_URL atau SUPABASE_SERVICE_KEY tidak ditemukan di .env");
  process.exit(1); 
}

// Baris ini yang hilang:
const supabase = createClient(supabaseUrl, supabaseKey);
// =============================================

// Konfigurasi Middleware
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json()); 
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: { 
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 24 
  }
}));

// Middleware kustom (ini baris 32 yang error)
app.use((req, res, next) => {
  req.supabase = supabase; // Sekarang 'supabase' sudah terdefinisi dari blok di atas
  res.locals.adminLoggedIn = req.session.admin ? true : false;
  next();
});

// Pemuatan Rute (Routes)
const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');
const apiRoutes = require('./routes/api');

app.use('/', publicRoutes);
app.use('/admin', adminRoutes);
app.use('/api', apiRoutes);

// Penanganan Error (404 Not Found)
app.use((req, res) => {
  res.status(404).render('404', { title: '404 - Halaman Tidak Ditemukan' });
});

// Menjalankan Server
// (Sudah disederhanakan, tidak perlu 'await' nlp)
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});