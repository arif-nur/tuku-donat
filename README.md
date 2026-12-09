# tuku.donat — PWA Order & Loyalty App (Ala Kopi Kenangan)

Aplikasi PWA mobile-first untuk UMKM donat & kopi **tuku.donat**, terinspirasi dari pengalaman pengguna aplikasi **Kopi Kenangan** (Pick-up/Delivery, Kustomisasi Box Donat & Topping, Voucher, Member Poin + QR, Pesan Lagi, Mode Kasir/Admin, dan Installable PWA).

## Fitur Utama

1. **Beranda (`/`)**: Kartu Member & Donat Poin + progress tier (`Manis -> Lumer -> Sultan`), toggle **Pick-up / Delivery**, pemilih outlet, carousel promo, **Pesan Lagi 1-klik**, dan menu terlaris.
2. **Menu & Kustomisasi (`/menu`)**: Pencarian real-time, filter kategori, serta **Bottom Sheet Detail Produk** (Box Builder pilih isi 6/12 donat, ekstra topping, sugar/ice level minuman, dan catatan).
3. **Checkout (`/checkout`)**: Pilih jam ambil atau alamat delivery, pasang kode voucher (`TUKUBARU`, `HEMATBOX`, `NGOPIYUK`), pilih pembayaran (QRIS / Transfer / Kasir), dan kirim struk otomatis ke **WhatsApp Outlet**.
4. **Pesanan (`/orders`)**: Live status tracker 4 tahap (`Diterima -> Disiapkan -> Siap -> Selesai`) + riwayat + tombol **Pesan Lagi**.
5. **Akun & QR Member (`/account`)**: Edit profil, lihat QR Member untuk scan kasir, daftar voucher, dan riwayat poin.
6. **Kasir / Admin Outlet (`/admin`)**: Dilindungi PIN (`123456` default), untuk mengubah status pesanan & stok menu.
7. **Siap Database Supabase (Opsional)**: Secara default berjalan mulus di browser (`localStorage`), dan otomatis sinkron ke 
