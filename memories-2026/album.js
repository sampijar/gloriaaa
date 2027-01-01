(() => {
const I = window.ISI, F = window.FOTO || [], $ = id => document.getElementById(id);
const BLN = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const WARNA = ["#f6c927","#8d7cc9","#e8613c","#83b7d9","#7a9c5b","#f0a4b9"];
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;

// tanggal "YYYY-MM-DD" dibaca apa adanya, tanpa konversi zona waktu
const tgl = f => { const [y, m, d] = f.tanggal.split("-").map(Number); return { y, m, d }; };
const pendek = f => { const t = tgl(f); return `${t.d} ${BLN[t.m-1].slice(0,3)}${t.y !== I.tahun ? " " + t.y : ""}`; };
const panjang = f => { const t = tgl(f); return `${t.d} ${BLN[t.m-1]} ${t.y}`; };
const ada = F.filter(f => f.tanggal).sort((a, b) => (a.tanggal + (a.jam||"")).localeCompare(b.tanggal + (b.jam||"")));
const tanpa = F.filter(f => !f.tanggal);
const cari = asal => F.find(f => f.asal === asal);
const bab = (I.bab || []).map(b => ({ judul: b.judul, surat: b.surat, foto: b.foto.map(([a, ket]) => ({ f: cari(a), ket })).filter(x => x.f && !x.f.tanggal) })).filter(b => b.foto.length);
const dibab = new Set(bab.flatMap(b => b.foto.map(x => x.f))), sisa = tanpa.filter(f => !dibab.has(f));

// kertas sobek: garis tepi acak, lapisan putih mengintip di belakang
function sobek(warna, sisi, ukuran) {
  const garis = geser => { const p = []; let v = 0;
    for (let i = 0; i <= 44; i++) { v = v * .7 + (rnd() - .5) * 1.5; p.push([i / 44 * 100, ukuran + v + geser + Math.sin(i / 7) * .9]); } return p; };
  const poly = g => { const map = { kiri: ([a,b]) => [b,a], kanan: ([a,b]) => [100-b,a], atas: ([a,b]) => [a,b], bawah: ([a,b]) => [a,100-b] }[sisi];
    return "polygon(" + [[0,-2], ...g, [100,-2]].map(map).map(q => q.map(n => n.toFixed(2) + "%").join(" ")).join(",") + ")"; };
  return `<div class="tear"><i style="clip-path:${poly(garis(1.5))}"></i><i style="background:${warna};clip-path:${poly(garis(0))}"></i></div>`;
}
function foto(f, i, [x, y, w, h, r], tape, ket) {
  const ar = f ? f.l / f.t : .8;
  return `<div class="ph" style="left:${x}%;top:${y}%;--w:${w};--h:${h};--r:${r}deg;--ar:${ar.toFixed(3)};--i:${i};--tape:${tape}"><figure>${
    f ? `<img data-src="foto/${esc(f.file)}" alt="Foto Sam dan Glori${f.tanggal ? ", " + panjang(f) : ""}" draggable="false">` : `<div class="kosong"></div>`
  }<figcaption>${ket !== undefined ? ket : f && f.tanggal ? pendek(f) : "&nbsp;"}</figcaption></figure></div>`;
}
// posisi: x%, y%, lebar maks, tinggi maks, miring
const SLOT = {
  1: [[50,58,78,50,-2]],
  2: [[33,42,58,28,-4],[67,77,60,28,3]],
  3: [[28,43,50,27,-4],[72,56,48,29,4],[30,80,52,26,-2]],
  4: [[27,42,44,27,-4],[73,45,44,27,3],[28,78,44,26,3],[73,81,44,26,-3]]
};
const hal = [], tambah = (html, ms = 5200, cls = "") => hal.push({ html, ms, cls });
const contoh = n => { const s = ada.length ? ada : tanpa; return Array.from({ length: Math.min(n, s.length) }, (_, i) => s[Math.floor(i * s.length / Math.min(n, s.length))]); };

// 1. sampul
const kecil = contoh(9);
tambah(`<div class="lid"><h1>Memories <span>of ${I.tahun}</span></h1>
  <div class="env"><p>untuk ${esc(I.nama)}</p><div>${Array.from({length:9},(_,i)=>`<s style="${kecil[i]?`background-image:url('foto/${encodeURIComponent(kecil[i].file)}')`:`background:${WARNA[i%6]}`}"></s>`).join("")}</div></div>
  <div class="jan">Jan<b>↳ Des</b></div><div class="band"></div><div class="emboss">Sam &amp; Glori</div><div class="hint">ketuk untuk buka</div></div>`, 0, "cover");

// 2. sapaan
const buka = cari(I.fotoPembuka) || contoh(3)[1] || contoh(1)[0];
tambah(sobek("#f6c927","atas",9) + `<div class="abs type" style="left:9cqw;top:4.6cqh">JAN - DES</div>
  <div class="abs c write" style="top:15cqh;font-size:19cqw;line-height:.85">${esc(I.sapaan)}\n${esc(I.nama)}.</div>`
  + foto(buka, 0, [50,56,58,36,-2], "#8d7cc9", "")
  + `<div class="abs c write" style="bottom:7cqh;font-size:9cqw;line-height:.95">${esc(I.pembuka)}</div>`);

if (!F.length) {
  tambah(sobek("#8d7cc9","kiri",16) + `<div class="abs month write" style="left:22cqw;top:7cqh;font-size:18cqw">Fotonya<br>menyusul</div>`
    + SLOT[3].map((s, i) => foto(null, i, s, WARNA[i], "tanggal foto")).join(""));
}
if (ada.length) {
  // 3. angka, semuanya dihitung dari foto
  const hari = new Set(ada.map(f => f.tanggal)).size;
  tambah(sobek("#e8613c","bawah",34) + `<div class="abs" style="left:9cqw;top:11cqh"><div class="month write" style="font-size:44cqw">${ada.length}</div><div style="font-size:13cqw;line-height:.9">foto dari<br>${hari} hari berbeda</div></div>
    <div class="abs type" style="left:9cqw;right:9cqw;top:50cqh">Foto pertama<br><b style="font:700 11cqw/1 Caveat">${panjang(ada[0])}</b></div>
    <div class="abs type" style="left:9cqw;right:9cqw;bottom:9cqh;">Foto terakhir<br><b style="font:700 11cqw/1 Caveat">${panjang(ada[ada.length-1])}</b></div>`);

  // 4. per bulan, maksimal 4 foto per halaman
  const grup = {}; ada.forEach(f => (grup[f.tanggal.slice(0,7)] ||= []).push(f));
  const sisi = ["kiri","bawah","kanan","atas"]; let n = 0;
  Object.keys(grup).sort().forEach(k => {
    const [y, m] = k.split("-").map(Number), a = grup[k], jml = Math.ceil(a.length / 4), cat = I.catatanBulan[m];
    for (let p = 0, s = 0; p < jml; p++) {
      const ambil = Math.ceil((a.length - s) / (jml - p)), isi = a.slice(s, s + ambil); s += ambil;
      const w = WARNA[n % 6], sd2 = sisi[n % 4]; n++;
      tambah(sobek(w, sd2, { kiri: 15, kanan: 15, atas: 26, bawah: 30 }[sd2])
        + `<div class="abs month write" style="left:${sd2 === "kiri" ? 20 : 8}cqw;top:9cqh">${BLN[m-1]}</div><div class="abs type" style="left:${sd2 === "kiri" ? 21 : 9}cqw;top:${cat ? 20.5 : 21}cqh">${cat && !p ? esc(cat) : y}</div>`
        + SLOT[isi.length].map((q, i) => foto(isi[i], i, q, WARNA[(n + 2 + i) % 6])).join(""), 4200 + isi.length * 900);
    }
  });
}
// 5a. bab bertema
if (bab.length && !ada.length) tambah(sobek("#e8613c","bawah",34) + `<div class="abs" style="left:9cqw;top:13cqh"><div class="month write" style="font-size:52cqw">${F.length}</div><div style="font-size:15cqw;line-height:.9">foto, dan<br>semuanya kita</div></div>
  <div class="abs month write" style="left:9cqw;bottom:11cqh;font-size:17cqw;line-height:.95">Kita mulai<br>ya.</div>`, 4200);
bab.forEach((b, n) => { if (b.surat) return b.foto.forEach((x, i) => tambah(
    `<div class="abs month" style="left:8cqw;top:5cqh;font-size:12cqw">${i ? "" : esc(b.judul)}</div>` + foto(x.f, 0, [50, i ? 50 : 55, 92, i ? 84 : 76, i % 2 ? 1 : -1], WARNA[(n + i) % 6], esc(x.ket)), 0, "surat"));
  const s = ["bawah","kiri","atas","kanan"][n % 4];
  tambah(sobek(WARNA[n % 6], s, { kiri: 13, kanan: 13, atas: 21, bawah: 30 }[s])
    + `<div class="abs month write" style="left:${s === "kiri" ? 18 : 8}cqw;top:9cqh;font-size:${s === "kiri" && b.judul.length > 12 ? 13.5 : b.judul.length > 16 ? 14.5 : b.judul.length > 11 || (b.judul.length > 9 && (s === "kiri" || s === "kanan")) ? 16 : 20}cqw">${esc(b.judul)}</div>`
    + SLOT[Math.min(4, b.foto.length)].map((q, i) => foto(b.foto[i].f, i, q, WARNA[(n + 2 + i) % 6], esc(b.foto[i].ket))).join(""), 4200 + b.foto.length * 900); });
// 5b. foto tanpa tanggal di metadata: ditampilkan, tapi tanggalnya tidak dikarang
for (let s = 0; s < sisa.length; s += 4) { const isi = sisa.slice(s, s + 4);
  tambah(sobek("#83b7d9","atas",26) + `<div class="abs month write" style="left:8cqw;top:9cqh;font-size:18cqw">Entah kapan</div><div class="abs type" style="left:9cqw;top:19.5cqh">tapi kita ada di sana</div>`
    + SLOT[isi.length].map((q, i) => foto(isi[i], i, q, WARNA[i])).join(""), 4200 + isi.length * 900); }

// 6. kalender setahun
const set = new Set(ada.filter(f => tgl(f).y === I.tahun).map(f => f.tanggal));
if (set.size) { let i = 0;
  tambah(sobek("#f0a4b9","atas",20) + `<div class="abs month write" style="left:8cqw;top:8cqh;font-size:17cqw">Hari-hari kita</div><div class="abs cal">${BLN.map((b, m) => {
    const awal = (new Date(I.tahun, m, 1).getDay() + 6) % 7, n = new Date(I.tahun, m + 1, 0).getDate();
    return `<div><h3>${b}</h3><div>${"<span></span>".repeat(awal)}${Array.from({length:n},(_,d)=>{ const k = `${I.tahun}-${String(m+1).padStart(2,"0")}-${String(d+1).padStart(2,"0")}`; return set.has(k) ? `<u style="--i:${i++}">${d+1}</u>` : `<span>${d+1}</span>`; }).join("")}</div></div>`; }).join("")}</div>`, 6500); }

// 7. penutup
const pilih = (I.fotoPenutup || []).map(cari).filter(Boolean), akhir = pilih.length ? pilih : contoh(3);
tambah(sobek("#7a9c5b","bawah",26) + `<div class="abs c write" style="top:11cqh;font:700 15cqw/.9 Caveat">${esc(I.penutup)}</div>`
  + (akhir.length ? akhir : [null]).map((f, i, a) => foto(f, i, a.length === 1 ? [50,54,62,38,-3] : [[31,43,48,25,-7],[69,52,48,25,6],[40,68,50,25,-3]][i], WARNA[i], "")).join("")
  + `<div class="abs c write" style="bottom:5cqh;font-size:12cqw">${esc(I.penutupKecil)}</div>`, 7000);

// 8. surat penutup dari Sam, halaman terakhir buku
const S = window.SURAT;
if (S) { const hl = S.teks.split(/\n-{3,}\n/);
  hl.forEach((h, i) => tambah(`<div class="abs kertas">${i ? "" : `<h2>${esc(S.judul)}</h2>`}${h.trim().split(/\n\s*\n/).map(p => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`).join("")}</div>`, 0, "suratku" + (i === hl.length - 1 ? " ttd" : ""))); }

// buku: tiap lembar berputar di jilid kiri. HP = satu halaman, layar lebar = dua halaman
const buku = $("buku"), geser = $("geser"), no = $("no");
const pel = hal.map((h, i) => { const e = document.createElement("section"); e.className = "page " + h.cls; e.innerHTML = h.html; e.setAttribute("aria-label", "Halaman " + (i + 1)); return e; });
let dua, lembar = [], pos = 0, maks = 0, gerak = null, seret = null;
const muat = i => pel[i] && pel[i].querySelectorAll("img[data-src]").forEach(m => { m.src = m.dataset.src; m.removeAttribute("data-src"); });
function sudut(i, a) { const l = lembar[i]; l.style.transform = `perspective(${buku.offsetHeight * 2.6}px) rotateY(${a}deg)`; l.style.setProperty("--s", Math.sin(-a * Math.PI / 180).toFixed(3)); }
function tata() {
  lembar.forEach((l, i) => { l.hidden = Math.abs(i - pos) > 2; if (l.hidden) return; l.style.zIndex = i < pos ? i + 1 : lembar.length - i; sudut(i, i < pos ? -180 : 0); });
  const per = dua ? 2 : 1, h = pos * per; for (let i = h - 3; i <= h + 5; i++) muat(i);
  buku.style.setProperty("--x", !dua ? 0 : pos === 0 ? "-50%" : pos === maks ? "50%" : 0);
  geser.max = maks; geser.value = pos; no.textContent = pos === 0 ? "Sampul" : `${Math.min(dua ? h : h + 1, hal.length)} / ${hal.length}`;
  $("prev").disabled = pos === 0; $("next").disabled = pos === maks;
}
function jilid() {
  const baru = innerWidth >= 820 && innerWidth > innerHeight; if (baru === dua) return tata();
  const h = pos * (dua ? 2 : 1); dua = baru; document.body.classList.toggle("dua", dua); buku.innerHTML = ""; lembar = [];
  for (let i = 0; i < pel.length; i += dua ? 2 : 1) { const l = document.createElement("div"); l.className = "leaf";
    const d = document.createElement("div"), b = document.createElement("div"); d.className = "muka"; b.className = "muka balik"; d.append(pel[i]); if (dua && pel[i + 1]) b.append(pel[i + 1]);
    l.append(d, b); buku.append(l); lembar.push(l); }
  maks = dua ? lembar.length : lembar.length - 1; pos = Math.min(maks, dua ? Math.ceil(h / 2) : h); tata();
}
function tuntas() { if (!gerak) return; cancelAnimationFrame(gerak.id); pos = gerak.akhir; gerak = null; tata(); }
function putar(i, dari, ke, akhir) {
  const mulai = performance.now(), lama = matchMedia("(prefers-reduced-motion:reduce)").matches ? 1 : 180 + 520 * Math.abs(ke - dari) / 180;
  lembar[i].hidden = false; lembar[i].style.zIndex = lembar.length + 5;
  gerak = { akhir }; const f = t => { const p = Math.min(1, Math.max(0, (t - mulai) / lama)), e = p < .5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;
    sudut(i, dari + (ke - dari) * e); if (p < 1) gerak.id = requestAnimationFrame(f); else tuntas(); }; gerak.id = requestAnimationFrame(f);
}
function balik(arah) { tuntas(); if (arah > 0 ? pos >= maks : pos <= 0) return; lagu(); arah > 0 ? putar(pos, 0, -180, pos + 1) : putar(pos - 1, -180, 0, pos - 1); }
const meja = $("meja");
meja.addEventListener("pointerdown", e => { if (!e.isPrimary) { if (seret && seret.arah) tata(); seret = null; return; } tuntas(); seret = { x: e.clientX, y: e.clientY, t: performance.now(), arah: 0, p: 0 }; });
addEventListener("pointermove", e => { if (!seret || !e.isPrimary) return; const dx = e.clientX - seret.x;
  if (!seret.arah) { if (Math.abs(dx) < 9) return; const a = dx < 0 ? 1 : -1; if (a > 0 ? pos >= maks : pos <= 0) return; seret.arah = a; seret.i = a > 0 ? pos : pos - 1; lembar[seret.i].style.zIndex = lembar.length + 5; }
  seret.p = Math.min(1, Math.max(0, -dx * seret.arah / (buku.offsetWidth * (dua ? 1.6 : .95)))); sudut(seret.i, seret.arah > 0 ? -180 * seret.p : -180 + 180 * seret.p); });
const lepas = batal => e => { const s = seret; seret = null; if (!s) return;
  if (s.arah) { const jadi = !batal && (s.p > .28 || (s.p > .06 && performance.now() - s.t < 320)), kini = s.arah > 0 ? -180 * s.p : -180 + 180 * s.p; if (jadi) lagu(); const target = (s.arah > 0) === jadi ? -180 : 0; putar(s.i, kini, target, jadi ? pos + s.arah : pos); }
  else if (!batal && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 9) balik(e.clientX < innerWidth * (dua ? .5 : .35) ? -1 : 1); };
addEventListener("pointerup", lepas(false)); addEventListener("pointercancel", lepas(true));
addEventListener("keydown", e => { if (e.target === geser) return; if (e.key === "ArrowRight") balik(1); if (e.key === "ArrowLeft") balik(-1); });
$("prev").onclick = () => balik(-1); $("next").onclick = () => balik(1);
geser.oninput = () => { tuntas(); pos = +geser.value; tata(); };
let au, sudah; function lagu() { if (au && !sudah) { sudah = true; au.play().catch(() => {}); } }
if (I.lagu) { au = new Audio(I.lagu); au.loop = true; $("snd").hidden = false; $("snd").onclick = () => { sudah = true; au.paused ? au.play().catch(() => {}) : au.pause(); };
  au.onplay = au.onpause = () => { $("snd").style.opacity = au.paused ? .45 : 1; $("snd").setAttribute("aria-label", au.paused ? "Nyalakan lagu" : "Matikan lagu"); }; }
addEventListener("resize", () => { tuntas(); seret = null; jilid(); }); jilid();
})();
