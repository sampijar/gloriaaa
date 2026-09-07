# Untuk Gloria Ake Christianti 🌌

Website kecil dengan animasi "dunia" dari partikel (planet muncul dari
lautan cahaya), dan foto-foto yang muncul melayang di atasnya.

## Cara upload ke GitHub & online-kan (GitHub Pages)

1. Buat repo baru di GitHub (contoh nama: `untuk-gloria`).
2. Upload semua isi folder ini ke repo tersebut. Cara paling gampang:
   - Buka repo → tombol **Add file → Upload files**
   - Seret semua file & folder (`index.html`, `assets/`, `photos/`) ke situ
   - Klik **Commit changes**
3. Masuk ke **Settings → Pages** di repo tersebut.
4. Di bagian **Branch**, pilih `main` dan folder `/ (root)`, lalu **Save**.
5. Tunggu 1–2 menit, GitHub akan kasih link seperti:
   `https://namakamu.github.io/untuk-gloria/`

Itu link yang bisa dikirim ke Gloria.

## Cara nambah foto (bertahap, kapan saja)

Taruh file foto ke folder `photos/`, dengan nama **angka urut**:

```
photos/1.jpg
photos/2.jpg
photos/3.png
```

- Boleh format `.jpg`, `.jpeg`, `.png`, atau `.webp`
- Nggak perlu edit kode sama sekali
- Boleh upload satu-satu, kapan saja — tinggal commit lagi ke GitHub
- Foto akan otomatis muncul melayang di halaman awal (maksimal 8 foto
  pertama) dan semuanya akan muncul di galeri "Kenangan Kita" di bawahnya

## Cara ganti teks

- **Judul & subjudul di layar pertama** — ada di `index.html`, cari bagian
  `<h1 class="hero-title">` dan `<p class="hero-subtitle">`
- **Pesan penutup** — cari `<p class="note-text">` di `index.html`
- **Tanda tangan** — cari `<p class="note-sign">— Samuel</p>`

## Struktur file

```
index.html            halaman utama
assets/css/style.css  semua styling & warna
assets/js/world.js    animasi partikel 3D (planet + langit)
assets/js/photos.js   pendeteksi foto otomatis dari folder /photos
assets/js/main.js     penempatan foto & galeri di halaman
photos/                taruh foto-foto di sini
```
