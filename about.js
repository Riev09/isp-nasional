// Isi halaman Tentang dan Kegiatan. Ubah data di bagian atas berkas ini.
// Sumber utama: Proposal HUT ISP 2026. Sumber lain ditautkan pada setiap butir.
const ispFigures = [
  ["76", "Kota dan kabupaten dalam jaringan"],
  ["1.000+", "Pengurus di seluruh jaringan"],
  ["300.000+", "Partisipan media sosial"],
];
const ispAdvisors = [
  ["frisca-devi-choirina", "Frisca Devi Choirina", "Founder ISP", ["Founder Ngertisaham"]],
  ["indrawijaya-rangkuti", "Indrawijaya Rangkuti", "Pembina ISP", ["Board of Director IFTA"]],
  ["tito-sulistio", "Tito Sulistio", "Pembina ISP", ["Direktur Utama BEI 2015–2018", "Anggota Badan Supervisi OJK"]],
  ["nicky-hogan", "Nicky Hogan", "Pembina ISP", ["Direktur Pengembangan BEI 2015–2018", "CEO Emiten News"]],
  ["try-putera-analdo", "Try Putera Analdo", "Pembina ISP", ["Ketua ISP Nasional 2020–2023"]],
];
const ispBoard = [
  ["asep-bagus", "Asep Bagus", "Ketua Umum", ["President Director PT Investor Saham Pemula", "Chief Marketing Officer Quadrans"]],
  ["alif-buna-marco", "Alif Buna Marco", "Ketua I", ["Director PT Investor Saham Pemula", "Investment Specialist Mirae Asset Indonesia"]],
  ["raditya-krisna-pradana", "Raditya Krisna Pradana", "Ketua II", ["Director PT Investor Saham Pemula", "President Director PT Agrapana Capital Investama"]],
  ["rizka-ismi-khoiriah", "Rizka Ismi Khoiriah", "Sekretaris I", ["Asisten Manajer Otoritas Jasa Keuangan"]],
  ["selvi-meylani-dewi", "Selvi Meylani Dewi", "Sekretaris II", ["Mahasiswi"]],
  ["herlita-mutyarawati", "Herlita Mutyarawati", "Bendahara I", ["Investment Banking NH Korindo Sekuritas"]],
  ["aisyatur-rahmi", "Aisyatur Rahmi", "Bendahara II", ["Marketing Officer KISI"]],
];
const kontanISP =
  "https://investasi.kontan.co.id/news/simak-kisah-komunitas-investor-saham-pemula-isp-yang-diakui-bank-dunia?page=all";
const ispHistory = [
  ["2014", "ISP berdiri", "Berawal dari grup Facebook untuk berbagi pengetahuan investasi, dengan 16 regional pada masa awal.", "Kontan", kontanISP],
  ["2018", "Pengakuan Bank Dunia", "Kontan melaporkan ISP diakui Bank Dunia sebagai salah satu komunitas bidang ekonomi atas upayanya dalam literasi pasar modal.", "Kontan", kontanISP],
  ["2019", "Jaringan meluas", "ISP hadir di 64 cabang pada 25 provinsi, ditambah satu cabang di Hong Kong.", "Kontan", kontanISP],
  ["2025", "PT Investor Saham Pemula", "Perseroan didirikan pada 15 Agustus 2025 untuk memperkuat organisasi dan menjalankan kegiatan ISP secara lebih profesional."],
  ["2026", "12 tahun ISP", "Jaringan ISP mencakup 76 kota dan kabupaten dengan lebih dari 1.000 pengurus."],
];
const ispNetwork = [
  ["Jawa", "Bandung, Bangkalan, Banyuwangi, Bekasi, Blitar, Bogor, Cirebon, Demak, Depok, Garut, Jakarta, Jember, Jepara, Karanganyar, Karawang, Kediri, Klaten, Kudus, Lumajang, Madiun, Madura, Majalengka, Malang, Mojokerto, Nganjuk, Pasuruan, Pekalongan, Probolinggo, Purwakarta, Purwokerto, Purworejo, Salatiga, Semarang, Serang, Sidoarjo, Subang, Sukabumi, Surabaya, Surakarta, Tangerang, Tasikmalaya, Tegal, Tulungagung, Yogyakarta"],
  ["Sumatera", "Aceh, Batam, Bengkulu, Bukittinggi, Jambi, Lampung, Medan, Padang, Palembang, Pangkal Pinang, Pekanbaru, Sibolga, Tebingtinggi"],
  ["Kalimantan", "Balikpapan, Banjarmasin, Kandangan, Kotabaru, Palangkaraya, Pontianak, Samarinda"],
  ["Sulawesi", "Gorontalo, Kendari, Makassar, Manado, Palu"],
  ["Bali & Nusa Tenggara", "Denpasar, Kupang, Mataram"],
  ["Papua", "Jayapura, Sorong"],
  ["Maluku", "Ambon"],
  ["Luar negeri", "Hong Kong"],
].map(([area, cities]) => [area, cities.split(", ")]);
const ispPrograms = [
  [4, "Edukasi pasar modal", "Kelas dan diskusi tentang saham, reksa dana, obligasi, serta cara membaca analisis."],
  [2, "Kopdar regional", "Pertemuan tatap muka untuk belajar, bertanya, dan berkenalan dengan sesama investor."],
  [1, "Kunjungan perusahaan", "Mengenal emiten lebih dekat lewat company visit dan kehadiran di RUPS."],
  [3, "Karier & sertifikasi", "Pengenalan profesi pasar modal serta pelatihan dan sertifikasi yang mendukungnya."],
];
const ispEvents = [
  ["April 2026", "Edukasi dan kopdar ISP Semarang", "Sesi tentang aksi korporasi dan analisis fundamental, dilanjutkan dua kali kopdar regional.", "Harian Cendekia", "https://www.hariancendekia.com/2026/04/rio-ardie-fernando-dorong-literasi-investasi-di-pasar-modal-lewat-investor-saham-pemula-regional-semarang.html"],
  ["23 Februari 2019", "Seminar dan talkshow Investpreneur", "Bagian dari Konferensi Nasional Komunitas Investor Saham Pemula di Semarang, bersama Nicky Hogan dan BEI Jawa Tengah 1.", "BINUS", "https://accounting.binus.ac.id/2019/02/28/seminar-dan-talkshow-investpreneur-dengan-komunitas-isp/"],
];
// Strategic partner yang sedang berjalan. Tanpa berkas logo, namanya tampil sebagai teks.
const ispStrategic = [["Kiwoom Sekuritas", "kiwoom"], ["Ajaib Sekuritas", "ajaib"]];
const ispPartners = [
  ["kemenkeu", "Kementerian Keuangan Republik Indonesia"], ["ojk", "Otoritas Jasa Keuangan"], ["idx", "Bursa Efek Indonesia"],
  ["idclear", "IDClear, Kliring Penjaminan Efek Indonesia"], ["idx-islamic", "IDX Islamic"], ["djppr", "DJPPR"],
  ["dsn-mui", "Dewan Syariah Nasional Majelis Ulama Indonesia"], ["baznas", "Badan Amil Zakat Nasional"], ["pegadaian", "Pegadaian"],
  ["ipot", "IPOT"], ["bca-sekuritas", "BCA Sekuritas"], ["bni-sekuritas", "BNI Sekuritas"],
  ["mirae-asset", "Mirae Asset Sekuritas"], ["lotus", "Lotus Andalan Sekuritas"], ["hp-sekuritas", "HP Sekuritas"],
  ["profindo", "Profindo Sekuritas Indonesia"], ["cgs-cimb", "CGS-CIMB Sekuritas Indonesia"],
  ["korea-investment", "Korea Investment & Sekuritas Indonesia"], ["ciptadana", "Ciptadana Sekuritas Asia"],
  ["ticmi", "The Indonesia Capital Market Institute"], ["csa-institute", "CSA Institute"], ["sertifikasiku", "Sertifikasiku"],
  ["lsp-pm", "LSP-PM"], ["aaei", "Asosiasi Analis Efek Indonesia"], ["propami", "Perkumpulan Profesi Pasar Modal Indonesia"],
];
// Tautan hanya diisi untuk akun yang alamatnya tertulis di proposal.
const ispSocial = [
  ["Instagram", "@investorsahampemula", "145 ribu", "pengikut", "https://www.instagram.com/investorsahampemula/"],
  ["Facebook", "Investor Saham Pemula", "92 ribu", "anggota"],
  ["Telegram", "Investor Saham Pemula Nasional", "13,2 ribu", "anggota"],
  ["X", "@investorsahampemula", "4.458", "pengikut", "https://x.com/investorsahampemula"],
  ["Instagram regional", "76 akun", "85 ribu+", "pengikut"],
  ["WhatsApp regional", "115 grup", "18 ribu+", "anggota"],
];
const ispEmail = "komunitasisp@gmail.com";
const ispGallery = [
  ["kegiatan-1", "Peserta kegiatan ISP berfoto bersama di sebuah aula"],
  ["kegiatan-2", "Pemotongan tumpeng di panggung kegiatan ISP"],
  ["kegiatan-3", "Peserta kegiatan ISP duduk dan berfoto bersama di dalam ruangan"],
  ["kegiatan-4", "Peserta menyimak pemaparan narasumber dalam seminar"],
  ["kegiatan-5", "Anggota ISP berfoto bersama di luar ruangan"],
  ["kegiatan-6", "Peserta kegiatan ISP berfoto bersama di depan layar"],
];
const citeLink = (name, url) =>
  url
    ? `<a class="source-link" href="${url}" target="_blank" rel="noopener">Sumber: ${name}</a>`
    : "";
const figuresHTML = () =>
  `<dl class="isp-figures">${ispFigures.map(([n, t]) => `<div><dt>${t}</dt><dd>${n}</dd></div>`).join("")}</dl>`;
const peopleHTML = (rows, cls) =>
  `<ul class="people ${cls}">${rows
    .map(
      ([img, name, role, notes]) =>
        `<li><img src="${img}.jpg" alt="Foto ${name}" width="440" height="500" loading="lazy"><div><h3>${name}</h3><b>${role}</b>${notes.map((n) => `<p>${n}</p>`).join("")}</div></li>`,
    )
    .join("")}</ul>`;
const timelineHTML = (rows) =>
  `<ol class="timeline">${rows.map(([when, title, text, src, url]) => `<li><span>${when}</span><div><h3>${title}</h3><p>${text}</p>${citeLink(src, url)}</div></li>`).join("")}</ol>`;
const strategicHTML = () =>
  `<ul class="strategic">${ispStrategic.map(([name, img]) => `<li>${img ? `<img src="partner-${img}.webp" alt="${name}">` : `<b>${name}</b>`}</li>`).join("")}</ul>`;
const headingHTML = (title, text = "") =>
  `<div class="section-heading"><h2>${title}</h2>${text ? `<p>${text}</p>` : ""}</div>`;

function aboutPage() {
  return `<section class="public-inner about-page">
    <div class="page-intro"><h1>Tentang Investor Saham Pemula.</h1><p>ISP adalah komunitas gerakan sosial yang berfokus pada edukasi pasar modal. Sejak 2014, ISP mengajak masyarakat mengenal investasi secara lebih mudah dan inklusif, lalu belajar bersama lewat komunitas di berbagai daerah.</p></div>
    ${figuresHTML()}
    <small class="data-note">Data ISP per November 2026.</small>
  </section>
  <section class="public-inner"><div class="vision">
    <div><h2>Visi</h2><p>Memajukan pasar modal Indonesia berbasis investor domestik yang cerdas.</p></div>
    <div><h2>Misi</h2><ol><li>Melakukan sosialisasi pasar modal ke seluruh Indonesia.</li><li>Mencetak generasi muda yang unggul di bidang pasar modal.</li></ol></div>
  </div></section>
  <section class="public-inner">${headingHTML("Perjalanan ISP")}${timelineHTML(ispHistory)}</section>
  <section class="public-inner" id="pembina">${headingHTML("Founder & Pembina")}${peopleHTML(ispAdvisors, "advisors")}</section>
  <section class="public-inner" id="pengurus">${headingHTML("Pengurus Utama ISP Nasional")}${peopleHTML(ispBoard, "board")}</section>
  <section class="public-inner">${headingHTML("Sebaran ISP", "Pilih wilayah untuk melihat daftar kotanya.")}
    <div class="network">${ispNetwork.map(([area, cities], i) => `<details ${i ? "" : "open"}><summary><b>${area}</b><span>${cities.length}</span></summary><p>${cities.join(", ")}</p></details>`).join("")}</div>
    ${pb("Lihat regional aktif " + ic(16, 16), "publicPage(1)", "text-action")}
  </section>
  <section class="public-inner" id="media-sosial">${headingHTML("ISP di media sosial")}
    <ul class="social">${ispSocial.map(([place, account, n, unit, url]) => `<li><b>${place}</b><span>${url ? `<a href="${url}" target="_blank" rel="noopener">${account}</a>` : account}</span><strong>${n} <small>${unit}</small></strong></li>`).join("")}</ul>
    <small class="data-note">Data ISP per November 2026.</small>
    <p class="contact-line">Pertanyaan atau kerja sama: <a href="mailto:${ispEmail}">${ispEmail}</a></p>
    ${pb("Lihat halaman Kerja Sama " + ic(16, 16), "publicPage(9)", "text-action")}
  </section>
  <section class="public-inner" id="strategic-partner">${headingHTML("Strategic partner")}${strategicHTML()}</section>
  <section class="public-inner" id="partner">${headingHTML("Partner ISP")}
    <ul class="partners">${ispPartners.map(([img, name]) => `<li><img src="partner-${img}.webp" alt="${name}" title="${name}" loading="lazy"></li>`).join("")}</ul>
  </section>`;
}
function recruitSection() {
  const cities = [...new Set(site.openings.map((o) => o.region))];
  return `<section class="public-inner recruit-section" id="recruitment">
    <div class="section-heading"><div><h2>Open Recruitment</h2><p>${cities.length ? cities.length + " regional sedang membuka pendaftaran." : "Pantau peluang kepengurusan dari regional ISP."}</p></div>${pb("Cek status pendaftaran", "publicPage(6)", "outlined")}</div>
    <div class="recruit-filter"><label><span>Regional</span><select id="cityFilter" aria-label="Regional rekrutmen" onchange="listOpen()">${opt("", "Semua regional") + cities.map((i) => opt(i, regionName(i))).join("")}</select></label><label><span>Cari posisi</span><input type="search" id="jobFilter" placeholder="Contoh: desainer, mentor…" oninput="listOpen()"></label></div>
    <div class="division-filter" id="divisionFilter" role="group" aria-label="Divisi">${["Semua divisi", ...ispDivisions].map((name, i) => `<button type="button" aria-pressed="${!i}" onclick="pickDivision(${i - 1})">${name}</button>`).join("")}</div>
    <div id="openList" aria-live="polite"></div>
  </section>`;
}
// Agenda diambil dari menu Kegiatan di dashboard regional.
let agendaAll = false,
  agendaQuery = "";
const nextEvents = () => site.agenda.filter((o) => o.day >= site.today);
function agendaSection() {
  return `<div class="section-heading"><h2>Agenda regional</h2></div><div class="recruit-filter agenda-filter"><label><span>Cari event</span><input type="search" id="agendaFind" value="${esc(agendaQuery)}" placeholder="Contoh: kopdar, Yogyakarta…" oninput="agendaQuery=this.value;$('agendaRows').innerHTML=agendaRows()"></label></div><div id="agendaRows" aria-live="polite">${agendaRows()}</div>`;
}
function agendaRows() {
  // Yang dicari adalah teks yang tampil, jadi kata Inggris juga cocok saat bahasa Inggris dipilih.
  const words = agendaQuery.trim().toLowerCase().split(/\s+/),
    rows = nextEvents().filter((o) => {
      const text = `${o.t} ${inLang(o.t)} isp ${regionName(o.region)}`.toLowerCase();
      return words.every((w) => text.includes(w));
    }),
    shown = agendaAll ? rows : rows.slice(0, 6);
  return rows.length
    ? `<ul class="agenda-list">${shown
        .map((o) => {
          const [d, m] = humanDate(o.day).split(" ");
          return `<li><time datetime="${o.day}"><b>${d}</b>${m}</time><div><h3>${esc(o.t)}</h3><p>${pb("ISP " + esc(regionName(o.region)), `openRegion(${o.region})`, "text-action")}${contoh()}</p>${joinButton(o)}</div></li>`;
        })
        .join("")}</ul>${rows.length > 6 ? pb(agendaAll ? "Tampilkan lebih sedikit" : `Tampilkan semua (${rows.length})`, "agendaAll=!agendaAll;$('agendaRows').innerHTML=agendaRows()", "outlined") : ""}`
    : "<p>Tidak ada event yang cocok. Coba kata lain atau nama kota.</p>";
}
function activityPage() {
  return `<section class="public-inner about-page">
    <div class="page-intro"><h1>Kegiatan ISP.</h1><p>Belajar pasar modal lewat kelas, pertemuan regional, dan acara nasional.</p></div>
    <div class="program-list">${ispPrograms.map(([icon, title, text]) => `<div><span class="mini-icon">${ic(icon, 23)}</span><div><h3>${title}</h3><p>${text}</p></div></div>`).join("")}</div>
  </section>
  ${recruitSection()}
  ${nextEvents().length ? `<section class="public-inner" id="agendaBox">${agendaSection()}</section>` : ""}
  <section class="public-inner"><article class="agenda">
    <div class="agenda-date"><b>28</b><span>November 2026</span><small>08.00–12.30 WIB, Yogyakarta</small></div>
    <div><h2>Rencana HUT ke-12 ISP</h2><p>Empowering Generations: Smart Investments & Capital Market Careers.</p>
      <ul><li><b>Sesi 1</b> Edukasi pasar modal dan market outlook 2027</li><li><b>Sesi 2</b> Karier dan sertifikasi di pasar modal</li><li><b>Perayaan</b> Potong tumpeng dan networking</li></ul></div>
  </article></section>
  <section class="public-inner">${headingHTML("Dokumentasi")}
    <div class="gallery">${ispGallery.map(([img, alt]) => `<img src="${img}.jpg" alt="${alt}" loading="lazy">`).join("")}</div></section>
  <section class="public-inner">${headingHTML("Jejak kegiatan")}${timelineHTML(ispEvents)}</section>
  <section class="public-inner"><div class="public-join"><div><h2>Ikut berkegiatan di kotamu.</h2><p>Temukan regional ISP atau bergabung sebagai pengurus.</p></div><div class="join-actions">${pb("Temukan regional", "publicPage(1)", "filled")}${pb("Lihat rekrutmen", "showRecruitment()", "outlined")}</div></div></section>`;
}
