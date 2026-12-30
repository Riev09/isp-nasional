// Pratinjau: pilih peran tanpa kata sandi, dan keluar tanpa memuat ulang halaman.
function loginIMS() {
  modal("Lihat dashboard", "<p>Simulasi dengan data contoh, tanpa kata sandi. Pilih peran untuk melihat tampilannya.</p>" +
    [["nasional", "Admin Nasional"], ["ketua.yogyakarta", "Ketua Yogyakarta"], ["sekretaris.yogyakarta", "Sekretaris Yogyakarta"], ["bendahara.yogyakarta", "Bendahara Yogyakarta"], ["ketua.bandung", "Ketua Bandung"]]
      .map(([u, n]) => action(n, "previewLogin('" + u + "')")).join(""));
}
function previewLogin(u) {
  previewUser = u;
  attempt(async () => { site = await api("public"); await launchIMS(); });
}
async function signOut() {
  previewUser = "";
  ims = {};
  history.replaceState(null, "", "#");
  await attempt(portal);
  renderPublic(0);
}
document.addEventListener("click", (e) => {
  if (!e.target.closest?.('a[href^="/api/"]')) return;
  e.preventDefault();
  notify("Unduhan tidak tersedia di versi simulasi.");
}, true);
// Padanan bahasa Inggris untuk isi contoh.
Object.assign(inggris, {
  "Versi simulasi · Rekrutmen, agenda, artikel, dan isi dashboard adalah contoh. Formulir tidak mengirim data.": "Demo version · Recruitment, events, articles and dashboard content are samples. Forms do not send data.",
  "Versi simulasi. Isian tidak dikirim atau disimpan, jadi jangan masukkan data asli.": "Demo version. Nothing you enter is sent or saved, so please do not use real data.",
  "CV · PDF hingga 3 MB (di simulasi boleh dikosongkan)": "CV · PDF up to 3 MB (optional in this demo)",
  "Coba kirim (simulasi)": "Try submitting (demo)",
  "Versi simulasi. Isian hanya tersimpan di tab ini dan tidak dikirim, jadi jangan masukkan data asli.": "Demo version. What you enter stays in this tab and is not sent, so please do not use real data.",
  "Di simulasi, tiket hanya bisa dibuka dari pendaftaran yang kamu coba di tab ini.": "In this demo, only tickets from registrations you tried in this tab can be opened.",
  "Versi simulasi. Kelas dianggap sudah selesai, jadi tes kedua langsung terbuka.": "Demo version. The class is treated as finished, so the second quiz opens right away.",
  "Begini tampilan setelah pesan masuk.": "This is what partners see after sending.",
  "Versi simulasi, jadi pesannya tidak dikirim. Kamu bisa melihatnya di dashboard Admin Nasional, menu Kerja sama, selama tab ini terbuka.": "This is a demo, so the message was not sent. You can see it in the National admin dashboard, under Kerja sama, while this tab stays open.",
  "Situs ini versi simulasi. Formulirnya tidak mengirim data apa pun.": "This is a demo site. Its forms do not send any data.",
  "Kelas dasar pasar modal": "Capital market basics class",
  "Sekolah Pasar Modal Level 1": "Capital Market School Level 1",
  "Sekolah Pasar Modal Level 2": "Capital Market School Level 2",
  "Sekolah Pasar Modal kampus": "Campus Capital Market School",
  "Kopdar dan bedah buku investasi": "Meetup and investment book discussion",
  "Kelas mengenal reksa dana": "Introduction to mutual funds class",
  "Simulasi, tidak ada yang terkirim": "Demo, nothing was sent",
  "Begini tampilan setelah mendaftar.": "This is what applicants see after applying.",
  "Di situs yang sebenarnya, pendaftar menerima kode pribadi di sini untuk mengecek status.": "On the real site, applicants receive a private code here to check their status.",
  "Versi simulasi. Isi email dan kode apa saja untuk melihat contoh hasilnya.": "Demo version. Enter any email and code to see a sample result.",
  "Lihat dashboard": "View a dashboard",
  "Simulasi dengan data contoh, tanpa kata sandi. Pilih peran untuk melihat tampilannya.": "A demo with sample data and no password. Choose a role to see its view. Dashboards are in Indonesian.",
  "Admin Nasional": "National admin",
  "Ketua Yogyakarta": "Chair, Yogyakarta",
  "Sekretaris Yogyakarta": "Secretary, Yogyakarta",
  "Bendahara Yogyakarta": "Treasurer, Yogyakarta",
  "Ketua Bandung": "Chair, Bandung",
  "Website ISP Nasional, versi simulasi": "ISP National website, demo version",
  "Tertarik pada edukasi pasar modal.\nBerdomisili di sekitar regional.\nSiap mengikuti kegiatan minimal dua kali sebulan.": "Interested in capital market education.\nLives near the chapter.\nCan join activities at least twice a month.",
  "Apa yang ingin kamu pelajari di ISP?": "What would you like to learn at ISP?",
  "Kelas membaca laporan keuangan": "Reading financial statements class",
  "Kopdar anggota baru": "New member meetup",
  "Diskusi saham bulanan": "Monthly stock discussion",
  "Kelas dasar reksa dana": "Mutual fund basics class",
  "Simulasi transaksi saham": "Stock trading simulation",
  "Bedah emiten bersama": "Company analysis session",
  "Kelas mengenali investasi ilegal": "Spotting illegal investments class",
  "Sekolah pasar modal untuk mahasiswa": "Capital market school for students",
  "Pemateri kelas dasar": "Basics class speaker",
  "Desainer": "Designer",
  "Staf riset": "Research staff",
  "Staf administrasi": "Administrative staff",
  "Staf kemitraan": "Partnership staff",
  "Editor video": "Video editor",
  "Koordinator kopdar": "Meetup coordinator",
  "Staf pengembangan anggota": "Member development staff",
  "Analis fundamental": "Fundamental analyst",
  "Penulis artikel": "Article writer",
  "Staf keuangan": "Finance staff",
  "Staf acara": "Event staff",
  "Staf rekrutmen anggota": "Member recruitment staff",
  "Relasi kampus": "Campus relations",
  "Mentor pemula": "Beginner mentor",
  "Pengelola media sosial": "Social media manager"
});
polaInggris.unshift([/^Pengurus ISP (.+) (\d{4})( · Investor Saham Pemula)?$/, (_, r, y, t = "") => `ISP ${r} Committee ${y}${t}`]);
