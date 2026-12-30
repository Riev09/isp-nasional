// Halaman publik tiap regional, foto kegiatan, serta Instagram dan kontak regional.
const maxPhotos = 7;
const regionSlug = (n) => n.toLowerCase().replace(/[^a-z]+/g, "-");
const phoneText = (n) => "+" + n.replace(/^62(\d{3})(\d{4})/, "62 $1-$2-");
let regionShown = 0;

/* Website publik */
function openRegion(i) {
  setHash("isp/" + regionSlug(site.regions[i]));
  showRegion(i);
}
// Kontak di mode simulasi hanya contoh, jadi tombolnya tidak membuka WhatsApp.
const outLink = (label, url, sample) =>
  sample
    ? pb(label, "notify('Kontak ini contoh. Di situs sebenarnya tombol ini membuka WhatsApp atau grupnya.')", "outlined")
    : `<a class="portal-btn outlined" href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`;
function regionContacts(i) {
  const c = site.contacts[i],
    rows = [
      c.instagram && ["Instagram", "@" + esc(c.instagram), outLink("Buka Instagram", "https://www.instagram.com/" + c.instagram + "/")],
      c.phone && ["Kontak", (c.contact ? esc(c.contact) + ", " : "") + phoneText(c.phone), outLink("Kirim WhatsApp", "https://wa.me/" + c.phone, site.trial)],
      c.link && ["Grup komunitas", c.link.includes("t.me/") ? "Grup Telegram" : "Grup WhatsApp", outLink("Gabung grup", c.link, site.trial)],
    ].filter(Boolean);
  return rows.length
    ? `<ul class="r-contacts">${rows.map(([t, v, b]) => `<li><h3>${t}</h3><p>${v}${t === "Instagram" ? "" : contoh()}</p>${b}</li>`).join("")}</ul>`
    : "<p>Instagram dan kontak regional ini belum diisi.</p>";
}
const photoGrid = (o) =>
  o.images.length
    ? `<div class="r-photos">${o.images.map((x, n) => `<button type="button" aria-label="Perbesar foto ${n + 1}" onclick="bigPhoto(${o.id},${n})"><img src="${esc(imageURL(x, true))}" alt="${esc(x.caption || o.t)}" loading="lazy"></button>`).join("")}</div>`
    : "";
const eventRow = (o) =>
  `<li><time datetime="${o.day}">${humanDate(o.day)}</time><div><h3>${esc(o.t)}${contoh()}</h3>${joinButton(o)}${photoGrid(o)}</div></li>`;
function showRegion(i) {
  regionShown = i;
  publicView = -1;
  peta?.stop();
  markPublicNav(1);
  const name = "ISP " + regionName(i),
    rows = site.agenda.filter((o) => o.region === i),
    next = rows.filter((o) => o.day >= site.today),
    past = rows.filter((o) => o.day < site.today).reverse(),
    open = site.openings.some((o) => o.region === i);
  document.title = name + " · Investor Saham Pemula";
  $("landing").innerHTML = `<section class="public-inner region-page">${pb("← Semua regional", "publicPage(1)", "text-action")}<h1>${esc(name)}</h1>
    ${open ? `<p class="r-open"><span class="availability"><i></i> Pendaftaran terbuka</span>${pb("Lihat rekrutmen", `chooseCity(${i})`, "text-action")}</p>` : ""}
    <h2>Hubungi regional</h2>${regionContacts(i)}
    <h2>Kegiatan mendatang</h2>${next.length ? `<ul class="r-events">${next.map(eventRow).join("")}</ul>` : "<p>Belum ada kegiatan yang dijadwalkan.</p>"}
    <h2>Kegiatan yang lalu</h2>${past.length ? `<ul class="r-events">${past.map(eventRow).join("")}</ul>` : "<p>Belum ada kegiatan yang tercatat.</p>"}</section>`;
  scrollTo(0, 0);
}
function bigPhoto(id, n) {
  const o = site.agenda.find((x) => x.id === id),
    x = o.images[n],
    more = o.images.length > 1;
  wideModal(
    esc(o.t),
    `<figure class="r-big"><img src="${esc(imageURL(x))}" alt="${esc(x.caption || o.t)}"><figcaption>${humanDate(o.day)}${x.caption ? " · " + esc(x.caption) : ""}</figcaption></figure>${more ? `<div class="row wrap">${action("Foto sebelumnya", `bigPhoto(${id},${(n + o.images.length - 1) % o.images.length})`)}${action("Foto berikutnya", `bigPhoto(${id},${(n + 1) % o.images.length})`)}</div>` : ""}`,
  );
}

/* Dashboard regional */
const photoInput = `<label>Foto kegiatan, boleh dikosongkan<input type="file" name="photos" multiple accept="image/*"></label><small>Paling banyak ${maxPhotos} foto. Pastikan orang yang terlihat jelas setuju fotonya ditampilkan.</small>`;
async function photoData(f) {
  const d = new FormData(),
    files = [...f.elements.photos.files];
  if (files.length > maxPhotos) throw Error(`Paling banyak ${maxPhotos} foto untuk satu kegiatan.`);
  for (const [k, v] of new FormData(f)) if (k !== "photos") d.append(k, v);
  for (const file of files) d.append("photo", (await shrinkImage(file)).blob, "foto.jpg");
  return d;
}
function eventPhotos(id) {
  const o = localRows.find((x) => x.id === id),
    mine = !national && job !== 2,
    left = maxPhotos - o.images.length;
  wideModal(
    "Foto · " + esc(o.t),
    (o.images.length
      ? `<div class="r-photos">${o.images.map((x, n) => `<div><img src="${esc(imageURL(x, true))}" alt="Foto ${n + 1}">${mine ? action(`Hapus foto ${n + 1}`, `dropPhoto(${x.id},${id})`, "link") : ""}</div>`).join("")}</div>`
      : "<p>Belum ada foto.</p>") +
      (mine && left ? form(photoInput.replace("Foto kegiatan, boleh dikosongkan", `Tambah foto, masih bisa ${left} lagi`), `(f)=>addPhotos(f,${id})`, "Unggah foto") : ""),
  );
}
async function addPhotos(f, id) {
  if (!f.elements.photos.files.length) throw Error("Pilih foto lebih dulu.");
  await change(`reports/${id}/photos`, await photoData(f), "Foto tampil di website");
  eventPhotos(id);
}
function dropPhoto(photo, id) {
  if (!confirm("Hapus foto ini dari website? Foto tidak bisa dikembalikan.")) return;
  attempt(async () => {
    await change(`photos/${photo}/delete`, {}, "Foto dihapus");
    eventPhotos(id);
  });
}
const myContacts = () => ims.contacts.find((c) => c.region === bIndex);
function profileSummary() {
  const c = myContacts(),
    empty = [!c.instagram && "Instagram", !c.phone && "nomor kontak", !c.link && "link grup"].filter(Boolean);
  return empty.length ? `<p class="hold">Halaman regionalmu di website belum memuat ${empty.join(", ")}.${job === 2 ? "" : " Isi lewat tombol Instagram dan kontak."}</p>` : "";
}
function profileForm() {
  const c = myContacts();
  modal(
    "Instagram dan kontak",
    form(
      field("Instagram regional", "instagram", c.instagram && "@" + c.instagram, "text", 'maxlength=120 placeholder="@ispkotamu" autocapitalize=off') +
        field("Nama kontak", "contact", c.contact, "text", 'maxlength=80 placeholder="Contoh: Humas ISP"') +
        field("Nomor WhatsApp kontak", "phone", c.phone && "+" + c.phone, "tel", 'maxlength=28 placeholder="08…"') +
        field("Link grup komunitas", "link", c.link, "url", 'maxlength=200 placeholder="https://chat.whatsapp.com/…"') +
        "<p>Semua isian ini tampil untuk umum di website. Pakai nomor yang memang boleh dihubungi siapa saja, dan kosongkan yang tidak ingin ditampilkan.</p>",
      "saveProfile",
    ),
  );
}
async function saveProfile(f) {
  await change("profile", formValues(f), "Kontak regional diperbarui");
}
