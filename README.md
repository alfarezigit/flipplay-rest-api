<div align="center">

# FlipPlay — REST API & Frontend

**Aplikasi Web Katalog Film & Serial dengan Manajemen Koleksi Pribadi dan Creator Studio**

![Laravel](https://img.shields.io/badge/Laravel-12-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)
![PHP](https://img.shields.io/badge/PHP-8.2%2B-777BB4?style=for-the-badge&logo=php&logoColor=white)
![JWT Auth](https://img.shields.io/badge/Auth-JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES%20Modules-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

</div>

---

## 1. Deskripsi Proyek

**FlipPlay** adalah aplikasi web katalog film dan serial beserta pengelolaan koleksi media pribadi pengguna yang dikembangkan selama Praktikum Pemrograman Web.

Proyek ini terdiri dari dua bagian utama yang terintegrasi:
- **Backend (REST API):** Dibangun menggunakan **Laravel 12**, **Eloquent ORM**, **Laravel API Resources**, dan autentikasi **JWT (`tymon/jwt-auth`)** dengan pembagian hak akses berbasis role (`user` dan `creator`).
- **Frontend:** Dibangun menggunakan **HTML**, **CSS modern** (mendukung tema terang/gelap), dan **JavaScript Vanilla (ES Modules)** dengan bundler **Vite 7** yang terhubung langsung ke REST API backend.

---

## 2. Daftar Fitur & Cara Penggunaan

### A. Autentikasi & Manajemen Akun (JWT)
- **Fitur:** Registrasi akun baru (`user`), login menggunakan email & password untuk mendapatkan token JWT, melihat profil aktif, serta logout.
- **Cara Penggunaan (UI):**
  1. Buka halaman **Register** (`register.html`) untuk mendaftar akun baru, lalu lanjutkan ke halaman **Login** (`login.html`).
  2. Atau langsung login di `login.html` menggunakan akun demo yang tersedia. Setelah berhasil, token JWT dan role pengguna otomatis tersimpan di browser.
  3. Klik tombol **Logout** di bilah navigasi untuk keluar dan menghapus sesi token.

### B. Katalog & Pencarian Media Publik
- **Fitur:** Menampilkan daftar seluruh film/serial yang tersedia beserta cover, tipe, genre, tahun rilis, dan deskripsi; serta fitur pencarian media.
- **Cara Penggunaan (UI):**
  1. Buka halaman utama (`index.html`) — katalog dapat dilihat langsung tanpa perlu login.
  2. Gunakan kolom pencarian untuk memfilter media berdasarkan kata kunci judul (`?title=...` atau `?search=...`).

### C. Koleksi Media Pribadi (Khusus Role `user`)
- **Fitur:** Pengguna dengan role `user` dapat menyimpan media favorit ke koleksi pribadi, melihat daftar koleksi sendiri, dan menghapus media dari koleksi.
- **Cara Penggunaan (UI):**
  1. Login menggunakan akun dengan role `user` (contoh: `user@mail.com` / `password123`).
  2. Pada halaman utama (`index.html`), klik tombol **Simpan / Tambah ke Koleksi** pada kartu media yang diinginkan.
  3. Buka bagian/daftar **Koleksi Saya** untuk melihat daftar media yang sudah disimpan, atau klik **Hapus dari Koleksi** untuk mengeluarkannya.

### D. Creator Studio, Upload Cover & Koleksi Semua User (Khusus Role `creator`)
- **Fitur:** Pengguna dengan role `creator` memiliki halaman khusus untuk mengelola konten miliknya sendiri (Create, Read, Update, Delete) beserta upload gambar cover (`jpg`, `jpeg`, `png`, `webp`, maksimal 2 MB), indikator **loading 3 detik** saat upload/update, **pop-up konfirmasi hapus di dalam web**, serta bagian **Koleksi Semua User** untuk memantau media yang disimpan oleh tiap pengguna. Creator tidak dapat mengubah/menghapus konten milik creator lain.
- **Cara Penggunaan (UI):**
  1. Login menggunakan akun dengan role `creator` (`creator@mail.com` / `password123`).
  2. Masuk ke halaman **Creator Studio** (`creator-studio.html`).
  3. **Tambah Media:** Isi form judul, tipe, genre, tahun rilis, deskripsi, dan pilih file gambar cover, lalu klik **Tambah Konten** (akan tampil overlay loading 3 detik hingga proses selesai).
  4. **Edit Media:** Pilih media milik sendiri dari daftar, perbarui data atau unggah cover baru, lalu klik **Simpan Perubahan** (akan tampil overlay loading 3 detik).
  5. **Hapus Media:** Klik tombol **Hapus**, lalu konfirmasi melalui **pop-up modal di dalam halaman** (**Ya, Hapus** / **Batal**).
  6. **Lihat Koleksi Semua User:** Gulir ke bagian **Koleksi Semua User** di bawah daftar konten untuk melihat daftar media yang disimpan oleh masing-masing akun `user`.

> [!NOTE]
> Data media awal dari seeder tidak menyertakan file upload fisik, sehingga frontend menampilkan gambar fallback dari `assets/covers/`. Media yang diunggah melalui Creator Studio akan menggunakan file cover asli dari storage Laravel.

### E. Tema Terang / Gelap (Light / Dark Mode)
- **Fitur:** Pengaturan tampilan tema terang dan gelap yang tersimpan di browser (`localStorage`).
- **Cara Penggunaan:** Klik tombol pengubah tema pada bilah navigasi di halaman mana saja.

### F. Navigasi Responsif (Hamburger), Form Kontak & Notifikasi
- **Fitur:** Tata letak responsif (desktop, tablet, mobile) dengan tombol **Hamburger Menu** pada layar kecil, footer 3 kolom di semua halaman, serta **Form Kontak** (`#kontak`) dengan validasi input, loading pengiriman (1,5 detik), dan notifikasi toast di dalam halaman.
- **Cara Penggunaan:**
  1. Pada layar mobile, klik ikon hamburger (`☰`) di pojok kanan atas untuk membuka atau menutup menu navigasi.
  2. Gulir ke bagian **Hubungi Kami** di halaman utama (`index.html`), isi nama, email, dan pesan, lalu klik **Kirim Pesan** hingga notifikasi **Pesan Berhasil Terkirim** muncul.

---

## 3. Akun Demo (Seeder)

Menjalankan seeder akan membuat akun demo berikut (seluruh password: `password123`):

| Nama | Email | Password | Role |
| :--- | :--- | :--- | :--- |
| Demo User | `user@mail.com` | `password123` | `user` |
| Demo Creator | `creator@mail.com` | `password123` | `creator` |

> [!TIP]
> Registrasi publik (`/api/auth/register`) selalu menetapkan role sebagai `user` di sisi server. Akun `creator` dibuat melalui seeder atau proses administrasi.

---

## 4. Instalasi, Konfigurasi, dan Cara Menjalankan Proyek

### Prasyarat
- **Backend:** PHP `>= 8.2`, Composer, MySQL (atau SQLite), dan ekstensi PHP `pdo_mysql` / `pdo_sqlite`.
- **Frontend:** Node.js `20.19+` atau `22.12+` dan npm (untuk Vite 7).

### Langkah 1 — Instalasi & Konfigurasi Backend (Laravel)

1. Masuk ke root folder proyek, lalu install dependency PHP dan salin file konfigurasi `.env`:
   ```powershell
   composer install
   Copy-Item .env.example .env
   ```

2. Sesuaikan konfigurasi database di file `.env` (contoh untuk MySQL):
   ```dotenv
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=flipplay_api
   DB_USERNAME=root
   DB_PASSWORD=

   FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   VITE_API_BASE_URL=http://127.0.0.1:8000/api
   ```

3. Buat database, generate key & JWT secret, jalankan migrasi + seeder, dan buat storage link:
   ```powershell
   php -r "(new PDO('mysql:host=127.0.0.1;port=3306', 'root', ''))->exec('CREATE DATABASE IF NOT EXISTS flipplay_api');"
   php artisan key:generate
   php artisan jwt:secret
   php artisan config:clear
   php artisan migrate --seed
   php artisan storage:link
   ```
   *(Gunakan `php artisan migrate:fresh --seed` hanya jika ingin mereset seluruh tabel dari awal).*

4. Jalankan server backend Laravel:
   ```powershell
   php artisan serve --host=127.0.0.1 --port=8000
   ```
   Backend akan aktif di `http://127.0.0.1:8000`.

<details>
<summary>Alternatif: Menjalankan Backend dengan SQLite Demo (tanpa MySQL)</summary>

Jika MySQL belum berjalan, jalankan perintah berikut di terminal PowerShell yang sama:
```powershell
$databasePath = Join-Path (Get-Location) 'database\flipplay-demo.sqlite'
if (-not (Test-Path -LiteralPath $databasePath)) {
  New-Item -ItemType File -Path $databasePath | Out-Null
}
$env:DB_CONNECTION = 'sqlite'
$env:DB_DATABASE = $databasePath
php artisan migrate --seed --no-interaction
php artisan serve --host=127.0.0.1 --port=8000
```
</details>

### Langkah 2 — Instalasi & Menjalankan Frontend (Vite)

1. Pastikan backend sudah berjalan di `http://127.0.0.1:8000`.
2. Buka terminal baru di root folder proyek, install dependency npm, lalu jalankan dev server frontend:
   ```powershell
   npm install
   npm run frontend:dev -- --host 127.0.0.1
   ```
3. Buka URL yang ditampilkan Vite di browser (umumnya `http://127.0.0.1:5173`).

> [!IMPORTANT]
> **Build Produksi / Laragon:**
> Untuk mem-build frontend ke folder `public/flipplay/` agar dapat diakses langsung melalui server Laravel (`/flipplay/`), jalankan:
> ```powershell
> npm run frontend:build
> ```
> Jika menggunakan Laragon dengan virtual host yang mengarah ke folder `public` Laravel (misalnya `http://flipplay.localhost`), route utama akan otomatis mengarahkan ke `/flipplay/`.

---

## 5. Daftar Endpoint REST API

Gunakan header `Authorization: Bearer <token>` untuk endpoint yang memerlukan autentikasi.

| Method | Endpoint | Akses | Keterangan |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Publik | Registrasi akun `user` baru |
| `POST` | `/api/auth/login` | Publik | Login dan mendapatkan JWT token |
| `POST` | `/api/auth/logout` | Auth | Logout dan invalidasi token |
| `GET` | `/api/me` atau `/api/auth/me` | Auth | Profil pengguna yang sedang login |
| `GET` | `/api/media` | Publik | Daftar & pencarian media (`?title=...` / `?search=...`) |
| `GET` | `/api/media/{media}` | Publik | Detail media dan daftar kolektornya |
| `GET` | `/api/me/collection` | `user` | Melihat daftar koleksi pribadi |
| `POST` | `/api/me/collection` | `user` | Menambahkan media ke koleksi pribadi |
| `DELETE` | `/api/me/collection/{media}` | `user` | Menghapus media dari koleksi pribadi |
| `GET` | `/api/creator/media` | `creator` | Daftar media milik creator aktif |
| `POST` | `/api/creator/media` | `creator` | Tambah media baru + upload cover (`file`) |
| `GET` | `/api/creator/media/{media}` | `creator` | Detail media milik creator aktif |
| `PUT/PATCH` | `/api/creator/media/{media}` | `creator` | Update data / cover media milik sendiri |
| `DELETE` | `/api/creator/media/{media}` | `creator` | Hapus media milik sendiri |
| `GET` | `/api/users` | Publik | Daftar user dan koleksinya |
| `GET` | `/api/users/{user}` | Publik | Detail user dan koleksinya |
| `POST` | `/api/users/{user}/collection` | Auth | Tambah media (`media_id`) ke koleksi sendiri |
| `DELETE` | `/api/users/{user}/collection/{media}` | Auth | Hapus media dari koleksi sendiri |

---

## 6. Pengujian (Testing & Postman)

- **Automated Test (PHPUnit):**
  ```powershell
  php artisan test
  ```
- **Postman:**
  Impor file [`flipplay_api_collection.json`](./flipplay_api_collection.json) atau [`FlipPlay_Demo_Modul_5.postman_collection.json`](./FlipPlay_Demo_Modul_5.postman_collection.json) ke Postman. Dokumentasi detail API tersedia di [`API_DOCUMENTATION.md`](./API_DOCUMENTATION.md) dan panduan demo di [`POSTMAN_DEMO_MODUL_5.md`](./POSTMAN_DEMO_MODUL_5.md).

---

## 7. Struktur Direktori Utama

```text
app/Http/Controllers/   # AuthController, MediaController, CreatorMediaController, UserController
database/               # Migrations dan Seeders (DemoAccountsSeeder, MediaSeeder)
routes/api.php          # Definisi endpoint REST API
assets/
  css/style.css         # Styling UI & tema terang/gelap
  js/
    api.js              # apiFetch, JWT, dan pemetaan error API
    auth.js             # login/register, logout, route guard, navigasi
    auth-page.js        # handler form login dan registrasi
    config.js           # URL API dan konfigurasi runtime
    cover.js            # URL cover dan gambar fallback konten
    creator.js          # CRUD dan upload multipart untuk Creator Studio
    main.js             # feed publik, koleksi user, pencarian
  covers/               # Foto cover fallback untuk konten seed
index.html              # Halaman katalog publik & koleksi user
login.html              # Halaman login
register.html           # Halaman registrasi
creator-studio.html     # Halaman Creator Studio (khusus role creator)
vite.frontend.config.js # Konfigurasi Vite frontend (output: public/flipplay)
```
