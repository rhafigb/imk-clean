// controllers/publicController.js

// GET Halaman Utama
exports.getHomePage = (req, res) => {
  res.render('index', { title: 'Selamat Datang' });
};

// GET Halaman Katalog
exports.getKatalogPage = async (req, res) => {
  const { search, category } = req.query;
  const supabase = req.supabase;

  try {
    // Buat query dasar
    let query = supabase.from('products').select('*');

    // Filter berdasarkan pencarian nama
    if (search) {
      query = query.ilike('name', `%${search}%`); // ilike = case-insensitive
    }

    // Filter berdasarkan kategori
    if (category) {
      query = query.eq('category', category);
    }

    // Eksekusi query
    const { data: products, error } = await query.order('name', { ascending: true });

    if (error) throw error;

    // Ambil daftar kategori unik untuk dropdown filter
    const { data: categoriesData, error: catError } = await supabase
      .from('products')
      .select('category');
      
    if (catError) throw catError;

    // Ekstrak kategori unik
    const categories = [...new Set(categoriesData.map(p => p.category))];

    res.render('katalog', {
      title: 'Katalog Tanaman',
      products: products,
      categories: categories,
      currentSearch: search || '',
      currentCategory: category || ''
    });

  } catch (error) {
    console.error('Error fetching catalog:', error.message);
    res.status(500).send('Terjadi kesalahan server');
  }
};

// GET Halaman Detail Produk
exports.getDetailPage = async (req, res) => {
  const { id } = req.params;
  const supabase = req.supabase;

  try {
    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single(); // .single() untuk ambil 1 data atau error

    if (error) throw error;

    if (!product) {
      return res.status(404).render('404', { title: 'Produk Tidak Ditemukan' });
    }

    // Format pesan WhatsApp
    const message = `Halo, saya tertarik dengan produk "${product.name}" (ID: ${product.id}). Apakah masih tersedia?`;
    const whatsappLink = `https://api.whatsapp.com/send?phone=6281234567890&text=${encodeURIComponent(message)}`; // Ganti 628... dengan nomor Anda
    
    res.render('detail', {
      title: product.name,
      product: product,
      whatsappLink: whatsappLink
    });

  } catch (error) {
    console.error('Error fetching product detail:', error.message);
    res.status(500).send('Terjadi kesalahan server');
  }
};

// GET Halaman Tentang
exports.getAboutPage = (req, res) => {
  res.render('about', { title: 'Tentang Kami' });
};

// GET Halaman Chatbot (Dummy)
exports.getChatbotPage = (req, res) => {
  res.render('chatbot', { title: 'Chatbot' });
};