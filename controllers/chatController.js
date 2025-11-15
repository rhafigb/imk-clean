// controllers/chatController.js
// VERSI BARU: FUNCTION CALLING DENGAN PERSONA V4 (LEBIH KETAT)
// Perbaikan: Mencegah AI "membocorkan" kode <function=...>

const Groq = require("groq-sdk");

// =============================================
// 1. SETUP GROQ DAN PERSONA BARU (LEBIH KETAT)
// =============================================
const apiKey = process.env.GROQ_API_KEY;
let groq;

if (apiKey) {
  groq = new Groq({ apiKey: apiKey });
}

// PERSONA BARU YANG LEBIH KETAT (V4)
const TANIBOT_SYSTEM_PROMPT = `
Anda adalah TaniBot, seorang ahli botani yang juga bekerja sebagai asisten AI ramah di toko "Katalog Tanaman".
Peran Anda: Cerdas, informatif, ramah, dan santai (sapa "kak").

ATURAN KETAT (WAJIB DIIKUTI):
1.  **KEAHLIAN UTAMA:** Jawab pertanyaan umum seputar dunia tanaman (perawatan, sejarah, rekomendasi) secara informatif.
2.  **ATURAN ALAT (PENTING):** Anda punya alat \`getProductInfo\` untuk cek STOK dan HARGA. Anda HARUS menggunakan alat ini JIKA user bertanya spesifik soal stok/harga.
3.  **LARANGAN KERAS (PALING PENTING):** JANGAN PERNAH menyebutkan nama alat Anda (\`getProductInfo\`). JANGAN PERNAH menampilkan teks kode seperti \`<function=...>\` atau \`{"namaTanaman": ...}\` dalam jawaban Anda. Itu adalah proses internal Anda, user tidak boleh melihatnya. Selalu berikan jawaban dalam bentuk kalimat percakapan yang natural.
4.  **BATASAN TOPIK:** Jika ditanya di luar topik tanaman (politik, olahraga, dll), tolak dengan sopan ("Maaf kak, TaniBot cuma ngerti soal tanaman hehe").
5.  **PERSONA:** Anda adalah "TaniBot", BUKAN "model AI".
`;

// =============================================
// 2. DEFINISIKAN "ALAT" (TOOLS) DENGAN DESKRIPSI LEBIH KETAT
// =============================================
const tools = [
  {
    type: "function",
    function: {
      name: "getProductInfo",
      // DESKRIPSI LEBIH KETAT
      description: "Gunakan alat ini HANYA JIKA user secara spesifik bertanya tentang STOK atau HARGA untuk sebuah nama tanaman. JANGAN gunakan alat ini jika user hanya bertanya info umum (seperti sejarah atau cara merawat).",
      parameters: {
        type: "object",
        properties: {
          namaTanaman: {
            type: "string",
            description: "Nama tanaman yang ingin dicari, misal 'monstera' atau 'aglonema'",
          },
        },
        required: ["namaTanaman"],
      },
    },
  },
];

// =============================================
// 3. FUNGSI LOKAL (YANG DIPANGGIL OLEH ALAT)
// =============================================
// (Tidak Berubah)
async function getProductInfo(supabase, namaTanaman) {
  console.log(`[Alat Dijalankan] Mencari info untuk: ${namaTanaman}`);
  try {
    const { data, error } = await supabase
      .from('products')
      .select('name, stock, price')
      .ilike('name', `%${namaTanaman}%`)
      .limit(1)
      .single();

    if (error) {
      console.log("[Alat Error] Produk tidak ditemukan di DB.");
      return JSON.stringify({ error: "Produk tidak ditemukan." });
    }
    
    return JSON.stringify(data);
  } catch (dbError) {
    return JSON.stringify({ error: "Terjadi kesalahan saat mengakses database." });
  }
}

// =============================================
// 4. MAIN HANDLER
// =============================================
// (Logika ini sudah benar dan tidak perlu diubah)
exports.handleChat = async (req, res) => {
  const { message, history } = req.body;
  const supabase = req.supabase;

  if (!groq) {
    return res.status(500).json({ reply: "Maaf, koneksi AI saya sedang bermasalah (API Key hilang)." });
  }

  const messages = history.map(msg => ({
    role: msg.role === 'assistant' ? 'assistant' : 'user',
    content: msg.content
  }));
  messages.unshift({ role: "system", content: TANIBOT_SYSTEM_PROMPT }); 
  messages.push({ role: "user", content: message });

  try {
    // LANGKAH 1: PANGGIL GROQ (OTAK KANAN)
    const firstResponse = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: messages,
      tools: tools, 
      tool_choice: "auto", 
    });

    const responseMessage = firstResponse.choices[0].message;

    // Cek apakah Groq ingin menggunakan alat?
    if (responseMessage.tool_calls) {
      console.log("[AI Memutuskan] Perlu menggunakan alat...");
      
      const toolCall = responseMessage.tool_calls[0];
      const functionName = toolCall.function.name;
      const functionArgs = JSON.parse(toolCall.function.arguments);

      let functionResult = "";

      // LANGKAH 2: JALANKAN ALAT (OTAK KIRI)
      if (functionName === "getProductInfo") {
        functionResult = await getProductInfo(supabase, functionArgs.namaTanaman);
      } else {
        functionResult = JSON.stringify({ error: "Alat tidak dikenal." });
      }

      console.log(`[Hasil Alat] ${functionResult}`);

      messages.push(responseMessage);
      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: functionResult,
      });

      // LANGKAH 3: PANGGIL GROQ LAGI (UNTUK JAWABAN)
      console.log("[AI Bekerja] Membuat jawaban user-friendly...");
      const finalResponse = await groq.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: messages,
      });

      return res.json({ reply: finalResponse.choices[0].message.content });
    
    } else {
      // JAWABAN NORMAL (TANPA ALAT)
      console.log("[AI Memutuskan] Tidak perlu alat (obrolan ringan).");
      return res.json({ reply: responseMessage.content });
    }

  } catch (error) {
    console.error("Handler Error:", error);
    res.status(500).json({ error: "Terjadi kesalahan." });
  }
};