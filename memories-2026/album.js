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
const bab = (I.bab || []).map(b => ({ judul: b.judul, foto: b.foto.map(([a, ket]) => ({ f: cari(a), ket })).filter(x => x.f && !x.f.tanggal) })).filter(b => b.foto.length);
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
    f ? `<img src="foto/${esc(f.file)}" alt="Foto Sam dan Glori${f.tanggal ? ", " + panjang(f) : ""}" draggable="false">` : `<div class="kosong"></div>`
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
bab.forEach((b, n) => { const s = ["bawah","kiri","atas","kanan"][n % 4];
  tambah(sobek(WARNA[n % 6], s, { kiri: 13, kanan: 13, atas: 21, bawah: 30 }[s])
    + `<div class="abs month write" style="left:${s === "kiri" ? 18 : 8}cqw;top:9cqh;font-size:${b.judul.length > 16 ? 14.5 : b.judul.length > 11 || (b.judul.length > 9 && (s === "kiri" || s === "kanan")) ? 16 : 20}cqw">${esc(b.judul)}</div>`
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

// pemutar
$("pages").innerHTML = hal.map(h => `<section class="page ${h.cls}">${h.html}</section>`).join("");
$("bar").innerHTML = hal.slice(1).map(() => "<i><b></b></i>").join("");
const el = [...document.querySelectorAll(".page")], seg = [...document.querySelectorAll("#bar b")];
let k = 0, t = 0, jeda = false, tahan = false, last = 0;
function ke(n, mundur) {
  if (n < 0 || n >= hal.length) return;
  const lama = k; k = n; t = 0;
  el.forEach((e, i) => e.className = "page " + hal[i].cls + (i === k ? " on" + (mundur || lama === 0 || i === 0 ? " back" : "") : ""));
  el.forEach((e, i) => e.style.zIndex = i === k ? 2 : 1);
  if (lama !== k) { el[lama].classList.add("under");
    if (lama === 0 && !mundur) { el[0].classList.add("open"); el[0].style.zIndex = 3; el[0].style.background = "none"; setTimeout(() => k !== 0 && el[0].classList.remove("under"), 900); } }
  if (k === 0) el[0].style.background = "";
  $("stage").classList.toggle("at0", k === 0);
  seg.forEach((b, i) => b.style.width = i < k - 1 ? "100%" : "0");
}
function maju() { if (k === 0) lagu(true); k === hal.length - 1 ? ke(0, true) : ke(k + 1); }
function putar(now) {
  const dt = Math.min(now - last, 100); last = now;
  if (k > 0 && !jeda && !tahan) { t += dt; seg[k-1].style.width = Math.min(100, t / hal[k].ms * 100) + "%"; if (t >= hal[k].ms && k < hal.length - 1) ke(k + 1); }
  requestAnimationFrame(putar);
}
// tahan = jeda sebentar, ketuk = pindah
[["prev", () => ke(k - 1, true)], ["next", maju]].forEach(([id, fn]) => { let mulai = 0;
  $(id).addEventListener("pointerdown", () => { mulai = performance.now(); tahan = true; });
  $(id).addEventListener("click", e => { if (e.detail && performance.now() - mulai > 350) return; fn(); });
  $(id).addEventListener("contextmenu", e => e.preventDefault()); });
["pointerup","pointercancel"].forEach(e => addEventListener(e, () => tahan = false));
addEventListener("keydown", e => { if (e.key === "ArrowRight") maju(); if (e.key === "ArrowLeft") ke(k - 1, true); });
$("pause").onclick = () => { jeda = !jeda; $("pause").textContent = jeda ? "▶" : "II"; $("pause").setAttribute("aria-label", jeda ? "Lanjut" : "Jeda"); };
let au; function lagu(on) { if (!au) return; on ? au.play().catch(() => {}) : au.pause(); }
if (I.lagu) { au = new Audio(I.lagu); au.loop = true; $("snd").hidden = false;
  $("snd").onclick = () => lagu(au.paused);
  au.onplay = au.onpause = () => { $("snd").style.opacity = au.paused ? .45 : 1; $("snd").setAttribute("aria-label", au.paused ? "Nyalakan lagu" : "Matikan lagu"); }; }
ke(0, true); requestAnimationFrame(n => { last = n; putar(n); });
})();
