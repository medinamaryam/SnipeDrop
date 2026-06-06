# Panduan Menjalankan SnipeDrop di Localhost (XAMPP & phpMyAdmin)

Aplikasi **SnipeDrop** dirancang sebagai aplikasi full-stack dengan frontend **React (Vite/TypeScript)** dan backend **Express Engine**. Aplikasi ini sudah dikonfigurasi untuk terhubung dengan **Midtrans Sandbox** asli serta database **MySQL / phpMyAdmin** lokal.

Berikut adalah langkah-langkah lengkap untuk memasang dan menjalankan aplikasi ini di komputer lokal Anda untuk demo presentasi atau tugas kuliah.

---

## 🛠️ Prasyarat (Prerequisites)
1. **Node.js**: Pastikan Anda sudah menginstal Node.js (versi 18 ke atas direkomendasikan). Unduh di [nodejs.org](https://nodejs.org/).
2. **XAMPP / Laragon / WAMP**: Digunakan untuk menyalakan modul Apache dan MySQL lokal agar phpMyAdmin aktif.
3. Kontrol panel **XAMPP** sudah berjalan dengan status **Apache = Green/Start** dan **MySQL = Green/Start**.

---

## 🔥 Langkah 1: Export dari AI Studio
1. Klik menu opsi di pojok kanan atas AI Studio.
2. Pilih **Export** -> **Download ZIP** untuk mengunduh semua berkas kode proyek ini.
3. Ekstrak file ZIP tersebut ke folder kerja pilihan Anda di komputer Anda (misalnya di folder `D:/Kuliah/snipedrop`).

---

## 💾 Langkah 2: Mengimpor Database ke phpMyAdmin
Kami telah menyertakan berkas skema & data sampel sql di root folder bernama `snipedrop_database.sql`.
1. Buka browser Anda dan akses halaman kontrol phpMyAdmin lokal:
   ```text
   http://localhost/phpmyadmin/
   ```
2. Buat database baru:
   - Klik menu **New** atau **Baru** pada panel sebelah kiri.
   - Masukkan nama database: `snipedrop_db`
   - Klik **Create** atau **Buat**.
3. Impor berkas SQL:
   - Pilih database `snipedrop_db` yang baru Anda buat.
   - Klik tab **Import** di bagian menu atas.
   - Klik **Choose File** (Pilih Berkas) dan navigasikan ke dalam folder hasil ekstraksi SnipeDrop Anda, lalu pilih berkas:
     ```text
     snipedrop_database.sql
     ```
   - Gulir ke bawah dan klik tombol **Import** atau **Kirim**.
   - Selesai! Semua tabel (`users`, `thrift_drops`, `direct_orders`, dan `midtrans_credentials`) beserta isi sampel akan langsung terbuat secara instan.

---

## 🔑 Langkah 3: Membuat File `.env` Lokal
Untuk mengaktifkan koneksi database secara lokal, Anda perlu menyalin template lingkungan.
1. Di dalam folder root proyek Anda, cari berkas bernama `.env.example`.
2. Duplikat/salin berkas tersebut lalu ubah nama hasil salinannya menjadi `.env` (tanpa kata `.example`).
3. Buka berkas `.env` menggunakan editor teks (seperti VS Code atau Notepad), kemudian konfigurasikan isinya:

```env
# GEMINI AI API (Jika diperlukan)
GEMINI_API_KEY="isikan_bila_ada"

# Midtrans Payment Gateway Sandbox Credentials (Sudah Terisi Otomatis)
MIDTRANS_MERCHANT_ID="M763988324"
MIDTRANS_CLIENT_KEY="Mid-client-l_YA0OuWrH8a-RAy"
MIDTRANS_SERVER_KEY="Mid-server-Gzi-SzwxSaOkVJgPnZQ3M9_w"

# MySQL phpMyAdmin Database Credentials
# Isikan "localhost" untuk mengaktifkan koneksi database MySQL asli Anda!
DB_HOST="localhost"
DB_USER="root"
DB_PASSWORD=""
DB_NAME="snipedrop_db"
```

> **Catatan penting:** Pastikan variabel `DB_HOST` terisi `"localhost"` agar aplikasi berpindah dari mode Sandbox offline (Simulasi Memori) ke mode Database Aktif yang terhubung ke phpMyAdmin.

---

## 🏃 Langkah 4: Menjalankan Aplikasi
1. Buka aplikasi Terminal favorit Anda (VS Code Terminal, Git Bash, Command Prompt, atau PowerShell).
2. Arahkan direktori terminal ke folder proyek SnipeDrop Anda (contoh: `cd d:/Kuliah/snipedrop`).
3. Jalankan perintah berikut untuk mengunduh semua library pendukung ( dependencies ):
   ```bash
   npm install
   ```
4. Setelah instalasi selesai, jalankan server pengembangan (development mode):
   ```bash
   npm run dev
   ```
5. Konsol terminal Anda akan mengeluarkan teks konfirmasi:
   ```text
   🔌 MySQL database configuration initialized successfully.
   Express custom server listening at http://0.0.0.0:3000 in development mode.
   ```
6. Buka browser Anda dan akses aplikasi melalui alamat:
   ```text
   http://localhost:3000
   ```

---

## 🎓 Tips Presentasi / Uji Coba Bersama Dosen
1. **Fitur Admin Panel**: Masuk ke menu Admin di pojok kanan atas aplikasi. Di sana, terdapat bagian khusus bernama **Integrasi Database phpMyAdmin (MySQL)**.
2. **Koneksi Real-time**: Anda dapat menekan tombol **Check Conn** untuk mendeteksi status konektivitas secara instan. Jika koneksi hijau, tandanya backend berhasil berbicara dengan server database phpMyAdmin komputer Anda.
3. **Pembayaran Midtrans**: Ketika Anda menekan tombol "Bayar Direct dengan Midtrans" pada salah satu thrift item di catalog, pop-up pembayaran pembayaran asli Midtrans Snap akan muncul di browser lokal Anda. Setelah transaksi selesai (misalnya menggunakan simulasi pembayaran QRIS Sandbox), rincian status transaksi baru tersebut akan langsung disimpan secara persisten ke dalam tabel database MySQL `direct_orders` Anda!
4. **Verifikasi Manual**: Anda dapat membuka phpMyAdmin di browser Anda, masuk ke tabel `direct_orders`, dan menyegarkan halaman tersebut untuk membuktikan ke dosen Anda bahwa baris data pembelian baru telah masuk secara otomatis tanpa rekayasa.
