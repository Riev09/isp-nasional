// Artikel bergambar: formulir penulis, tampilan baca, dan kartu di halaman publik.
const maxShots = 6;
// Gambar di isi tulisan ditandai [gambar 1] sampai [gambar 6] pada baris tersendiri.
const shotMark = /^\[gambar ([1-6])\]$/i;
let shots = {};
const imageURL = (x, small) => x.src || `/api/image/${x.id}.jpg${small ? "?kecil=1" : ""}`;
const coverOf = (a) => a.images?.find((x) => x.slot === 0);
const figureHTML = (x, cls = "") =>
  `<figure class="${cls}"><img src="${esc(imageURL(x))}" alt="${esc(x.caption)}"><figcaption>${esc(x.caption)}</figcaption></figure>`;
function articleBody(a) {
  const images = new Map((a.images || []).map((x) => [x.slot, x])),
    cover = images.get(0),
    out = [];
  images.delete(0);
  let text = [];
  const flush = () => {
    const t = text.join("\n").trim();
    if (t) out.push(...t.split(/\n\s*\n/).map((p) => `<p>${esc(p.trim())}</p>`));
    text = [];
  };
  (a.detail || "").split(/\r?\n/).forEach((line) => {
    const n = +(line.trim().match(shotMark)?.[1] || 0);
    if (!n) return text.push(line);
    flush();
    if (images.has(n)) out.push(figureHTML(images.get(n)));
    images.delete(n);
  });
  flush();
  // Gambar yang penandanya terhapus tetap ditampilkan di akhir.
  images.forEach((x) => out.push(figureHTML(x)));
  return (cover ? figureHTML(cover, "cover") : "") + `<div class="news-text">${out.join("")}</div>`;
}
const articleTeaser = (a) => {
  const t = (a.detail || "")
    .split(/\r?\n/)
    .filter((l) => !shotMark.test(l.trim()))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return esc(t.slice(0, 125)) + (t.length > 125 ? "…" : "");
};
const byline = (a) => (a.writer ? "Oleh " + esc(a.writer) : "");
const articleDate = (a) => (a.stamp ? stamp(a.stamp).split(",")[0] : "");

/* Halaman publik */
function articleCard(a) {
  const cover = coverOf(a);
  return `<article class="public-article">${cover ? `<img class="pic" src="${esc(imageURL(cover, true))}" alt="" loading="lazy" onclick="openArticle(${a.id})">` : ""}<div class="article-meta">${cover ? "" : ic(4, 18)} ISP ${esc(regionName(a.region))}${a.stamp ? " · " + articleDate(a) : ""}${contoh()}</div><h3>${esc(a.t)}</h3>${a.writer ? `<small class="byline">${byline(a)}</small>` : ""}<p>${articleTeaser(a)}</p>${pb("Baca artikel " + ic(16, 16), `openArticle(${a.id})`, "text-action")}</article>`;
}
function openArticle(id) {
  setHash("artikel/" + id);
  showArticle(id);
}
function showArticle(id) {
  renderPublic(2);
  const a = site.articles.find((x) => x.id === id);
  if (!a) return;
  document.title = a.t + " · Investor Saham Pemula";
  const more = site.articles.filter((x) => x !== a).slice(0, 3);
  $("landing").innerHTML =
    `<section class="public-inner news-page"><article class="news">${pb("← Semua artikel", "publicPage(2)", "text-action")}<h1>${esc(a.t)}</h1><p class="news-meta">${a.writer ? `<b>${byline(a)}</b> · ` : ""}ISP ${esc(regionName(a.region))}${a.stamp ? " · " + articleDate(a) : ""}${contoh()}</p>${articleBody(a)}<footer class="p-risks">${riskLine()}</footer></article></section>` +
    (more.length ? `<section class="public-inner articles-section"><div class="section-heading"><h2>Artikel lainnya</h2></div><div class="article-grid">${more.map(articleCard).join("")}</div></section>` : "");
}

/* Formulir penulis */
function articleForm() {
  shots = {};
  wideModal(
    "Tulis artikel · " + esc(regionName(bIndex)),
    form(
      `<p class="hold">Versi simulasi. Artikel dan gambarnya hanya tersimpan di tab ini dan hilang saat halaman dimuat ulang.</p>` +
        field("", "k", 4, "hidden") +
        field("Judul artikel", "t", "", "text", 'required maxlength="100"') +
        // Nama terakhir yang dipakai akun ini diisikan lagi.
        field("Nama penulis", "writer", localRows.find((o) => o.k === 4 && o.author === ims.user && o.writer)?.writer, "text", 'required maxlength="80" placeholder="Nama yang tampil di artikel"') +
        `<div class="shot-field"><b>Foto utama</b><small>Tampil besar di atas artikel dan di daftar artikel. Boleh dikosongkan.</small><div id="coverShot"></div></div>` +
        area("Isi artikel", "detail", "", 'required maxlength="8000" rows="12"') +
        `<small>Beri satu baris kosong di antara paragraf. Untuk gambar di tengah tulisan, letakkan kursor di tempatnya, lalu tekan Sisipkan gambar.</small>
        <div class="row wrap">${shotPicker("Sisipkan gambar", "bodyShot")}${action("Lihat hasil", "previewArticle()")}</div>
        <div id="bodyShots"></div><small>Pakai foto sendiri atau yang sudah ada izinnya, dan tulis sumbernya di keterangan.</small><div id="articlePreview"></div>`,
      "saveArticle",
      job ? "Ajukan ke ketua" : "Ajukan ke nasional",
    ),
  );
  drawShots();
}
const shotPicker = (label, id) =>
  `<label class="btn pick">${ic(13, 16)}${label}<input type="file" id="${id}" accept="image/jpeg,image/png,image/webp" onchange="attempt(()=>pickShot(this))"></label>`;
function drawShots() {
  const row = (n) =>
    `<div class="shot"><img src="${shots[n].src}" alt=""><div><label>${n ? `Keterangan gambar ${n}` : "Keterangan foto utama"}<input maxlength="200" required value="${esc(shots[n].caption)}" placeholder="Contoh: Peserta kelas dasar di Yogyakarta. Foto: ISP" oninput="shots[${n}].caption=this.value"></label>${action(n ? `Hapus gambar ${n}` : "Hapus foto utama", `dropShot(${n})`, "link")}</div></div>`;
  $("coverShot").innerHTML = shots[0] ? row(0) : shotPicker("Pilih foto utama", "coverPick");
  $("bodyShots").innerHTML = Object.keys(shots).filter((n) => +n).map((n) => row(+n)).join("");
}
// Foto ponsel diperkecil di browser supaya cepat terkirim. Lokasi dan data kamera ikut terbuang.
async function shrinkImage(file) {
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw Error("Gambar tidak bisa dibaca. Pakai JPG, PNG, atau WebP.");
  }
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height)),
    c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bitmap.width * scale));
  c.height = Math.max(1, Math.round(bitmap.height * scale));
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bitmap, 0, 0, c.width, c.height);
  bitmap.close();
  const blob = await new Promise((done) => c.toBlob(done, "image/jpeg", 0.85));
  if (!blob) throw Error("Gambar tidak bisa diproses. Coba gambar lain.");
  return { blob, src: c.toDataURL("image/jpeg", 0.85) };
}
async function pickShot(input) {
  const file = input.files[0],
    cover = input.id === "coverPick";
  $("issue")?.remove();
  if (!file) return;
  let n = 0;
  if (!cover) {
    n = [...Array(maxShots)].map((_, i) => i + 1).find((i) => !shots[i]);
    if (!n) {
      input.value = "";
      throw Error(`Paling banyak ${maxShots} gambar di isi artikel.`);
    }
  }
  const image = await shrinkImage(file);
  input.value = "";
  if (!cover) {
    const t = box.querySelector("[name=detail]"),
      at = t.selectionStart,
      head = t.value.slice(0, at).trimEnd(),
      tail = t.value.slice(t.selectionEnd).trimStart(),
      text = (head ? head + "\n\n" : "") + `[gambar ${n}]\n\n`;
    t.value = text + tail;
    t.setSelectionRange(text.length, text.length);
  }
  shots[n] = { ...image, caption: "" };
  drawShots();
}
function dropShot(n) {
  delete shots[n];
  if (n) {
    const t = box.querySelector("[name=detail]");
    t.value = t.value.replace(new RegExp(`^[ \\t]*\\[gambar ${n}\\][ \\t]*(\\r?\\n){0,2}`, "gim"), "");
  }
  drawShots();
}
function previewArticle() {
  const f = box.querySelector("form").elements;
  $("articlePreview").innerHTML = `<div class="news"><h1>${esc(f.t.value || "Judul artikel")}</h1><p class="news-meta"><b>${byline({ writer: f.writer.value || "nama penulis" })}</b> · ISP ${esc(regionName(bIndex))}</p>${articleBody({ detail: f.detail.value, images: Object.entries(shots).map(([n, x]) => ({ slot: +n, src: x.src, caption: x.caption || "Keterangan belum diisi" })) })}</div>`;
  $("articlePreview").scrollIntoView({ block: "start" });
}
async function saveArticle(f) {
  const d = new FormData();
  for (const k of ["k", "t", "writer", "detail"]) d.set(k, f.elements[k].value);
  for (const [n, x] of Object.entries(shots)) {
    d.set("image" + n, x.blob, "gambar.jpg");
    d.set("caption" + n, x.caption);
  }
  await change("reports", d, "Artikel diajukan");
}
