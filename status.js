// Konfirmasi pendaftaran dan cek status. Data berasal dari /api/apply dan /api/status.
const stageLabels = ["Pendaftaran masuk", "Seleksi administrasi", "Wawancara", "Diterima", "", "Bergabung"];
const longDate = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const wib = (d) => stamp(d) + " WIB";
// Jadwal ditulis bebas oleh regional, misalnya "Wawancara · 2027-01-23".
const scheduleRows = (list) =>
  list.map((line) => {
    const [name, ...rest] = line.split(/\s+[·—–-]\s+/);
    return [name, rest.join(" · ").replace(/\d{4}-\d{2}-\d{2}/g, humanDate)];
  });
const factsHTML = (rows) =>
  `<dl class="st-facts">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
const positionText = (c) => c.position + ", Divisi " + c.division;
let receipt = null;

async function sendApplication(f) {
  const email = f.elements.email.value.trim();
  receipt = { ...(await api("apply", new FormData(f))), email, sent: new Date() };
  publicView = -1;
  $("landing").innerHTML = confirmationPage(receipt);
  markPublicNav(-1);
  scrollTo(0, 0);
}
function confirmationPage(c) {
  const region = "ISP " + esc(regionName(c.region));
  return `<div class="st"><div class="st-top"><div class="h-in">
    <div class="st-lead"><p class="st-step">${ic(17, 20)} Simulasi, tidak ada yang terkirim</p><h1>Begini tampilan setelah mendaftar.</h1><p>Di situs yang sebenarnya, pendaftar menerima kode pribadi di sini untuk mengecek status.</p></div>
    <div class="st-card"><h2>Kode pribadi</h2><code class="st-code receipt">${esc(c.code)}</code>
      <div class="st-buttons">${pb("Salin kode", "copyCode(this)", "filled")}${pb("Unduh bukti", "downloadReceipt()", "outlined")}</div><p role="status" id="codeNote">Simpan bersama email pendaftaranmu.</p></div>
  </div></div>
  <div class="h-in" style="padding-top:52px"><h2 class="st-h">Yang terjadi selanjutnya</h2><ol class="st-next"><li><span>Sampai ${humanDate(c.end)}</span><h3>Pendaftaran masih dibuka</h3><p>Tidak ada yang perlu kamu lakukan. Berkasmu sudah masuk.</p></li>${scheduleRows(c.stages)
    .map(([name, when]) => `<li><span>${esc(when || "Sesuai jadwal regional")}</span><h3>${esc(name)}</h3></li>`)
    .join("")}</ol></div>
  <div class="h-in st-body"><div class="st-main"><h2 class="st-h">Pendaftaranmu</h2>${factsHTML([
    ["Rekrutmen", c.title],
    ["Posisi", positionText(c)],
    ["Email", c.email],
  ])}</div><div class="st-side"><div><h2 class="st-h">Pantau kapan saja</h2><p>Buka halaman cek status, lalu masukkan email pendaftaran dan kode pribadimu. Jangan bagikan kode ini ke orang lain.</p><div class="hero-buttons">${pb("Cek status pendaftaran", "publicPage(6)", "filled")}</div></div><p>Ada kendala? Hubungi pengurus ${region}.</p></div></div></div>`;
}
async function copyCode(btn) {
  try {
    await navigator.clipboard.writeText(receipt.code);
    btn.textContent = "Kode tersalin";
    $("codeNote").textContent = "Kode tersalin. Tempel di tempat yang aman.";
  } catch {
    $("codeNote").textContent = "Kode belum tersalin. Pilih kodenya, lalu salin manual.";
  }
}
function downloadReceipt() {
  const c = receipt,
    text = [
      "Bukti pendaftaran pengurus ISP",
      "",
      "Rekrutmen: " + c.title,
      "Regional: ISP " + regionName(c.region),
      "Posisi: " + positionText(c),
      "Email: " + c.email,
      "Dikirim: " + c.sent.toLocaleString("id-ID", { timeZone: "Asia/Jakarta", dateStyle: "long", timeStyle: "short" }) + " WIB",
      "Kode pribadi: " + c.code,
      "",
      "Cek status memakai email dan kode ini. Jangan bagikan kode ke orang lain.",
    ].map(inLang).join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  a.download = "Bukti-pendaftaran-ISP.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function trackPage() {
  $("landing").innerHTML = `<div class="st"><div class="st-top"><div class="h-in">
    <div class="st-lead"><h1>Cek status pendaftaran</h1><p>Lihat tahap seleksimu, jadwal wawancara, dan apa yang perlu kamu siapkan.</p></div>
    <div class="st-card"><form class="form" onsubmit="lookup(event)"><p>Versi simulasi. Isi email dan kode apa saja untuk melihat contoh hasilnya.</p><p id="trackIssue" role="alert" hidden></p>${field("Email pendaftaran", "email", "", "email", 'required autocomplete="email"')}<label>Kode pribadi<input name="code" required autocomplete="off" spellcheck="false" autocapitalize="characters" maxlength="80"><small>Kode lengkap dari halaman konfirmasi, contohnya JOG-015-30-K7MP. Huruf kecil dan tanda hubung tidak masalah.</small><small>Peserta event memakai kode tiket yang diawali EVT.</small></label><button class="primary">Lihat status</button></form></div>
  </div></div><div class="h-in st-help"><div><h2>Kode hilang?</h2><p>Kode tidak bisa dikirim ulang otomatis. Hubungi pengurus regional tempat kamu mendaftar.</p></div><div><h2>Belum mendaftar?</h2><p>Lihat regional yang sedang membuka pendaftaran.</p>${pb("Lihat rekrutmen " + ic(16, 16), "showRecruitment()", "text-action")}</div><div><h2>Mendaftar lebih dari sekali?</h2><p>Setiap pendaftaran punya kode sendiri. Pakai kode dari rekrutmen yang ingin kamu cek.</p></div></div></div>`;
}
async function lookup(event) {
  event.preventDefault();
  const f = event.target,
    btn = f.querySelector(".primary"),
    issue = $("trackIssue");
  btn.disabled = true;
  issue.hidden = true;
  try {
    const d = formValues(f);
    // Kode event diawali EVT, kode rekrutmen diawali kode regional.
    if (/^\s*evt/i.test(d.code)) return await openTicket(d);
    $("landing").innerHTML = statusPage(await api("status", d));
    scrollTo(0, 0);
  } catch (e) {
    issue.textContent =
      e.message === "Data tidak ditemukan."
        ? "Email dan kode tidak cocok. Periksa lagi keduanya, lalu coba sekali lagi."
        : e.message;
    issue.hidden = false;
    btn.disabled = false;
  }
}
function statusPage(c) {
  const region = "ISP " + esc(regionName(c.region)),
    [day, time] = (c.interview || "").split("T"),
    meet = day ? `${longDate(day)} pukul ${time.replace(":", ".")} WIB` : "";
  const todo = (title, text) => `<div><h2>${title}</h2><p>${text}</p></div>`;
  const wait = `<div><h2>Yang perlu kamu lakukan</h2><p class="st-big">Belum ada</p><p>Cukup pantau halaman ini.</p></div>`;
  const place = `<div><h2>Posisimu</h2><p class="st-big">${esc(c.position)}</p><p>Divisi ${esc(c.division)}, ${region}</p></div>`;
  const [heading, lead, card] = [
    ["Pendaftaranmu sudah masuk.", `Pengurus ${region} akan memeriksa CV dan jawabanmu.`, wait],
    ["Berkasmu sedang diperiksa.", `Pengurus ${region} sedang membaca CV dan jawabanmu.`, wait + todo("Kabar berikutnya", "Jika lolos, jam wawancaramu muncul di halaman ini.")],
    [
      "Kamu diundang wawancara.",
      "Berkasmu lolos seleksi administrasi.",
      `<div><h2>Jadwal wawancaramu</h2><p class="st-big">${day ? longDate(day) : "Menunggu jadwal"}</p>${day ? `<p>Pukul ${time.replace(":", ".")} WIB</p>` : ""}</div>` +
        todo("Yang perlu kamu lakukan", `Hadir sesuai jadwal. Jika waktunya tidak cocok, segera hubungi pengurus ${region}.`),
    ],
    ["Selamat, kamu diterima!", `Kamu terpilih sebagai calon pengurus ${region}.`, place + todo("Yang terjadi selanjutnya", "Pengurus regional akan mengonfirmasi keanggotaanmu. Jika batal bergabung, beri tahu mereka secepatnya.")],
    [
      "Kali ini kamu belum terpilih.",
      `Terima kasih sudah meluangkan waktu untuk mendaftar di ${region}.`,
      `<div><h2>Masih ada jalan lain</h2><p>Kamu tetap bisa mendaftar di rekrutmen lain, termasuk di regional berbeda.</p></div><div class="st-buttons">${pb("Lihat Open Recruitment", "showRecruitment()", "filled")}</div>`,
    ],
    ["Selamat bergabung!", `Kamu sudah tercatat sebagai pengurus ${region}.`, place],
  ][c.stage];
  const step = c.stage === 5 ? 5 : c.stage + 1;
  const events = {
    0: ["Pendaftaran diterima", `CV dan jawabanmu masuk ke ${region}.`],
    1: ["Berkas mulai diperiksa", "Pengurus regional memeriksa CV dan jawabanmu."],
    2: ["Lolos administrasi, wawancara dijadwalkan", meet ? `Jadwalmu ${meet}.` : ""],
    3: ["Diterima", `Kamu terpilih untuk posisi ${esc(positionText(c))}.`],
    4: ["Seleksi selesai", "Pendaftaranmu belum terpilih untuk posisi ini."],
    5: ["Bergabung sebagai pengurus", `Keanggotaanmu dikonfirmasi ${region}.`],
  };
  return `<div class="st"><div class="st-top"><div class="h-in"><div class="st-lead"><p class="st-step">${c.stage === 4 ? "Hasil seleksi" : `Tahap ${step} dari 5: ${stageLabels[c.stage]}`}</p>${c.stage === 4 ? "" : `<div class="st-bar" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<span class="${i <= step ? "on" : ""}"></span>`).join("")}</div>`}<h1>${heading}</h1><p>${lead}</p></div><div class="st-card">${card}</div></div></div>
  <div class="h-in st-body"><div class="st-main"><h2 class="st-h">Riwayat</h2><ol class="st-log">${[...c.log]
    .reverse()
    .map((r) => `<li><i>${ic(17, 15)}</i><span>${wib(r.stamp)}</span><h3>${events[r.stage][0]}</h3><p>${events[r.stage][1]}</p></li>`)
    .join("")}</ol></div><div class="st-side"><div><h2 class="st-h">Jadwal seleksi</h2>${factsHTML(scheduleRows(c.stages).map(([n, w]) => [n, w || "Sesuai jadwal regional"]))}</div><div><h2 class="st-h">Pendaftaranmu</h2>${factsHTML([
    ["Rekrutmen", c.title],
    ["Posisi", positionText(c)],
    ["Dikirim", wib(c.sent)],
  ])}<p style="margin-top:14px">Ada kendala? Hubungi pengurus ${region}.</p></div></div></div></div>`;
}
