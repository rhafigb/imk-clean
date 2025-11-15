// controllers/productController.js
// const { v4: uuidv4 } = require('uuid'); // Kita akan butuh ini, tapi multer tidak ada di sini

// GET Halaman Manajemen Produk (List)
exports.getProductsPage = async (req, res) => {
  const supabase = req.supabase;
  try {
    const { data: products, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;

    res.render('admin/products', {
      title: 'Manajemen Produk',
      layout: 'admin/layout',
      products: products,
      success: req.query.success // Ambil pesan sukses dari query param (setelah redirect)
    });

  } catch (error) {
    console.error('Error fetching products:', error.message);
    res.status(500).send('Terjadi kesalahan server');
  }
};

// POST Tambah Produk Baru
exports.postAddProduct = async (req, res) => {
  const { name, description, price, stock, category } = req.body;
  const file = req.file;
  const supabase = req.supabase;
  const BUCKET_NAME = 'plant_images';

  try {
    if (!file) {
      throw new Error('Gambar produk wajib diupload.');
    }

    // 1. Upload Gambar ke Supabase Storage
    const fileName = `${Date.now()}-${file.originalname.replace(/\s/g, '-')}`;
    const { data: uploadData, error: uploadError } = await supabase
      .storage
      .from(BUCKET_NAME)
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
        cacheControl: '3600', // Cache 1 jam
      });

    if (uploadError) {
      throw new Error(`Gagal upload gambar: ${uploadError.message}`);
    }

    // 2. Dapatkan URL publik dari gambar yang diupload
    const { data: publicUrlData } = supabase
      .storage
      .from(BUCKET_NAME)
      .getPublicUrl(fileName);

    const imageUrl = publicUrlData.publicUrl;

    // 3. Insert data produk ke Database
    const { error: insertError } = await supabase
      .from('products')
      .insert({
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock),
        category,
        image_url: imageUrl
      });

    if (insertError) {
      throw new Error(`Gagal menyimpan produk: ${insertError.message}`);
    }

    // 4. Redirect kembali ke halaman produk dengan pesan sukses
    res.redirect('/admin/products?success=Produk berhasil ditambahkan');

  } catch (error) {
    console.error('Error adding product:', error.message);
    // Tampilkan error (di aplikasi nyata, buat halaman error khusus)
    res.status(500).send(error.message);
  }
};

// GET Halaman Edit Produk
exports.getEditProductPage = async (req, res) => {
  const { id } = req.params;
  const supabase = req.supabase;
  try {
    const { data: product, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();
      
    if (error || !product) {
      throw new Error('Produk tidak ditemukan.');
    }

    res.render('admin/edit', {
      title: `Edit: ${product.name}`,
      layout: 'admin/layout',
      product: product,
      error: null
    });

  } catch (error) {
    console.error('Error fetching product for edit:', error.message);
    res.redirect('/admin/products');
  }
};

// POST Update Produk
exports.postEditProduct = async (req, res) => {
  const { id } = req.params;
  const { name, description, price, stock, category, old_image_url } = req.body;
  const file = req.file; // File gambar baru (jika ada)
  const supabase = req.supabase;
  const BUCKET_NAME = 'plant_images';

  let imageUrl = old_image_url; // Default gunakan URL gambar lama

  try {
    // 1. Cek jika ada gambar baru diupload
    if (file) {
      // 1a. Upload gambar baru
      const fileName = `${Date.now()}-${file.originalname.replace(/\s/g, '-')}`;
      const { data: uploadData, error: uploadError } = await supabase
        .storage
        .from(BUCKET_NAME)
        .upload(fileName, file.buffer, {
          contentType: file.mimetype
        });
        
      if (uploadError) throw new Error(`Gagal upload gambar baru: ${uploadError.message}`);

      // 1b. Dapatkan URL publik baru
      imageUrl = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName).data.publicUrl;

      // 1c. Hapus gambar lama dari storage (opsional, tapi best practice)
      // Ekstrak nama file lama dari URL
      const oldFileName = old_image_url.split('/').pop();
      if (oldFileName) {
        await supabase.storage.from(BUCKET_NAME).remove([oldFileName]);
      }
    }

    // 2. Update data di database
    const { error: updateError } = await supabase
      .from('products')
      .update({
        name,
        description,
        price: parseFloat(price),
        stock: parseInt(stock),
        category,
        image_url: imageUrl // URL baru atau URL lama
      })
      .eq('id', id);
      
    if (updateError) throw new Error(`Gagal update produk: ${updateError.message}`);

    // 3. Redirect ke halaman list produk
    res.redirect('/admin/products?success=Produk berhasil diperbarui');

  } catch (error) {
    console.error('Error updating product:', error.message);
    // Jika gagal, render ulang halaman edit dengan pesan error
    // (Kita perlu fetch ulang data produknya)
    const { data: product } = await supabase.from('products').select('*').eq('id', id).single();
    res.render('admin/edit', {
      title: `Edit: ${product.name}`,
      layout: 'admin/layout',
      product: product,
      error: error.message
    });
  }
};


// POST Hapus Produk
exports.postDeleteProduct = async (req, res) => {
  const { id } = req.params;
  const supabase = req.supabase;
  const BUCKET_NAME = 'plant_images';

  try {
    // 1. Ambil data produk untuk mendapatkan image_url
    const { data: product, error: findError } = await supabase
      .from('products')
      .select('image_url')
      .eq('id', id)
      .single();

    if (findError || !product) {
      throw new Error('Produk tidak ditemukan.');
    }

    // 2. Hapus data dari database
    const { error: deleteError } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (deleteError) {
      throw new Error(`Gagal menghapus produk: ${deleteError.message}`);
    }

    // 3. Hapus file dari Storage
    const fileName = product.image_url.split('/').pop();
    if (fileName) {
      const { error: storageError } = await supabase
        .storage
        .from(BUCKET_NAME)
        .remove([fileName]);
        
      if (storageError) {
        // Log error tapi jangan hentikan proses, data DB sudah terhapus
        console.warn(`Gagal hapus file dari storage: ${storageError.message}`);
      }
    }

    res.redirect('/admin/products?success=Produk berhasil dihapus');

  } catch (error) {
    console.error('Error deleting product:', error.message);
    res.status(500).send(error.message);
  }
};

// API: Update Stok
exports.apiUpdateStock = async (req, res) => {
  const { productId, newStock } = req.body;
  const supabase = req.supabase;

  try {
    const { data, error } = await supabase
      .from('products')
      .update({ stock: parseInt(newStock) })
      .eq('id', productId)
      .select() // Kembalikan data yang diupdate
      .single();

    if (error) {
      throw new Error(error.message);
    }

    // Kirim respon JSON sukses
    res.status(200).json({
      success: true,
      message: 'Stok berhasil diperbarui.',
      updatedProduct: data
    });

  } catch (error) {
    console.error('API Error updating stock:', error.message);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};