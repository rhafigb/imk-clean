// controllers/adminController.js

// GET Halaman Login
exports.getLoginPage = (req, res) => {
  res.render('admin/login', { 
    title: 'Admin Login', 
    error: null,
    layout: 'admin/layout' // Kita akan gunakan layout khusus admin
  });
};

// POST Proses Login
exports.postLogin = async (req, res) => {
  const { email, password } = req.body;
  const supabase = req.supabase;

  try {
    // 1. Cari admin berdasarkan email
    const { data: admin, error } = await supabase
      .from('admins')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !admin) {
      throw new Error('Email atau password salah.');
    }

    // 2. Verifikasi password
    // !! PERINGATAN KEAMANAN !!
    // Di dunia nyata, GANTI ini dengan `bcrypt.compare()`
    // const isValid = await bcrypt.compare(password, admin.password);
    const isValid = (password === admin.password); // <-- HANYA UNTUK DEMO

    if (!isValid) {
      throw new Error('Email atau password salah.');
    }

    // 3. Jika valid, simpan info admin ke session
    req.session.admin = {
      id: admin.id,
      email: admin.email
    };

    // 4. Redirect ke dashboard
    res.redirect('/admin/dashboard');

  } catch (error) {
    // Jika login gagal, render halaman login lagi dengan pesan error
    res.render('admin/login', {
      title: 'Admin Login',
      error: error.message,
      layout: 'admin/layout'
    });
  }
};

// GET Proses Logout
exports.getLogout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Error saat logout:', err);
      return res.redirect('/admin/dashboard');
    }
    // Hapus cookie dan redirect ke login
    res.clearCookie('connect.sid'); // Hapus cookie session
    res.redirect('/admin/login');
  });
};

// GET Halaman Dashboard
exports.getDashboardPage = async (req, res) => {
  const supabase = req.supabase;

  try {
    // 1. Ambil total produk
    const { count: totalProducts, error: productError } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true }); // 'head: true' hanya ambil count

    if (productError) throw productError;

    // 2. Ambil total stok
    const { data: stockData, error: stockError } = await supabase
      .from('products')
      .select('stock');
      
    if (stockError) throw stockError;
    const totalStock = stockData.reduce((acc, product) => acc + product.stock, 0);

    // 3. Ambil produk dengan stok rendah (misal: < 10)
    const { data: lowStockProducts, error: lowStockError } = await supabase
      .from('products')
      .select('name, stock')
      .lt('stock', 10) // 'lt' = less than
      .order('stock', { ascending: true });

    if (lowStockError) throw lowStockError;

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      layout: 'admin/layout',
      stats: {
        totalProducts: totalProducts || 0,
        totalStock: totalStock || 0,
        lowStockCount: lowStockProducts.length || 0
      },
      lowStockProducts: lowStockProducts
    });

  } catch (error) {
    console.error('Error fetching dashboard data:', error.message);
    res.status(500).send('Terjadi kesalahan saat memuat dashboard');
  }
};