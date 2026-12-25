# FlipPlay REST API — Dokumentasi Endpoint

Base URL lokal: `http://127.0.0.1:8000/api`. Respons resource Laravel membungkus objek/daftar dalam `data`; respons autentikasi berisi `access_token`, `token_type`, `expires_in`, dan `user`.

## Autentikasi

Untuk endpoint terlindungi, kirim `Authorization: Bearer <access_token>` dan `Accept: application/json`. Error validasi menggunakan HTTP 422 dan bentuk `{ "message": "...", "errors": { "field": ["..."] } }`. Role yang tidak berhak mendapat HTTP 403. ID media bukan milik creator yang meminta disembunyikan sebagai HTTP 404.

| Method | Endpoint | Auth? | Role | Deskripsi |
| --- | --- | --- | --- | --- |
| POST | `/auth/register` | Tidak | Publik | Daftar akun user; role ditetapkan server dan tidak dapat dipilih dari request. |
| POST | `/auth/login` | Tidak | Publik | Login menggunakan email dan password. |
| GET | `/me` | Ya | Semua | Profil akun aktif. Alias: `GET /auth/me`. |
| GET | `/auth/me` | Ya | Semua | Profil akun aktif. |
| GET | `/me/collection` | Ya | User | Lihat koleksi akun aktif sendiri. |
| POST | `/me/collection` | Ya | User | Tambahkan media ke koleksi akun aktif dengan JSON `{ "media_id": 1 }`. |
| DELETE | `/me/collection/{media}` | Ya | User | Hapus media dari favorit akun aktif sendiri. |
| POST | `/auth/logout` | Ya | Semua | Invalidasi JWT aktif. |

### Register — `POST /auth/register`

JSON:

```json
{ "name": "Demo User", "email": "user@example.com", "password": "password123" }
```

`name`, `email`, dan `password` wajib; password minimal 8 karakter. Role selalu ditetapkan menjadi `user`; field `role` apa pun yang dikirim klien diabaikan. Sukses `201` mengembalikan token API, tetapi frontend tidak menyimpannya dan meminta user login secara terpisah:

```json
{
  "access_token": "<jwt>",
  "token_type": "bearer",
  "expires_in": 3600,
  "user": { "id": 1, "name": "Demo User", "email": "user@example.com", "role": "user" }
}
```

### Login — `POST /auth/login`

Request: `{ "email": "creator@example.com", "password": "password123" }`. Sukses `200` menghasilkan bentuk token dan user seperti Register. Kredensial tidak cocok menghasilkan `401`.

### Profil dan logout

`GET /me` menghasilkan profil akun aktif. `GET /me/collection` menghasilkan daftar media yang disimpan oleh user aktif; `POST /me/collection` menambahkan satu media dan mengembalikan resource media yang ditambahkan (`201`). `DELETE /me/collection/{media}` menghapus media dari favorit user aktif (`200`); media yang tidak tersimpan menghasilkan `404`. Media duplikat menghasilkan `409`; endpoint koleksi ini hanya tersedia untuk role `user`. `POST /auth/logout` mengembalikan `{ "message": "Logout berhasil." }`.

## Media publik

| Method | Endpoint | Auth? | Role | Deskripsi |
| --- | --- | --- | --- | --- |
| GET | `/media` | Tidak | Publik | Daftar konten publik; menerima parameter pencarian `title` atau `search`. |
| GET | `/media/{media}` | Tidak | Publik | Detail media dan kolektor terkait. |

Respons daftar: `{ "data": [{ "id": 1, "title": "...", "type": "...", "genre": "...", "release_year": 2024, "description": "...", "file_path": "media/cover.jpg", "file_url": "http://127.0.0.1:8000/storage/media/cover.jpg" }] }`. `file_url` dapat bernilai `null` bila cover tidak ada.

## Creator media

| Method | Endpoint | Auth? | Role | Deskripsi |
| --- | --- | --- | --- | --- |
| GET | `/creator/media` | Ya | Creator | Daftar media milik creator aktif. |
| POST | `/creator/media` | Ya | Creator | Membuat media; request multipart/form-data untuk upload cover. |
| GET | `/creator/media/{media}` | Ya | Creator pemilik | Detail media milik sendiri. |
| PUT/PATCH | `/creator/media/{media}` | Ya | Creator pemilik | Memperbarui atribut media/cover. |
| DELETE | `/creator/media/{media}` | Ya | Creator pemilik | Menghapus media dan cover. |

Fields create: `title` (string, unik, max 255), `type` (string), `genre` (string), `release_year` (integer), `description` (opsional string), dan `file` (opsional file JPG/JPEG/PNG/WEBP, maksimum 2 MB). Create mengembalikan HTTP 201 dan media di dalam `data`.

Untuk update dengan file, kirim `POST /creator/media/{media}` sebagai `multipart/form-data` dengan `_method=PATCH`. Field yang dikirim harus valid; file dapat dihilangkan jika cover tidak diganti. Update sukses `200`, delete sukses `200` dengan `{ "message": "Media berhasil dihapus." }`.

Contoh cURL create:

```bash
curl -X POST http://127.0.0.1:8000/api/creator/media \
  -H "Authorization: Bearer <jwt>" \
  -H "Accept: application/json" \
  -F "title=Contoh Media" -F "type=Anime" -F "genre=Adventure" \
  -F "release_year=2025" -F "description=Deskripsi media" \
  -F "file=@cover.jpg"
```

## User dan koleksi

| Method | Endpoint | Auth? | Role | Deskripsi |
| --- | --- | --- | --- | --- |
| GET | `/users` | Tidak | Publik | Daftar user dan koleksi. |
| GET | `/users/{user}` | Tidak | Publik | Detail user dan koleksi. |
| PUT | `/users/{user}` | Ya | Pemilik akun | Update profil sendiri. |
| POST | `/users/{user}/collection` | Ya | Pemilik akun | Tambahkan media dengan JSON `{ "media_id": 1 }`. |
| DELETE | `/users/{user}/collection/{media}` | Ya | Pemilik akun | Hapus media dari koleksi sendiri. |

Frontend user memakai endpoint `/me/collection` agar ID akun tidak perlu disimpan atau dikirim dari browser. User dapat menambah, melihat, dan menghapus favoritnya sendiri; user tidak dapat mengubah atau menghapus media katalog.

## Catatan keamanan

Registrasi publik hanya membuat akun user. Akun creator dibuat melalui seeder atau proses administrasi, bukan dari form publik. Gunakan HTTPS untuk deployment dan batasi CORS ke origin frontend.
