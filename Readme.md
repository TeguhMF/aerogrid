# AEROGRID — Road Bike & Track Fixie Marketplace

**AEROGRID** adalah aplikasi web e-commerce modern yang dirancang khusus untuk kurasi dan penjualan sepeda balap jalan raya (*Road Bike*), *Track Fixie*, serta komponen performa tinggi (*Wheelset & Aero Cockpit*). Proyek ini dibangun untuk memenuhi tugas mata kuliah **Pemrograman Web 1** menggunakan pendekatan *vanilla front-end* yang modular, responsif, dan terintegrasi penuh dengan `localStorage` tanpa memerlukan backend eksternal.

---

## Fitur Utama

### 1. Halaman Toko (`index.html`)
* **Editorial Full-Bleed Hero Banner:** Tampilan pembuka bervisual kontras tinggi dengan navigasi terintegrasi dan indikator ketersediaan stok *real-time*.
* **Katalog Dinamis & Filter Instan:** Menampilkan produk berdasarkan kategori (*Road Bike*, *Fixie*, *Wheelset & Parts*) lengkap dengan fitur pencarian langsung (*live search*).
* **Video & Soundcheck Hub:** Pemutar video showcase terintegrasi untuk mendemonstrasikan detail rangka dan suara *ratchet hub*.
* **Profil Showroom & Ulasan Rider:** Informasi standar perakitan bengkel AEROGRID serta testimoni komunitas pesepeda.
* **Slide-Over Cart (Bootstrap Offcanvas):** Keranjang belanja geser dari sisi kanan dengan kontrol kuantitas (`+`/`-`) yang tervalidasi terhadap sisa stok.
* **3-Step Dummy Checkout & Digital Invoice:**
  1. Form data pengiriman, kurir kargo, dan opsi perakitan (*Full Assembled* vs *In-Box 85%*).
  2. Simulasi pembayaran **QRIS Instan** serta **Virtual Account** (BCA / Mandiri).
  3. Penerbitan **Invoice Digital** berstatus lunas yang siap dicetak atau disimpan sebagai PDF (`@media print`).

### 2. Panel Kontrol / Admin Dashboard (`admin.html`)
* **Statistik KPI Real-Time:** Memantau total pendapatan, jumlah pesanan masuk, total katalog aktif, dan peringatan stok menipis (`< 3` unit).
* **Manajemen Pesanan Masuk:** Melihat detail pesanan dari halaman toko dan memperbarui status pengiriman (*Menunggu Konfirmasi*, *Sedang Dirakit*, *Dikirim Kargo*, *Selesai*).
* **Manajemen Katalog (CRUD):** Tambah, ubah harga/stok/gambar, dan hapus produk secara langsung dengan sinkronisasi otomatis ke halaman depan melalui `localStorage`.

---

## Teknologi yang Digunakan

* **HTML5 & CSS3** (Custom CSS Variables dengan palet warna *Navy Deep*, *Court Blue*, *White*, dan *Bright Yellow*)
* **Bootstrap 5.3.3** (Paket lokal `bootstrap-5.3.3-dist` untuk Grid System, Offcanvas, Modal, Table, dan Form)
* **Vanilla JavaScript (ES6 Modules)** dengan penyimpanan status menggunakan **Web Storage API (`localStorage`)**

---

## Struktur Direktori Proyek

```text
aerogrid/
├── index.html                  # Halaman utama toko (Landing Page, Katalog, Cart & Checkout)
├── admin.html                  # Halaman Panel Kontrol / Dashboard Admin
├── README.md                   # Dokumentasi proyek
├── bootstrap-5.3.3-dist/       # Library CSS & JS Bootstrap 5.3.3 lokal
├── css/
│   ├── theme.css               # Variabel warna, tipografi, dan komponen tombol global
│   ├── landing.css             # Styling Hero Banner, Katalog, Profil, Ulasan & Footer
│   ├── checkout.css            # Styling Offcanvas keranjang, QRIS simulasi & Invoice print
│   └── admin.css               # Styling Sidebar dan tabel Panel Kontrol
├── js/
│   ├── app-store.js            # Entry point halaman toko
│   ├── app-admin.js            # Entry point halaman admin
│   ├── data/
│   │   └── store.js            # Manajemen data default & CRUD localStorage
│   └── components/
│       ├── catalog.js          # Render kartu produk, filter kategori & live search
│       ├── cart.js             # Logika keranjang belanja Offcanvas
│       ├── checkout.js         # Logika 3-step checkout dummy & cetak invoice
│       └── admin-panel.js      # Logika KPI, status pesanan & CRUD produk admin
└── assets/
    ├── img/                    # Aset foto produk dan banner
    └── video/                  # Aset video showcase sepeda
```

---

## Cara Menjalankan di Lokal

1. Clone atau unduh repository ini ke komputer lokal.
2. Buka folder proyek `aerogrid` menggunakan **Visual Studio Code**.
3. Pastikan ekstensi **Live Server** terpasang (karena proyek menggunakan `<script type="module">`).
4. Klik kanan pada `index.html` lalu pilih **Open with Live Server**.
5. Untuk mengakses dashboard pengelolaan, klik menu **Panel Admin** di bilah navigasi atas atau buka `admin.html`.