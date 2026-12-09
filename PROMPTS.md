# Panduan Prompt Lanjutan di VS Code (Untuk Pengembangan Berikutnya)

Project `tuku.donat` sudah selesai dibangun dengan fitur inti lengkap. Jika kamu ingin mengembangkan fitur tambahan di VS Code, pakai prompt di bawah ini sesuai kebutuhan:

## 1. Sinkronisasi Real-Time Kasir & Pelanggan via Supabase Realtime
> "Aktifkan Supabase Realtime subscription di `src/app/orders/page.tsx` dan `src/app/admin/page.tsx` agar setiap kali kasir menekan tombol update status di `/admin`, progress stepper di HP pelanggan langsung berubah tanpa perlu refresh halaman."

## 2. Integrasi Payment Gateway Midtrans / Xendit (QRIS Otomatis)
> "Buatkan Next.js API Route di `src/app/api/checkout/route.ts` yang memanggil Midtrans Snap API untuk membuat transaksi QRIS otomatis, lalu buatkan webhook di `src/app/api/webhook/midtrans/route.ts` untuk mengubah status order di Supabase menjadi 'disiapkan' saat pembayaran lunas."

## 3. Login OTP WhatsApp / Google Auth
> "Tambahkan Supabase Auth (Google Login atau Magic Link) di `src/app/account/page.tsx` agar poin member dan riwayat pesanan tersimpan permanen per akun user lintas perangkat."

## 4. Ganti Gambar SVG dengan Foto Produk Asli
> "Ganti path gambar di `src/data/mockData.ts` dengan foto asli produk dari `public/images/` (format `.jpg` atau `.webp`) dan sesuaikan menu & harga agar sama persis dengan katalog UMKM saya."
