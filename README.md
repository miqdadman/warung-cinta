# Warung Cinta – Panduan Menjalankan
1. Ekstrak ZIP, buka folder `warung-cinta`.
2. Klik dua kali `index.html` (disarankan Google Chrome). Tidak perlu server/instalasi.
3. Masuk lewat tombol "Masuk" (atau pilih akun demo di halaman login). Kata sandi semua akun demo: `warung123`
   - pelanggan@warungcinta.demo → Katalog + pre-order via WhatsApp (pilih menu → tombol "Pesanan saya" → isi nama & jam ambil → kirim ke WhatsApp, lalu ambil di warung)
   - penjual@warungcinta.demo → Dashboard, Kasir (POS), Riwayat, Laporan, Kelola Porsi
   - admin@warungcinta.demo → Kelola menu, pengguna, toko/WhatsApp, riwayat, laporan
4. Data tersimpan di LocalStorage browser. Gunakan "Reset Data Demo" (halaman login / Toko admin) untuk mengembalikan data awal.
5. Versi 4. Nomor WhatsApp default: +62 858-8781-3397 (ada di script.js, konstanta WA_DEFAULT). Admin dapat mengubahnya di menu Toko, tetapi perubahan hanya tersimpan di browser yang dipakai.
Catatan: stok awal dan transaksi 45 hari terakhir adalah data simulasi.
6. Alur pre-order pelanggan: pesan WhatsApp hanya permintaan. Stok & laporan baru berubah setelah penjual mencatatnya di Kasir (POS).
6. Foto menu: taruh di assets/images/ dengan nama menu, misalnya tahu-mercon.jpg (juga bisa .jpeg/.png/.webp). Aplikasi mencoba format satu per satu dan memakai ilustrasi bawaan bila tidak ada.
