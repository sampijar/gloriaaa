#!/usr/bin/env python3
"""Baca tanggal dari metadata foto, kecilkan, lalu tulis foto/ dan foto.js.

    pip install pillow pillow-heif
    python3 proses_foto.py /folder/foto-asli

Urutan sumber tanggal: EXIF (waktu foto diambil), lalu nama file
(IMG_20260314_..., IMG-20260314-WA0001). Kalau dua-duanya tidak ada, tanggal
dikosongkan, bukan ditebak. Hasil tidak membawa metadata, jadi lokasi GPS
di foto asli tidak ikut ter-upload. Foto asli jangan di-commit.
"""
import json, re, sys
from datetime import datetime
from pathlib import Path
from PIL import Image, ImageCms, ImageOps
import io
try:
    import pillow_heif; pillow_heif.register_heif_opener()
except ImportError:
    pass

SINI = Path(__file__).resolve().parent
JENIS = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".heif"}

def sah(teks, pola):
    try:
        d = datetime.strptime(teks, pola)
    except ValueError:
        return None
    return d if 2000 <= d.year <= datetime.now().year + 1 else None

def tanggal(im, nama):
    ex = im.getexif()
    sub = ex.get_ifd(0x8769)
    # 306 (DateTime) sengaja tidak dipakai: itu waktu diedit, bukan waktu diambil
    for v in (sub.get(36867), sub.get(36868)):
        d = v and sah(str(v).strip("\0 ")[:19], "%Y:%m:%d %H:%M:%S")
        if d:
            return d.strftime("%Y-%m-%d"), d.strftime("%H:%M:%S"), "exif"
    m = re.search(r"(?<!\d)(20\d\d)[-_.]?(\d\d)[-_.]?(\d\d)(?!\d)", nama)
    d = m and sah("".join(m.groups()), "%Y%m%d")
    return (d.strftime("%Y-%m-%d"), "", "nama file") if d else ("", "", "tidak ada")

def srgb(im):
    icc = im.info.get("icc_profile")
    if icc:
        try:
            return ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile("sRGB"), outputMode="RGB")
        except ImageCms.PyCMSError:
            pass
    return im.convert("RGB")

def main(asal):
    keluar = SINI / "foto"; keluar.mkdir(exist_ok=True)
    data = []
    for p in sorted(Path(asal).rglob("*")):
        if p.suffix.lower() not in JENIS or p.name.startswith("."):
            continue
        with Image.open(p) as im:
            tg, jam, sumber = tanggal(im, p.name)
            im = srgb(ImageOps.exif_transpose(im))
        im.thumbnail((1400, 1400))
        data.append((tg, jam, im, p.name, sumber))
    if not data:
        sys.exit("Tidak ada foto di folder itu.")
    for f in keluar.glob("*.jpg"):
        f.unlink()
    data.sort(key=lambda r: (r[0] or "9999", r[1], r[3]))
    hasil = []
    for i, (tg, jam, im, nama, sumber) in enumerate(data, 1):
        f = f"{i:03d}.jpg"
        bersih = Image.new("RGB", im.size); bersih.paste(im)
        bersih.save(keluar / f, quality=84, progressive=True)
        hasil.append({"file": f, "asal": Path(nama).stem, "tanggal": tg, "jam": jam, "l": im.width, "t": im.height})
        print(f"{f}  {tg or '----------'}  ({sumber})  {nama}")
    (SINI / "foto.js").write_text("// Dibuat otomatis oleh proses_foto.py. Jangan diedit manual.\nwindow.FOTO = " + json.dumps(hasil, indent=1) + ";\n")

if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
