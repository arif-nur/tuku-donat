# tuku.donat — PWA Order & Loyalty App (Ala Kopi Kenangan)

Aplikasi PWA mobile-first untuk UMKM donat & kopi **tuku.donat**, terinspirasi dari pengalaman pengguna aplikasi **Kopi Kenangan** (Pick-up/Delivery, Kustomisasi Box Donat & Topping, Voucher, Member Poin + QR, Pesan Lagi, Mode Kasir/Admin, dan Installable PWA).

## Fitur Utama

1. **Beranda (`/`)**: Kartu Member & Donat Poin + progress tier (`Manis -> Lumer -> Sultan`), toggle **Pick-up / Delivery**, pemilih outlet, carousel promo, **Pesan Lagi 1-klik**, dan menu terlaris.
2. **Menu & Kustomisasi (`/menu`)**: Pencarian real-time, filter kategori, serta **Bottom Sheet Detail Produk** (Box Builder pilih isi 6/12 donat, ekstra topping, sugar/ice level minuman, dan catatan).
3. **Checkout (`/checkout`)**: Pilih jam ambil atau alamat delivery, pasang kode voucher (`TUKUBARU`, `HEMATBOX`, `NGOPIYUK`), pilih pembayaran (QRIS / Transfer / Kasir), dan kirim struk otomatis ke **WhatsApp Outlet**.
4. **Pesanan (`/orders`)**: Live status tracker 4 tahap (`Diterima -> Disiapkan -> Siap -> Selesai`) + riwayat + tombol **Pesan Lagi**.
5. **Akun & QR Member (`/account`)**: Edit profil, lihat QR Member untuk scan kasir, daftar voucher, dan riwayat poin.
6. **Kasir / Admin Outlet (`/admin`)**: Dilindungi PIN (`123456` default), untuk mengubah status pesanan & stok menu.
7. **Siap Database Supabase (Opsional)**: Secara default berjalan mulus di browser (`localStorage`), dan otomatis sinkron ke Supabase jika `NEXT_PUBLIC_SUPABASE_URL` & `NEXT_PUBLIC_SUPABASE_ANON_KEY` diisi.

---

## Menjalankan di VS Code (Lokal)

1. Buka folder project ini di **VS Code**.
2. Salin `.env.example` menjadi `.env.local`, lalu sesuaikan nomor WhatsApp outlet:
   ```bash
   NEXT_PUBLIC_WHATSAPP_NUMBER=6281234567890
   NEXT_PUBLIC_ADMIN_PIN=123456
   ```
3. Jalankan dev server:
   ```bash
   npm run dev
   ```
4. Buka `http://localhost:3000` (disarankan pakai DevTools mode HP 390x844).

---

## Mengaktifkan Database Supabase (Opsional)

1. Buat project gratis di [supabase.com](https://supabase.com).
2. Buka **SQL Editor** dan jalankan isi file `supabase/schema.sql`.
3. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` di `.env.local` (lokal) dan di **Vercel Environment Variables** (produksi).

---

## Deploy ke Vercel & Custom Domain

1. Push repo ini ke GitHub, atau langsung jalankan dari terminal VS Code:
   ```bash
   npx vercel
   npx vercel --prod
   ```
2. Jika ingin menghubungkan domain sendiri (misal `tukudonat.id` atau `order.tukudonat.com`):
   - Masuk ke **Vercel Dashboard -> Project -> Settings -> Domains**.
   - Tambahkan domain kamu dan ikuti panduan CNAME/A Record di penyedia domain.
   - HTTPS otomatis aktif agar fitur **Install PWA (APK-like)** bekerja di Android & iOS.
