// Contoh konfigurasi lokal SiarDana.
// Salin berkas ini menjadi "config.local.js" di folder yang sama, lalu isi kunci API Gemini.
// config.local.js tidak ikut ke GitHub, jadi kunci tetap rahasia.
window.AKSI_DANA_CONFIG = {
  geminiKey: '',                       // kunci dari Google AI Studio; kosong = pakai OCR lokal
  geminiModel: 'gemini-flash-latest',  // boleh diganti, mis. 'gemini-3.5-flash-lite'
  rejectOldReceipts: false,            // true = tolak struk bertanggal sebelum acara dibuat
};
