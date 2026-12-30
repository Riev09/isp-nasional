// Kebijakan privasi, waspada penipuan, dan Kerja Sama di website publik, serta pesan calon mitra di dashboard nasional.
// Selama true, halaman privasi dan Kerja Sama ditandai sebagai rancangan. Ubah ke false setelah pengurus ISP menetapkan isinya.
const ispDraft = true;
const draftNote = (text) => (ispDraft ? `<p class="hold p-draft">${text}</p>` : "");
const outside = (label, url) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`;
// Dibuka di tab baru supaya isian formulir tidak hilang.
const policyLink = () => `<p class="p-link">${outside("Baca kebijakan privasi", "#privasi")}</p>`;
const adultNote = "Saya berusia 18 tahun ke atas, atau orang tua atau wali saya sudah menyetujuinya.";

/* Kebijakan privasi. Kolom: judul, data, kegunaan, siapa yang bisa membuka, usulan masa simpan. */
const privacyRows = [
  ["Pendaftar pengurus", "Nama, email, WhatsApp, institusi atau pekerjaan, jawaban, CV, dan dokumen pendukung.", "Seleksi dan pendataan pengurus jika bergabung.", "Pengurus inti regional yang dituju. Nasional hanya melihat nama dan tahap seleksi, tanpa kontak dan CV.", "6 bulan setelah seleksi selesai bagi yang tidak bergabung."],
  ["Anggota dan pengurus", "Nama, email, WhatsApp, institusi, foto, dan riwayat jabatan.", "Pendataan anggota dan struktur kepengurusan.", "Pengurus inti regional. Nasional hanya melihat nama dan jabatan, tanpa kontak dan foto.", "Selama menjadi anggota, lalu 12 bulan setelah berhenti."],
  ["Peserta event", "Nama, email, WhatsApp, institusi, kehadiran, dan tanda sudah membuka akun sekuritas jika diisi.", "Pendaftaran dan daftar hadir.", "Ketua dan sekretaris regional penyelenggara. Bendahara dan nasional hanya melihat jumlah.", "12 bulan setelah event. Setelah itu hanya jumlahnya yang disimpan."],
  ["Hasil tes kelas", "Jumlah jawaban benar sebelum dan sesudah kelas. Jawaban per soal tidak disimpan.", "Mengukur apakah kelas menambah pemahaman peserta.", "Ketua dan sekretaris regional penyelenggara. Bendahara dan nasional hanya melihat jumlah dan rekap nilai, tanpa nama.", "12 bulan setelah event. Setelah itu hanya rekapnya yang disimpan."],
  ["Calon mitra", "Nama, lembaga, email, WhatsApp jika diisi, dan isi pesan.", "Menjawab dan menindaklanjuti kerja sama.", "Pengurus nasional.", "12 bulan setelah percakapan terakhir."],
];
const privacyRights = [
  "Meminta penjelasan dan salinan data yang disimpan tentang kamu.",
  "Memperbaiki data yang salah atau belum lengkap.",
  "Menarik persetujuan dan meminta datamu dihapus.",
  "Meminta pemakaian datamu ditunda atau dibatasi.",
];
const bullets = (rows) => `<ul class="p-list">${rows.map((t) => `<li>${t}</li>`).join("")}</ul>`;
function privacyPage() {
  return `<section class="public-inner p-page"><div class="page-intro"><h1>Kebijakan privasi.</h1><p>Data apa yang diminta ISP, untuk apa, siapa yang bisa membukanya, dan berapa lama disimpan.</p></div>
    ${draftNote("Rancangan kebijakan. Masa simpan dan batas waktu jawaban di halaman ini masih usulan, dan belum ditetapkan pengurus ISP.")}
    <p>Situs ini versi simulasi. Formulirnya tidak mengirim data apa pun.</p>
    <h2>Data yang kami minta</h2>
    <div class="p-data">${privacyRows
      .map(([title, ...cells]) => `<article><h3>${title}</h3><dl>${["Data", "Dipakai untuk", "Yang bisa membuka", "Masa simpan (usulan)"].map((t, i) => `<div><dt>${ispDraft ? t : t.replace(" (usulan)", "")}</dt><dd>${cells[i]}</dd></div>`).join("")}</dl></article>`)
      .join("")}</div>
    <h2>Yang tidak kami lakukan</h2>${bullets([
      "Menjual atau menyewakan data pribadi.",
      "Meminta KTP, nomor rekening, kata sandi, PIN, atau kode OTP lewat website ini.",
      "Mengirim data peserta ke sekuritas tanpa persetujuan. Persetujuan itu tidak wajib dan bisa dicabut di halaman tiket.",
    ])}
    <h2>Hakmu</h2>${bullets(privacyRights)}
    <p>Kirim permintaan dari email yang kamu pakai saat mendaftar. Usulan batas waktu jawaban kami adalah 3 x 24 jam.</p>
    <p class="contact-line">${outside(ispEmail, "mailto:" + ispEmail)}</p>
    <h2>Peserta di bawah 18 tahun</h2><p>Pendaftaran perlu persetujuan orang tua atau wali. Orang tua atau wali juga bisa meminta data anaknya diperbaiki atau dihapus.</p>
    <h2>Foto kegiatan</h2><p>Foto kegiatan bisa tampil di website. Jika kamu terlihat di dalamnya dan ingin fotonya diturunkan, kirim email ke alamat di atas.</p>
    <h2>Cara data dijaga</h2><p>CV, dokumen, dan foto anggota disimpan terenkripsi. Akses pengurus dibatasi menurut peran dan regional, dan pembukaan data peserta tercatat.</p>
    <h2>Cookie dan statistik</h2><p>Website ini tidak memakai iklan atau pelacak. Pilihan bahasa disimpan di perangkatmu, dan cookie hanya dipakai saat pengurus masuk. Penyedia hosting dapat mencatat alamat IP pengunjung.</p>
    <h2>Pengelola data</h2><p>Komunitas Investor Saham Pemula (ISP). Nama resmi dan alamat pengelola dicantumkan di sini sebelum formulir menerima data sungguhan.</p>
    <p>Kebijakan ini disusun dengan mengacu pada Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.</p></section>`;
}

/* Waspada penipuan */
const neverRows = [
  ["Memberi rekomendasi saham", "Kelas, artikel, dan diskusi ISP adalah edukasi. Keputusan membeli atau menjual tetap di tanganmu."],
  ["Menerima titipan dana", "ISP tidak mengelola uang, tidak membuka jasa titip beli saham, dan tidak menjanjikan keuntungan."],
  ["Meminta data rahasia", "Pengurus tidak pernah meminta kata sandi, PIN, atau kode OTP akun investasimu."],
];
const officialRows = [
  ["Instagram", "@investorsahampemula", "https://www.instagram.com/investorsahampemula/"],
  ["X", "@investorsahampemula", "https://x.com/investorsahampemula"],
  ["Email", ispEmail, "mailto:" + ispEmail],
];
const reportRows = [
  ["Sudah mengirim uang ke penipu", "Hubungi bankmu, lalu lapor ke Indonesia Anti-Scam Centre.", "iasc.ojk.go.id", "https://iasc.ojk.go.id"],
  ["Menemukan investasi atau pinjaman ilegal", "Laporkan ke Satgas PASTI.", "sipasti.ojk.go.id", "https://sipasti.ojk.go.id"],
  ["Ingin memeriksa izin sebuah tawaran", "Tanya Kontak OJK di telepon 157 atau WhatsApp 081 157 157 157.", "ojk.go.id", "https://www.ojk.go.id"],
  ["Ada yang mengaku sebagai ISP", "Kirim tangkapan layar dan nama akunnya ke email ISP.", ispEmail, "mailto:" + ispEmail],
];
function warningPage() {
  return `<section class="public-inner p-page"><div class="page-intro"><h1>Waspada penipuan.</h1><p>Nama komunitas investor bisa ditiru untuk menipu. Kenali batas ISP dan akun resminya.</p></div>
    <h2>ISP tidak pernah</h2><div class="p-never">${neverRows.map(([t, p]) => `<div><span class="mini-icon">${ic(12, 22)}</span><div><h3>${t}</h3><p>${p}</p></div></div>`).join("")}</div>
    <h2>Investasi memiliki risiko</h2><p>Nilai saham dan reksa dana bisa turun, dan kamu bisa kehilangan sebagian atau seluruh uangmu. Kinerja masa lalu tidak menjamin hasil berikutnya. Pelajari produknya dan pakai uang yang tidak kamu butuhkan dalam waktu dekat.</p>
    <p>ISP bekerja sama dengan beberapa perusahaan sekuritas. Logo atau nama mereka di website ini bukan anjuran untuk memilih produknya. Kamu bisa mendaftar event di website ini tanpa membuka akun sekuritas.</p>
    <h2>Akun resmi ISP nasional</h2><ul class="social">${officialRows.map(([k, v, url]) => `<li><b>${k}</b><span>${outside(v, url)}</span></li>`).join("")}</ul>
    <p>Instagram dan kontak tiap regional ada di halaman regionalnya. Nama grup Telegram, WhatsApp, dan Facebook mudah ditiru, jadi tanyakan dulu lewat akun di atas sebelum bergabung.</p>
    ${pb("Cari halaman regional " + ic(16, 16), "publicPage(1)", "text-action")}
    <h2>Ke mana melapor</h2><ul class="p-report">${reportRows.map(([t, p, label, url]) => `<li><div><h3>${t}</h3><p>${p}</p></div>${outside(label, url)}</li>`).join("")}</ul>
    <p>Simpan bukti transfer, nomor rekening tujuan, dan isi percakapan sebelum melapor.</p></section>`;
}
const riskLine = () => `<p class="p-risk">Tulisan ini untuk edukasi, bukan rekomendasi membeli atau menjual efek.</p>${pb("Kenali batas ISP dan akun resminya", "publicPage(8)", "text-action")}`;

/* Kerja Sama */
const partnerKinds = ["Perusahaan sekuritas", "Lembaga keuangan", "Donor atau yayasan", "Lembaga internasional", "Kampus atau sekolah", "Perusahaan lain", "Media"];
const partnerFor = [
  ["Donor dan yayasan", "Dukung kelas literasi di daerah, lalu lihat jumlah peserta yang hadir dan perubahan nilai tesnya."],
  ["Perusahaan sekuritas", "Hadir di kelas dan acara regional, dan bertemu calon investor yang sudah belajar dasar serta risikonya."],
  ["Lembaga keuangan", "Jalankan program literasi bersama jaringan regional yang sudah ada."],
  ["Lembaga internasional", "Bangun program inklusi keuangan untuk anak muda bersama komunitas lokal."],
];
const partnerPacks = [
  ["Kelas regional", "Satu kelas di satu kota.", ["Kelas dasar tatap muka atau daring", "Nama atau logo mitra di materi acara", "Ringkasan kehadiran dan hasil tes"]],
  ["Program beberapa kota", "Rangkaian kelas dengan materi dan tes yang sama.", ["Jadwal kelas di beberapa regional", "Mitra ikut mengisi satu sesi edukasi", "Perbandingan hasil antarkota"]],
  ["Beasiswa sertifikasi", "Bantu peserta melanjutkan ke sertifikasi profesi pasar modal.", ["Kriteria penerima disepakati bersama", "Pendampingan belajar oleh komunitas", "Laporan kelulusan penerima"]],
];
const partnerRules = [
  ["Edukasi terpisah dari promosi", "Mitra tidak menentukan isi materi dasar, dan ISP tidak merekomendasikan produk mitra."],
  ["Data peserta milik peserta", "Data hanya dibagikan jika peserta setuju. Laporan untuk mitra berisi rekap tanpa nama."],
  ["Kerja sama disebutkan terbuka", "Peserta diberi tahu siapa yang mendukung acaranya."],
];
const partnerInterests = [...partnerPacks.map(([t]) => t), "Belum tahu, ingin berdiskusi"];
const pairs = (rows) => `<div class="program-list">${rows.map(([t, p]) => `<div><div><h3>${t}</h3><p>${p}</p></div></div>`).join("")}</div>`;
function partnerPage() {
  return `<section class="public-inner about-page"><div class="page-intro"><h1>Kerja sama dengan ISP.</h1><p>Bantu lebih banyak orang memahami pasar modal lewat komunitas yang bertemu langsung di berbagai daerah.</p></div>
    ${figuresHTML()}<small class="data-note">Data ISP per November 2026.</small>
    <div class="hero-buttons">${pb("Hubungi kami", "$('partnerForm').scrollIntoView({behavior:calm.matches?'auto':'smooth'})", "filled")}</div></section>
  <section class="public-inner">${headingHTML("Untuk siapa")}${pairs(partnerFor)}</section>
  <section class="public-inner">${headingHTML("Bentuk kerja sama")}
    ${draftNote("Rancangan. Susunan paket dan prinsip di halaman ini masih contoh untuk dibahas bersama. Isi dan biayanya belum ditetapkan.")}
    <div class="p-packs">${partnerPacks.map(([t, p, list], i) => `<article><h3>${t}</h3><p>${p}</p>${listHTML(list)}${pb("Tanyakan ini", `askPartner(${i})`, "outlined")}</article>`).join("")}</div></section>
  <section class="public-inner"><div class="vision p-measure"><div><h2>Cara kami mengukur dampak</h2><p>Peserta mengerjakan lima soal yang sama sebelum dan sesudah kelas.</p></div>
    <ol><li>Kehadiran dicatat panitia di lokasi.</li><li>Rata-rata hanya dihitung dari peserta yang mengerjakan kedua tes.</li><li>Hasil semua regional terkumpul di satu rekap, tanpa nama peserta.</li></ol></div></section>
  <section class="public-inner">${headingHTML("Prinsip kerja sama")}${pairs(partnerRules)}</section>
  <section class="public-inner">${headingHTML("Strategic partner")}${strategicHTML()}</section>
  <section class="public-inner apply-page" id="partnerForm">${partnerFormHTML()}</section>`;
}
const partnerFormHTML = () =>
  `<h2>Ceritakan rencanamu</h2><p class="hold">Versi simulasi. Isian hanya tersimpan di tab ini dan tidak dikirim, jadi jangan masukkan data asli.</p>` +
  form(
    field("Nama lengkap", "name", "", "text", 'required maxlength="120" autocomplete="name"') +
      field("Lembaga", "org", "", "text", 'required maxlength="160" autocomplete="organization"') +
      '<div class="pair">' +
      selectField("Jenis lembaga", "kind", partnerKinds.map((t) => opt(t, t)).join("")) +
      selectField("Yang diminati", "interest", partnerInterests.map((t) => opt(t, t, partnerInterests.at(-1))).join("")) +
      field("Email", "email", "", "email", 'required maxlength="180" autocomplete="email"') +
      field("WhatsApp, boleh dikosongkan", "phone", "", "tel", 'maxlength="28" placeholder="08…"') +
      "</div>" +
      area("Pesan", "message", "", 'required maxlength="3000" placeholder="Tujuan, kota, dan perkiraan waktunya"') +
      `<label class="check"><input type="checkbox" name="consent" value="yes" required><span>Saya setuju data ini dipakai ISP untuk menjawab pesan saya.</span></label>${policyLink()}`,
    "sendPartner",
    "Kirim pesan",
  );
function askPartner(i) {
  const f = $("partnerForm").querySelector("form");
  if (f) f.elements.interest.value = partnerInterests[i];
  $("partnerForm").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" });
}
async function sendPartner(f) {
  await api("partners", formValues(f));
  $("partnerForm").innerHTML = `<div role="status"><h2>Begini tampilan setelah pesan masuk.</h2><p>Versi simulasi, jadi pesannya tidak dikirim. Kamu bisa melihatnya di dashboard Admin Nasional, menu Kerja sama, selama tab ini terbuka.</p></div>`;
  $("partnerForm").scrollIntoView({ block: "center" });
}

/* Dashboard nasional: pesan calon mitra */
const inquiryStates = { Baru: "tone3", Dihubungi: "tone1", Berjalan: "green", Selesai: "grey" };
let inquiryMode = "";
function partnersPage() {
  const all = ims.inquiries,
    rows = all.filter((o) => !inquiryMode || o.state === inquiryMode);
  $("panel").innerHTML = table(
    "Pesan calon mitra",
    ["Masuk", "Lembaga", "Diminati", "Status", ""],
    rows.map((o) => tr([stamp(o.stamp), `<b class="wrapped">${esc(o.org)}</b><small>${esc(o.name)} · ${esc(o.kind)}</small>`, esc(o.interest), badge(o.state, inquiryStates[o.state]), `<button class="link" aria-label="Buka pesan ${esc(o.org)}" onclick="openInquiry(${o.id})">Buka</button>`])),
    `<div class="row wrap chipset">${["", ...Object.keys(inquiryStates)].map((s) => `<button aria-pressed="${s === inquiryMode}" onclick="inquiryMode='${s}';partnersPage()">${s || "Semua"} (${s ? all.filter((o) => o.state === s).length : all.length})</button>`).join("")}</div>`,
  );
}
function openInquiry(id) {
  const o = ims.inquiries.find((x) => x.id === id);
  wideModal(
    esc(o.org),
    factsHTML([["Nama", o.name], ["Jenis lembaga", o.kind], ["Diminati", o.interest], ["Email", o.email], ...(o.phone ? [["WhatsApp", "+" + o.phone]] : []), ["Masuk", stamp(o.stamp)]]) +
      `<div class="info prose">${esc(o.message)}</div>` +
      form(field("", "id", id, "hidden") + selectField("Status", "state", Object.keys(inquiryStates).map((s) => opt(s, s, o.state)).join("")), "saveInquiry") +
      action("Hapus pesan", `dropInquiry(${id})`),
  );
}
async function saveInquiry(f) {
  const { id, state } = formValues(f);
  await change("partners/" + id, { state });
}
function dropInquiry(id) {
  if (confirm("Hapus pesan ini? Isinya tidak bisa dikembalikan.")) attempt(() => change("partners/" + id, { delete: true }, "Pesan dihapus"));
}
