// bot/nlpManager.js

const { NlpManager } = require('node-nlp');
const fs = require('fs');

const modelPath = './bot/model.nlp';

const manager = new NlpManager({ languages: ['id'], forceNER: true });

async function trainAndSave() {
  console.log('Memulai pelatihan TaniBot (Otak Kiri)...');

  // =============================================
  // == DATASET LEBIH LENGKAP ==
  // =============================================

  // Kategori 1: Logika Bisnis (Akurat, ditangani Supabase)
  // -------------------------------------------------------------
  manager.addDocument('id', 'stok %plant% ada?', 'product.check_stock');
  manager.addDocument('id', 'apakah %plant% masih ada?', 'product.check_stock');
  manager.addDocument('id', 'cek %plant%', 'product.check_stock');
  manager.addDocument('id', 'ada %plant%?', 'product.check_stock');
  manager.addDocument('id', 'jual %plant%?', 'product.check_stock');
  manager.addDocument('id', '%plant% ready?', 'product.check_stock');
  manager.addDocument('id', 'ketersediaan %plant%', 'product.check_stock');

  manager.addDocument('id', 'harga %plant% berapa?', 'product.check_price');
  manager.addDocument('id', 'berapa harga %plant%?', 'product.check_price');
  manager.addDocument('id', '%plant% berapaan?', 'product.check_price');
  manager.addDocument('id', 'price list %plant%', 'product.check_price');

  // Kategori 2: Obrolan Umum (Dinamis, ditangani Groq)
  // -------------------------------------------------------------
  manager.addDocument('id', 'halo', 'greetings.hello');
  manager.addDocument('id', 'hai', 'greetings.hello');
  manager.addDocument('id', 'pagi', 'greetings.hello');
  manager.addDocument('id', 'siang', 'greetings.hello');
  manager.addDocument('id', 'sore', 'greetings.hello');
  manager.addDocument('id', 'permisi', 'greetings.hello');

  manager.addDocument('id', 'sampai jumpa', 'greetings.bye');
  manager.addDocument('id', 'dah', 'greetings.bye');
  manager.addDocument('id', 'makasih ya', 'smalltalk.thanks');
  manager.addDocument('id', 'terima kasih', 'smalltalk.thanks');
  manager.addDocument('id', 'ok sip', 'smalltalk.thanks');
  
  manager.addDocument('id', 'kamu siapa?', 'smalltalk.is_bot');
  manager.addDocument('id', 'ini bot ya?', 'smalltalk.is_bot');
  manager.addDocument('id', 'saya bicara dengan siapa?', 'smalltalk.is_bot');

  manager.addDocument('id', 'jam berapa buka?', 'store.hours');
  manager.addDocument('id', 'jadwal operasional', 'store.hours');
  manager.addDocument('id', 'alamatnya dimana?', 'store.address');
  manager.addDocument('id', 'lokasi toko', 'store.address');
  manager.addDocument('id', 'bisa kirim?', 'store.delivery');
  manager.addDocument('id', 'pengirimannya gimana?', 'store.delivery');
  manager.addDocument('id', 'cara beli gimana?', 'store.order');
  manager.addDocument('id', 'cara pesan', 'store.order');

  manager.addDocument('id', 'cara merawat tanaman', 'plant.care_general');
  manager.addDocument('id', 'gimana cara siram tanaman?', 'plant.care_general');
  manager.addDocument('id', 'pupuk yang bagus apa?', 'plant.care_general');
  manager.addDocument('id', 'kenapa daunnya kuning?', 'plant.care_general');

  manager.addDocument('id', 'rekomendasi tanaman', 'product.recommendation');
  manager.addDocument('id', 'tanaman untuk indoor', 'product.recommendation');
  manager.addDocument('id', 'tanaman buat pemula', 'product.recommendation');
  manager.addDocument('id', 'tanaman yang gampang dirawat', 'product.recommendation');

  // Kategori 3: Di Luar Topik (Akan ditolak oleh AI)
  // -------------------------------------------------------------
  manager.addDocument('id', 'cuaca hari ini', 'smalltalk.other');
  manager.addDocument('id', 'kamu suka makan apa?', 'smalltalk.other');
  manager.addDocument('id', '1 + 1 berapa?', 'smalltalk.other');
  manager.addDocument('id', 'presiden indonesia siapa?', 'smalltalk.other');
  manager.addDocument('id', 'ibu kota baru', 'smalltalk.other');
  
  await manager.train();
  manager.save(modelPath);
  console.log('TaniBot (Otak Kiri) selesai dilatih!');
}

async function setupNlp() {
  if (fs.existsSync(modelPath)) {
    manager.load(modelPath);
    console.log('TaniBot (Otak Kiri) berhasil dimuat.');
  } else {
    await trainAndSave();
  }
}

module.exports = {
  manager,
  setupNlp
};