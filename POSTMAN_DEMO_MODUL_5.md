# Panduan Postman Demo Modul 5 - FlipPlay

## Persiapan

Jalankan server dari root project:

```powershell
php artisan serve
```

Di Postman, buat Environment dengan variabel berikut:

| Variable | Initial value |
| --- | --- |
| `baseUrl` | `http://127.0.0.1:8000` |
| `tokenUser` | kosong |
| `tokenCreator` | kosong |
| `userId` | kosong |
| `creatorId` | kosong |
| `mediaId` | kosong |

Untuk request JSON, gunakan header `Accept: application/json` dan `Content-Type: application/json`. Request `form-data` cukup memakai `Accept: application/json`; biarkan Postman mengatur `Content-Type` beserta boundary-nya. Ganti email dan judul pada setiap pengulangan karena email serta judul media harus unik.

## Ringkasan route

| Method | URL | Akses |
| --- | --- | --- |
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/logout` | Bearer token |
| GET | `/api/auth/me` | Bearer token |
| GET | `/api/me` | Bearer token |
| GET | `/api/media` | Public |
| GET | `/api/media/{media}` | Public |
| GET | `/api/users` | Public |
| GET | `/api/users/{user}` | Public |
| PUT | `/api/users/{user}` | Bearer token, hanya akun sendiri |
| POST | `/api/users/{user}/collection` | Bearer token, hanya akun sendiri |
| DELETE | `/api/users/{user}/collection/{media}` | Bearer token, hanya akun sendiri |
| GET | `/api/creator/media` | Bearer token, role `creator` |
| POST | `/api/creator/media` | Bearer token, role `creator` |
| GET | `/api/creator/media/{media}` | Bearer token, role `creator`, pemilik media |
| PUT/PATCH | `/api/creator/media/{media}` | Bearer token, role `creator`, pemilik media |
| DELETE | `/api/creator/media/{media}` | Bearer token, role `creator`, pemilik media |

## 1. Register akun user

Registrasi publik hanya membuat akun `user`. Akun creator untuk demonstrasi disediakan oleh seeder; gunakan `creator@mail.com` / `password123` atau `admin@flipplay.com` / `password123`.

- **Method:** `POST`
- **URL:** `{{baseUrl}}/api/auth/register`
- **Headers:** `Accept: application/json`, `Content-Type: application/json`
- **Body > raw > JSON:**

```json
{
  "name": "Demo User",
  "email": "demo.user@example.test",
  "password": "password123"
}
```

Harapan: `201 Created`, `user.role` bernilai `user`. API mengembalikan token, tetapi frontend tidak menyimpannya dan mengarahkan pengguna ke login agar memasukkan kredensial secara manual. Simpan `user.id` ke variable `userId` bila akan mencoba endpoint koleksi/profil.

Validasi register: `name` wajib, maksimal 255 karakter; `email` wajib, format email dan harus unik; `password` wajib, minimal 8 karakter. Role selalu ditetapkan server sebagai `user`; field `role` dari request diabaikan. Kesalahan validasi mengembalikan `422 Unprocessable Entity`.

## 2. Login dan simpan token

Login masing-masing akun. Setelah berhasil, salin `access_token` dari response, atau pasang script di tab **Tests** agar token tersimpan otomatis.

### Login user

- **Method:** `POST`
- **URL:** `{{baseUrl}}/api/auth/login`
- **Headers:** `Accept: application/json`, `Content-Type: application/json`
- **Body > raw > JSON:**

```json
{
  "email": "demo.user@example.test",
  "password": "password123"
}
```

Script **Tests**:

```javascript
pm.environment.set("tokenUser", pm.response.json().access_token);
pm.environment.set("userId", pm.response.json().user.id);
```

Harapan: `200 OK`, `token_type` bernilai `bearer`. Kredensial salah menghasilkan `401 Unauthorized`.

### Login creator

- **Method:** `POST`
- **URL:** `{{baseUrl}}/api/auth/login`
- **Headers:** `Accept: application/json`, `Content-Type: application/json`
- **Body > raw > JSON:**

```json
{
  "email": "admin@flipplay.com",
  "password": "password123"
}
```

Script **Tests**:

```javascript
pm.environment.set("tokenCreator", pm.response.json().access_token);
pm.environment.set("creatorId", pm.response.json().user.id);
```

## 3. Profil aktif dan logout

Pilih **Authorization > Bearer Token** dan masukkan token yang diuji. Header `Accept: application/json` membantu Laravel mengirim error API berbentuk JSON.

### Profil aktif

- **Method:** `GET`
- **URL:** `{{baseUrl}}/api/me` (alias yang juga tersedia: `{{baseUrl}}/api/auth/me`)
- **Headers:** `Accept: application/json`; Authorization: Bearer `{{tokenUser}}` atau `{{tokenCreator}}`.
- **Body:** kosong.
- **Dengan token:** `200 OK`, data profil ada di `data`.
- **Tanpa token:** `401 Unauthorized`.

Coba request yang sama dua kali, pertama dengan `{{tokenUser}}`, lalu `{{tokenCreator}}`; role pada profil harus sesuai akun.

### Logout

- **Method:** `POST`
- **URL:** `{{baseUrl}}/api/auth/logout`
- **Headers:** `Accept: application/json`; Authorization: Bearer token yang sedang diuji.
- **Body:** kosong.
- **Dengan token aktif:** `200 OK`, pesan `Logout berhasil.`
- **Tanpa token:** `401 Unauthorized`.

Setelah logout, kirim `GET /api/me` dengan token yang sama; token tersebut harus ditolak (`401`). Login kembali untuk memperoleh token baru.

## 4. Public route tanpa token

Set **Authorization > No Auth** untuk memastikan endpoint ini benar-benar dapat diakses tanpa Bearer token:

| Method | URL | Headers | Body | Hasil yang diharapkan |
| --- | --- | --- | --- | --- |
| GET | `{{baseUrl}}/api/media` | `Accept: application/json`; No Auth | kosong | `200 OK`, daftar media |
| GET | `{{baseUrl}}/api/media?title=Inception` | `Accept: application/json`; No Auth | kosong | `200 OK`, pencarian berdasarkan judul |
| GET | `{{baseUrl}}/api/media?search=Inception` | `Accept: application/json`; No Auth | kosong | `200 OK`, alias pencarian |
| GET | `{{baseUrl}}/api/media/1` | `Accept: application/json`; No Auth | kosong | `200 OK` jika ID 1 tersedia |
| GET | `{{baseUrl}}/api/users` | `Accept: application/json`; No Auth | kosong | `200 OK`, daftar user |
| GET | `{{baseUrl}}/api/users/{{userId}}` | `Accept: application/json`; No Auth | kosong | `200 OK` jika user tersedia |

Ganti ID contoh dengan ID yang benar-benar ada di database. Request dengan ID yang tidak ditemukan mengembalikan `404`.

## 5. Creator Studio: user biasa harus mendapat 403

Pasang `{{tokenUser}}` di **Authorization > Bearer Token**. Pastikan resource ID yang digunakan valid jika menguji route dengan `{media}`.

| Method | URL | Headers | Body | Hasil yang diharapkan |
| --- | --- | --- | --- | --- |
| GET | `{{baseUrl}}/api/creator/media` | `Accept: application/json`; Bearer `{{tokenUser}}` | kosong | `403 Forbidden` |
| POST | `{{baseUrl}}/api/creator/media` | `Accept: application/json`, `Content-Type: application/json`; Bearer `{{tokenUser}}` | JSON create media yang valid (lihat contoh create di bawah) | `403 Forbidden` |
| GET | `{{baseUrl}}/api/creator/media/{{mediaId}}` | `Accept: application/json`; Bearer `{{tokenUser}}` | kosong | `403 Forbidden` |
| PATCH | `{{baseUrl}}/api/creator/media/{{mediaId}}` | `Accept: application/json`, `Content-Type: application/json`; Bearer `{{tokenUser}}` | `{"description":"Uji akses user"}` | `403 Forbidden` |
| DELETE | `{{baseUrl}}/api/creator/media/{{mediaId}}` | `Accept: application/json`; Bearer `{{tokenUser}}` | kosong | `403 Forbidden` |

Tanpa token, route Creator Studio harus mengembalikan `401 Unauthorized`. Dengan role yang salah, response JSON umumnya berisi `{"message":"Forbidden."}`.

## 6. Creator Studio: CRUD dengan token creator

Ganti Authorization menjadi **Bearer Token** `{{tokenCreator}}`.

### Create media tanpa file

- **Method:** `POST`
- **URL:** `{{baseUrl}}/api/creator/media`
- **Headers:** `Accept: application/json`, `Content-Type: application/json`
- **Body > raw > JSON:**

```json
{
  "title": "Demo Creator Media 01",
  "type": "Movie",
  "genre": "Adventure",
  "release_year": 2026,
  "description": "Konten untuk pengujian Creator Studio."
}
```

Harapan: `201 Created`. Simpan `data.id` dari response sebagai `mediaId`; gunakan ID tersebut untuk request selanjutnya.

### Read daftar dan detail

- **Method:** `GET`
- **URL daftar:** `{{baseUrl}}/api/creator/media`
- **URL detail:** `{{baseUrl}}/api/creator/media/{{mediaId}}`
- **Headers:** `Accept: application/json`
- **Body:** kosong
- **Harapan:** `200 OK`; daftar hanya berisi media milik creator yang sedang login.

### Update sebagian dengan PATCH

- **Method:** `PATCH`
- **URL:** `{{baseUrl}}/api/creator/media/{{mediaId}}`
- **Headers:** `Accept: application/json`, `Content-Type: application/json`
- **Body > raw > JSON:**

```json
{
  "description": "Deskripsi diperbarui melalui PATCH."
}
```

PATCH menerima field parsial. Untuk `PUT`, kirim seluruh field wajib: `title`, `type`, `genre`, dan `release_year`; `description` boleh kosong/diabaikan.

### Delete media

- **Method:** `DELETE`
- **URL:** `{{baseUrl}}/api/creator/media/{{mediaId}}`
- **Headers:** `Accept: application/json`
- **Body:** kosong
- **Harapan:** `200 OK` dengan pesan media berhasil dihapus. Lakukan setelah pengujian update dan upload selesai.

Creator yang mencoba mengakses media milik creator lain mendapat `404`, meskipun keduanya ber-role `creator`.

## 7. Upload file dan verifikasi URL publik

Validasi upload: field harus bernama `file`, tipe yang diterima `jpg`, `jpeg`, `png`, atau `webp`, ukuran maksimal **2048 KB (2 MB)**. File bersifat opsional untuk create/update.

### Create media dengan file

- **Method:** `POST`
- **URL:** `{{baseUrl}}/api/creator/media`
- **Headers:** `Accept: application/json`. Jangan set `Content-Type` sendiri.
- **Body > form-data:**

| Key | Type | Value |
| --- | --- | --- |
| `title` | Text | `Demo Creator Media Upload 01` |
| `type` | Text | `Movie` |
| `genre` | Text | `Drama` |
| `release_year` | Text | `2026` |
| `description` | Text | `Konten dengan gambar cover.` |
| `file` | File | Pilih gambar JPG/PNG/WEBP berukuran maksimal 2 MB |

Harapan: `201 Created`. Response media memuat `file_path` (contoh `media/<nama-file>.jpg`) dan `file_url`. Simpan `data.id` sebagai `mediaId`.

### Update media dan ganti file

Untuk mengirim file bersama PATCH melalui form-data, gunakan method override:

- **Method:** `POST`
- **URL:** `{{baseUrl}}/api/creator/media/{{mediaId}}`
- **Headers:** `Accept: application/json`. Jangan set `Content-Type` sendiri.
- **Body > form-data:**

| Key | Type | Value |
| --- | --- | --- |
| `_method` | Text | `PATCH` |
| `title` | Text | `Demo Creator Media Upload 01 Updated` |
| `file` | File | Pilih gambar JPG/JPEG/PNG/WEBP baru, maksimal 2 MB |

Field lainnya boleh tidak dikirim karena ini PATCH. Harapan: `200 OK`, response memberi `file_path` baru dan `file_url` yang sesuai.

### Buka file di browser

Salin nilai `data.file_url` dari response Postman lalu buka langsung di browser. URL akan mengarah ke file pada disk `public` melalui `/storage/...`; symlink `public/storage` harus menunjuk ke `storage/app/public`.

Jika upload menghasilkan `422`, periksa ejaan key `file`, ekstensi/jenis file, dan batas ukuran. Jika response berhasil tetapi URL tidak dapat dibuka, pastikan server Laravel aktif, `php artisan storage:link` sudah dijalankan, dan file yang tercantum pada `file_path` memang ada.

### Contoh error upload/validasi

- File berformat selain JPG/JPEG/PNG/WEBP: `422`, error pada `file`.
- File lebih dari 2 MB: `422`, error pada `file`.
- Judul media duplikat atau field wajib kosong: `422`, error pada field terkait.
- Media ID tidak ditemukan atau bukan milik creator aktif: `404`.

## 8. Endpoint profil dan koleksi tambahan

Semua request berikut memerlukan Bearer token dan hanya boleh mengubah koleksi/profil akun yang tokennya digunakan:

### Update profil sendiri

- **Method:** `PUT`
- **URL:** `{{baseUrl}}/api/users/{{userId}}`
- **Headers:** `Accept: application/json`, `Content-Type: application/json`
- **Body > raw > JSON:**

```json
{
  "name": "Demo User Updated",
  "email": "demo.user.updated@example.test"
}
```

### Tambah media ke koleksi

- **Method:** `POST`
- **URL:** `{{baseUrl}}/api/users/{{userId}}/collection`
- **Headers:** `Accept: application/json`, `Content-Type: application/json`
- **Body > raw > JSON:**

```json
{
  "media_id": 1
}
```

Ganti `1` dengan ID media yang ada. Media duplikat menghasilkan `409`; ID media tidak valid menghasilkan `422`.

### Hapus media dari koleksi

- **Method:** `DELETE`
- **URL:** `{{baseUrl}}/api/users/{{userId}}/collection/{{mediaId}}`
- **Headers:** `Accept: application/json`
- **Body:** kosong

Ganti `userId` dengan ID user yang sedang memakai token. Akses ke akun lain akan ditolak.

> **Catatan akses:** registrasi publik hanya membuat akun `user`. Akun `creator` dibuat melalui seeder atau proses administrasi.
