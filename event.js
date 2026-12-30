// Pendaftaran event: formulir dan tiket peserta di website, serta daftar peserta dan buka akun sekuritas di dashboard.
const zoneOf = (r) => ({ Makassar: "WITA", Palopo: "WITA", Jepang: "waktu Jepang" })[regionName(r)] || "WIB";
const eventHours = (e) => (e.start ? e.start.replace(":", ".") + (e.end ? "–" + e.end.replace(":", ".") : "") + " " + zoneOf(e.region) : "");

/* Website publik */
let ticketNow = null;
const signupOf = (id) => site.signups.find((e) => e.report === id);
const signupState = (e) => (e.close < site.today ? "Pendaftaran ditutup" : e.quota && e.taken >= e.quota ? "Kuota penuh" : "");
function joinButton(o) {
  const e = signupOf(o.id);
  if (!e || o.day < site.today) return "";
  const shut = signupState(e);
  return `<div class="e-join"><small>${esc([eventHours(e), e.place].filter(Boolean).join(" · "))}</small>${shut ? `<span class="tag grey">${shut}</span>` : `<button type="button" class="portal-btn filled" aria-label="Daftar ${esc(o.t)}" onclick="openEvent(${o.id})">Daftar</button>`}</div>`;
}
function openEvent(id) {
  setHash("event/" + id);
  showEvent(id);
}
function publicPlace(title) {
  publicView = -1;
  peta?.stop();
  document.title = title + " · Investor Saham Pemula";
}
function showEvent(id) {
  const e = signupOf(id),
    o = site.agenda.find((x) => x.id === id),
    shut = o.day < site.today ? "Pendaftaran ditutup" : signupState(e);
  publicPlace(o.t);
  markPublicNav(5);
  $("landing").innerHTML = `<section class="public-inner apply-page">${pb("← Agenda regional", "showAgenda()", "text-action")}<h1>${esc(o.t)}</h1>${contoh()}
    ${factsHTML([
      ["Penyelenggara", "ISP " + regionName(e.region)],
      ["Tanggal", longDate(o.day)],
      ...(e.start ? [["Jam", eventHours(e)]] : []),
      ["Tempat", e.place],
      ["Pendaftaran sampai", humanDate(e.close)],
      ...(e.quota && !shut ? [["Kursi tersisa", String(e.quota - e.taken)]] : []),
    ])}
    ${e.note ? `<div class="info e-note"><b>Keterangan</b><div class="prose">${esc(e.note)}</div></div>` : ""}
    ${
      shut
        ? `<p class="e-shut"><b>${shut}</b></p>`
        : form(
            `<h2>Daftar sebagai peserta</h2><p class="hold">Versi simulasi. Isian hanya tersimpan di tab ini dan tidak dikirim, jadi jangan masukkan data asli.</p><input type="hidden" name="event" value="${id}">` +
              contacts({}) +
              '<label class="check"><input type="checkbox" name="consent" value="yes" required><span>' + (e.test ? "Saya setuju data ini dipakai ISP untuk pendaftaran, daftar hadir, dan hasil tes event." : "Saya setuju data ini dipakai ISP untuk pendaftaran dan daftar hadir event.") + " " + adultNote + "</span></label>" +
              policyLink() +
              (e.broker
                ? `<fieldset class="e-share"><legend>Buka akun di ${esc(e.broker)}, tidak wajib</legend><p>Kamu tetap bisa ikut tanpa membuka akun. Link pendaftarannya muncul setelah kamu mendaftar event.</p>${shareCheck(e.broker)}</fieldset>`
                : ""),
            "sendJoin",
            "Daftar event",
          )
    }
    <p>Sudah mendaftar? ${pb("Buka tiketmu", "publicPage(6)", "text-action")}</p></section>`;
  scrollTo(0, 0);
}
const shareCheck = (broker, on = false, fn = "") =>
  `<label class="check"><input type="checkbox" name="share" value="yes" ${on ? "checked" : ""} ${fn}><span>${esc(`Saya setuju ISP dan ${broker} saling mencocokkan nama, email, dan nomor WhatsApp saya untuk memastikan akun saya sudah dibuka.`)}</span></label>`;
async function sendJoin(f) {
  const d = formValues(f),
    t = await api("join", d);
  signupOf(t.report).taken++;
  ticketNow = { ...t, email: d.email.trim(), fresh: true };
  receipt = ticketNow;
  showTicket();
}
async function openTicket(d) {
  ticketNow = { ...(await api("ticket", d)), email: d.email, code: d.code };
  showTicket();
}
function showTicket() {
  publicPlace("Tiket event");
  markPublicNav(-1);
  $("landing").innerHTML = ticketPage(ticketNow);
  scrollTo(0, 0);
}
function ticketPage(t) {
  const region = "ISP " + esc(regionName(t.region));
  return `<div class="st"><div class="st-top"><div class="h-in">
    <div class="st-lead"><p class="st-step">${ic(17, 20)} ${t.present ? "Kehadiran tercatat" : "Terdaftar sebagai peserta"}</p><h1>${esc(t.t)}</h1><p>${esc([longDate(t.day), eventHours(t)].filter(Boolean).join(", "))}</p></div>
    <div class="st-card">${
      t.fresh
        ? `<h2>Kode tiket</h2><code class="st-code receipt">${esc(t.code)}</code><div class="st-buttons">${pb("Salin kode", "copyCode(this)", "filled")}${pb("Unduh tiket", "downloadTicket()", "outlined")}</div><p role="status" id="codeNote">Simpan kode ini. Kode hanya tampil sekali dan tidak dikirim lewat email.</p>`
        : `<div><h2>Nomor peserta</h2><p class="st-big">${esc(t.number)}</p><p>${esc(t.name)}</p></div>`
    }</div>
  </div></div>
  <div class="h-in st-body"><div class="st-main">${t.test ? `<div id="ticketTest">${testPanel(t)}</div>` : ""}${t.broker ? `<div id="ticketBroker">${brokerPanel(t)}</div>` : `<h2 class="st-h">Sampai jumpa di lokasi</h2><p>Sebutkan nama atau nomor pesertamu kepada panitia saat datang.</p>`}</div>
  <div class="st-side"><div><h2 class="st-h">Tiketmu</h2>${factsHTML([
    ["Nama", t.name],
    ["Nomor peserta", t.number],
    ["Penyelenggara", "ISP " + regionName(t.region)],
    ["Tempat", t.place],
  ])}</div>${t.note ? `<div><h2 class="st-h">Keterangan</h2><p class="prose">${esc(t.note)}</p></div>` : ""}<p>Ada kendala? Hubungi pengurus ${region}.</p></div></div></div>`;
}
function brokerPanel(t) {
  const b = esc(t.broker);
  const link = !t.link
    ? `<p>Link buka akun akan dibagikan panitia.</p>`
    : site.trial
      ? pb("Buka formulir sekuritas", "notify('Link ini contoh. Di situs sebenarnya tombol ini membuka formulir sekuritas.')", "filled")
      : `<a class="portal-btn filled" href="${esc(t.link)}" target="_blank" rel="noopener">Buka formulir sekuritas</a>`;
  return `<h2 class="st-h">Buka akun di ${b}</h2>
    <p>Buka akun tidak wajib untuk mengikuti event ini. KTP, nomor rekening, dan foto diri hanya diisi di formulir sekuritas. Jangan kirim data itu ke ISP.</p>
    ${
      t.confirmed
        ? `<p class="e-done">${ic(17, 18)} <b>Akunmu sudah dikonfirmasi ${b}.</b></p>`
        : t.claimed
          ? `<p class="e-done">${ic(17, 18)} <b>Kamu sudah menandai akunmu dibuka.</b></p><p>${t.share ? `Menunggu konfirmasi dari ${b}.` : "Centang persetujuan di bawah jika ingin panitia mencocokkannya dengan data sekuritas."}</p>${pb("Batalkan tanda", "updateTicket({claimed:false})", "text-action")}`
          : `<ol class="e-steps"><li><p>Isi formulir di situs atau aplikasi sekuritas.</p>${link}</li><li><p>Kembali ke tiket ini setelah selesai.</p>${pb("Saya sudah buka akun", "updateTicket({claimed:true})", "outlined")}</li></ol>`
    }
    <div class="e-share">${shareCheck(t.broker, t.share, 'onchange="updateTicket({share:this.checked})"')}</div><p role="alert" id="ticketIssue"></p>`;
}
async function updateTicket(d) {
  const { email, code, fresh } = ticketNow;
  try {
    ticketNow = { ...(await api("ticket", { email, code, ...d })), email, code, fresh };
    $("ticketBroker").innerHTML = brokerPanel(ticketNow);
  } catch (e) {
    $("ticketBroker").innerHTML = brokerPanel(ticketNow);
    $("ticketIssue").textContent = e.message;
  }
}
function downloadTicket() {
  const t = ticketNow,
    text = [
      "Tiket event ISP",
      "",
      "Event: " + t.t,
      "Tanggal: " + [longDate(t.day), eventHours(t)].filter(Boolean).join(", "),
      "Tempat: " + t.place,
      "Nama: " + t.name,
      "Email: " + t.email,
      "Kode tiket: " + t.code,
      "",
      "Buka tiket di halaman Cek status memakai email dan kode ini.",
    ].map(inLang).join("\r\n");
  saveFile(new Blob([text], { type: "text/plain" }), "Tiket-event-ISP.txt");
}

/* Dashboard */
let deskEvent = 0,
  deskRows = [],
  deskMode = 0,
  deskFind = "",
  brokerDraft = null;
const eventOf = (id) => ims.events.find((e) => e.report === id);
const canEditEvents = () => !national && job !== 2;
const attendeeText = (e) => (e ? e.total + (e.quota ? " / " + e.quota : "") : "—");
const signupLabel = (o, e) =>
  !e ? "" : !e.open ? badge("Pendaftaran ditutup", "grey") : e.close < ims.today ? badge("Pendaftaran selesai", "grey") : e.quota && e.total >= e.quota ? badge("Kuota penuh", "tone3") : badge("Pendaftaran dibuka", "green");
function eventButton(o) {
  const e = eventOf(o.id);
  if (!canEditEvents()) return "";
  if (e) return `<button class="link" aria-label="Peserta ${esc(o.t)}" onclick="openDesk(${o.id})">Peserta</button>`;
  return o.detail >= ims.today ? `<button class="link" aria-label="Buka pendaftaran ${esc(o.t)}" onclick="signupForm(${o.id})">Buka pendaftaran</button>` : "";
}
function eventsPage() {
  if (national) return nationalEvents();
  if (deskEvent && canEditEvents() && eventOf(deskEvent)) return showDesk();
  deskEvent = 0;
  $("panel").innerHTML = legacy(3);
}
function openDesk(id) {
  deskEvent = id;
  deskRows = [];
  deskMode = 0;
  deskFind = "";
  dash(3);
}
function closeDesk() {
  deskEvent = 0;
  dash(3);
}
function signupForm(id) {
  const o = localRows.find((x) => x.id === id),
    e = eventOf(id) || { open: 1, close: o.detail };
  wideModal(
    "Pendaftaran · " + esc(o.t),
    form(
      field("", "id", id, "hidden") +
        selectField("Pendaftaran", "open", opt(1, "Dibuka di website", e.open) + opt(0, "Ditutup", e.open)) +
        field("Tempat", "place", e.place, "text", 'required maxlength="200" placeholder="Contoh: Aula kampus, atau Zoom"') +
        '<div class="pair">' +
        field(`Jam mulai (${zoneOf(bIndex)})`, "start", e.start, "time", "") +
        field("Jam selesai", "end", e.end, "time", "") +
        field("Pendaftaran sampai", "close", e.close, "date", `required max="${o.detail}"`) +
        field("Kuota, kosongkan jika tanpa batas", "quota", e.quota, "number", 'min="1" max="100000"') +
        "</div>" +
        area("Keterangan untuk peserta, boleh dikosongkan", "note", e.note || "", 'maxlength="1000"') +
        selectField("Tes sebelum dan sesudah kelas", "test", opt("", "Tanpa tes", e.test) + ims.tests.map((t) => opt(t.id, t.name + ", " + t.count + " soal", e.test)).join("")) +
        `<small>Peserta mengerjakannya di tiket. Hasilnya masuk ke rekap dampak nasional tanpa nama.</small>` +
        `<h3>Buka akun sekuritas, jika ada</h3><p>Peserta melihat linknya di tiket setelah mendaftar. Mintalah link khusus event ini ke sekuritas supaya datanya tidak tercampur.</p>` +
        field("Nama sekuritas", "broker", e.broker, "text", 'maxlength="80" list="brokers" placeholder="Kosongkan jika tidak bekerja sama"') +
        `<datalist id="brokers">${ispStrategic.map(([n]) => opt(n, n)).join("")}</datalist>` +
        field("Link buka akun", "link", e.link, "url", 'maxlength="400" placeholder="https://…"'),
      "saveSignup",
    ),
  );
}
async function saveSignup(f) {
  const { id, ...d } = formValues(f);
  await api("events/" + id, d);
  await load();
  if (deskEvent !== +id) openDesk(+id);
  else dash(3);
  notify("Pendaftaran tersimpan");
}
function showDesk() {
  const id = deskEvent,
    o = localRows.find((x) => x.id === id);
  setHeading(o.t, "");
  $("actions").innerHTML = action("← Semua kegiatan", "closeDesk()") + action("Atur pendaftaran", `signupForm(${id})`) + action(ic(15) + "Unduh peserta", "exportForm()", "primary");
  $("panel").innerHTML = '<div id="deskTop"></div><div id="deskList"><p>Memuat peserta…</p></div>';
  deskTop();
  attempt(async () => {
    const { rows } = await api(`events/${id}/attendees`);
    if (deskEvent !== id || !$("deskList")) return;
    deskRows = rows;
    drawDesk();
  });
}
const publicLink = (id) => location.origin + location.pathname + "#event/" + id;
function deskTop() {
  const e = eventOf(deskEvent),
    o = localRows.find((x) => x.id === deskEvent),
    n = (k) => sum(deskRows.map((r) => +!!r[k])),
    total = deskRows.length,
    opened = deskRows.filter((r) => r.claimed || r.confirmed).length;
  $("subheading").textContent = [longDate(o.detail), eventHours(e), e.place].filter(Boolean).join(" · ");
  $("deskTop").innerHTML =
    `<div class="row wrap filters">${signupLabel(o, e)}${e.open ? action(ic(7, 16) + "Salin link pendaftaran", "copyEventLink()") : ""}<span class="muted">Pendaftaran sampai ${humanDate(e.close)}</span></div>` +
    numsHTML([
      ["Pendaftar", total + (e.quota ? ` / ${e.quota}` : ""), e.quota ? Math.max(0, e.quota - total) + " kursi tersisa" : "Tanpa batas kuota"],
      ["Hadir", n("present"), total ? rate(n("present"), total) + " dari pendaftar" : "Belum ada pendaftar"],
      ...(e.broker
        ? [
            ["Mengaku sudah buka akun", opened, total ? rate(opened, total) + " dari pendaftar" : "Diisi peserta di tiketnya"],
            ["Terkonfirmasi sekuritas", n("confirmed"), "Cocok dengan data " + esc(e.broker)],
          ]
        : []),
    ]);
}
async function copyEventLink() {
  const link = publicLink(deskEvent);
  try {
    await navigator.clipboard.writeText(link);
    notify("Link pendaftaran tersalin");
  } catch {
    modal("Link pendaftaran", `<label>Salin link ini<input readonly value="${esc(link)}" onfocus="this.select()"></label>`);
  }
}
const deskModes = () => ["Semua", "Belum hadir", "Hadir", ...(eventOf(deskEvent).broker ? ["Mengaku, belum terkonfirmasi", "Terkonfirmasi"] : [])];
function drawDesk() {
  const e = eventOf(deskEvent);
  deskTop();
  $("deskList").innerHTML =
    (e.test ? testBox() : "") +
    `<div class="card table"><div class="spread bar"><h2>Peserta</h2><div class="row wrap chipset" id="deskModes" role="group" aria-label="Saring peserta"></div><div class="search">${ic(14)}<input type="search" aria-label="Cari peserta" placeholder="Nama, nomor, atau kontak" value="${esc(deskFind)}" oninput="deskFind=this.value;deskTable()"></div></div><div class="scroll"><table><thead><tr>${["No.", "Peserta", "Kontak", "Kehadiran", ...(e.test ? ["Tes"] : []), ...(e.broker ? ["Buka akun"] : []), ""].map((t) => `<th>${t}</th>`).join("")}</tr></thead><tbody id="deskBody"></tbody></table></div></div>` +
    (e.broker
      ? boxHTML(
          "Data dari " + esc(e.broker),
          `<p>Unduh daftar peserta yang setuju datanya dibagikan, lalu kirim ke sekuritas. Setelah sekuritas mengembalikan daftar akun yang berhasil, impor di sini untuk mencocokkannya. ${deskRows.filter((r) => r.share).length} dari ${deskRows.length} peserta sudah setuju.</p><div class="row wrap">${action(ic(15) + "Unduh untuk sekuritas", "attempt(()=>exportAttendees(true))")}${action("Impor data sekuritas", "brokerImport()", "primary")}</div>`,
        )
      : "");
  deskTable();
}
function deskTable() {
  const e = eventOf(deskEvent),
    q = deskFind.trim().toLowerCase(),
    test = [() => true, (r) => !r.present, (r) => r.present, (r) => r.claimed && !r.confirmed, (r) => r.confirmed][deskMode],
    rows = deskRows.filter((r) => test(r) && `${String(r.number).padStart(3, "0")} ${r.name} ${r.email} ${r.phone} 0${r.phone.replace(/^62/, "")} ${r.institution}`.toLowerCase().includes(q));
  $("deskModes").innerHTML = deskModes().map((t, i) => `<button aria-pressed="${i === deskMode}" onclick="deskMode=${i};deskTable()">${t}</button>`).join("");
  const account = (r) =>
    r.confirmed
      ? badge("Terkonfirmasi", "green") + `<button class="link" aria-label="Batalkan konfirmasi ${esc(r.name)}" onclick="mark('confirmed',false,[${r.id}])">Batalkan</button>`
      : (r.claimed ? badge("Mengaku sudah", "tone1") : badge("Belum", "grey")) +
        (r.share ? `<button class="link" aria-label="Konfirmasi akun ${esc(r.name)}" onclick="mark('confirmed',true,[${r.id}])">Konfirmasi</button>` : "<small>Belum setuju berbagi data</small>");
  $("deskBody").innerHTML =
    rows
      .map((r) =>
        tr([
          String(r.number).padStart(3, "0"),
          `<b class="wrapped">${esc(r.name)}</b><small>${esc(r.institution)}</small>`,
          `${esc(r.email)}<small>+${esc(r.phone)}</small>`,
          `<button class="${r.present ? "here" : ""}" aria-pressed="${!!r.present}" aria-label="Hadir: ${esc(r.name)}" onclick="mark('present',${!r.present},[${r.id}])">${r.present ? ic(17, 15) + "Hadir" : "Tandai hadir"}</button>`,
          ...(e.test ? [[r.pre, r.post].map((v) => (v === null ? "—" : v)).join(" → ") + `<small>dari ${testOf(e.test).count} soal</small>`] : []),
          ...(e.broker ? [`<div class="e-account">${account(r)}</div>`] : []),
          `<button class="link" aria-label="Hapus ${esc(r.name)}" onclick="dropAttendee(${r.id})">Hapus</button>`,
        ]),
      )
      .join("") || `<tr><td colspan="7">${deskRows.length ? "Tidak ada peserta yang cocok." : "Belum ada pendaftar. Bagikan link pendaftarannya."}</td></tr>`;
}
// Dicatat per peserta tanpa memuat ulang halaman, supaya daftar tidak melompat saat mencatat kehadiran.
function mark(key, on, ids) {
  const id = deskEvent;
  return attempt(async () => {
    await api(`events/${id}/attendees`, { key, on, ids });
    deskRows.forEach((r) => ids.includes(r.id) && (r[key] = +on));
    countDesk();
    if ($("deskBody")) {
      deskTop();
      deskTable();
    }
  });
}
// Angka di daftar kegiatan mengikuti daftar peserta yang sedang dibuka.
function countDesk() {
  const n = (k) => deskRows.filter((r) => r[k]).length;
  Object.assign(eventOf(deskEvent), { total: deskRows.length, present: n("present"), confirmed: n("confirmed"), share: n("share"), claimed: deskRows.filter((r) => r.claimed || r.confirmed).length, ...testCounts(deskRows) });
}
function dropAttendee(id) {
  const r = deskRows.find((x) => x.id === id);
  if (!confirm(`Hapus ${r.name} dari daftar peserta? Data dan tiketnya tidak bisa dikembalikan.`)) return;
  attempt(async () => {
    await api(`events/${deskEvent}/attendees/delete`, { id });
    deskRows = deskRows.filter((x) => x.id !== id);
    countDesk();
    drawDesk();
    notify("Peserta dihapus");
  });
}

/* Unduh dan impor */
function exportForm() {
  const e = eventOf(deskEvent),
    agreed = deskRows.filter((r) => r.share).length;
  modal(
    "Unduh peserta",
    `<p>Daftar lengkap berisi kontak semua peserta, untuk panitia.</p>${action(ic(15) + "Daftar lengkap (Excel)", "attempt(()=>exportAttendees(false))", "primary")}` +
      (e.broker ? `<p>Untuk ${esc(e.broker)}, pakai berkas ini. Isinya hanya ${agreed} peserta yang setuju datanya dibagikan.</p>${action(ic(15) + "Untuk sekuritas (Excel)", "attempt(()=>exportAttendees(true))")}` : ""),
  );
}
async function exportAttendees(forBroker) {
  const e = eventOf(deskEvent),
    o = localRows.find((x) => x.id === deskEvent),
    rows = deskRows.filter((r) => !forBroker || r.share);
  if (!rows.length) throw Error(forBroker ? "Belum ada peserta yang setuju datanya dibagikan." : "Belum ada peserta.");
  const heads = forBroker
    ? ["Nama", "Email", "WhatsApp", "Status pembukaan akun"]
    : ["No.", "Nama", "Email", "WhatsApp", "Institusi atau pekerjaan", "Mendaftar (WIB)", "Hadir", ...(e.broker ? ["Mengaku buka akun", "Terkonfirmasi sekuritas", "Setuju berbagi data"] : []), ...(e.test ? ["Benar sebelum kelas", "Benar sesudah kelas"] : [])];
  const yes = (v) => (v ? "Ya" : "Tidak"),
    cells = (r) =>
      forBroker
        ? [r.name, r.email, "+" + r.phone, ""]
        : [r.number, r.name, r.email, "+" + r.phone, r.institution, stamp(r.stamp), yes(r.present), ...(e.broker ? [yes(r.claimed), yes(r.confirmed), yes(r.share)] : []), ...(e.test ? [r.pre ?? "", r.post ?? ""] : [])];
  await api(`events/${deskEvent}/export`, { kind: forBroker ? "sekuritas" : "lengkap" });
  const last = 4 + rows.length;
  saveFile(
    bookFile([
      {
        name: "Peserta",
        freeze: 4,
        filter: `A4:${colName(heads.length - 1)}${last}`,
        widths: forBroker ? [32, 34, 20, 26] : [7, 30, 34, 20, 28, 22, 10, 20, 24, 20, 20, 20].slice(0, heads.length),
        rows: [
          [[`${o.t} · ISP ${regionName(bIndex)}`, xs.title]],
          [[forBroker ? `${humanDate(o.detail)}. Untuk ${e.broker}: isi kolom Status pembukaan akun dengan Berhasil atau Belum, lalu kirim kembali ke ISP.` : `${humanDate(o.detail)}. ${rows.length} peserta. Diunduh ${humanDate(ims.today)}. Berisi data pribadi, simpan dengan aman.`, xs.note]],
          [],
          heads.map((t) => [t, xs.head]),
          ...rows.map((r) => cells(r).map((v) => [v, typeof v === "number" ? xs.count : xs.text])),
        ],
      },
    ]),
    `Peserta-${o.t.replace(/[^\w]+/g, "-").slice(0, 50)}${forBroker ? "-untuk-sekuritas" : ""}-${o.detail}.xlsx`,
  );
}
function brokerImport() {
  brokerDraft = null;
  const e = eventOf(deskEvent);
  wideModal(
    "Impor data " + esc(e.broker),
    `<p class="hold">Versi simulasi. Berkas hanya dibaca di browser ini dan hasilnya hilang saat halaman dimuat ulang.</p><p>Pilih berkas dari sekuritas. Berkasnya perlu kolom email atau nomor HP. Kolom status dipakai jika ada.</p><p>Berkas dibaca di browser ini saja. KTP, rekening, dan kolom lain diabaikan. Yang disimpan hanya tanda terkonfirmasi pada peserta yang cocok.</p><label>Berkas Excel (.xlsx) atau CSV, hingga 2 MB<input type="file" id="brokerFile" ${fileFilter(".xlsx,.csv")} onclick="this.value=''" onchange="attempt(()=>readBroker(this))"></label><div id="brokerPreview" aria-live="polite"></div>`,
  );
}
async function readBroker(input) {
  $("issue")?.remove();
  $("brokerPreview").innerHTML = "";
  brokerDraft = null;
  const file = input.files[0];
  if (!file) return;
  if (file.size > 2e6) throw Error("Berkas lebih dari 2 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  let sheets;
  try {
    sheets = /\.csv$/i.test(file.name) ? [{ rows: readCSV(new TextDecoder().decode(bytes)) }] : await readXLSX(bytes);
  } catch {
    throw Error("Berkas tidak bisa dibaca. Simpan ulang sebagai .xlsx atau .csv, lalu coba lagi.");
  }
  brokerDraft = findBrokerRows(sheets);
  previewBroker();
}
const brokerHeads = { email: /e-?mail/, phone: /whats ?app|^(no\.?|nomor)? ?wa$|\bhp\b|handphone|ponsel|telepon|telp|phone|mobile|seluler/, status: /status/, name: /nama|^name$|full name/ };
const doneWords = ["berhasil", "sukses", "success", "aktif", "active", "approved", "disetujui", "selesai", "completed", "complete", "opened", "terkonfirmasi", "sudah", "sudah buka akun", "ya", "yes", "done"];
function plainPhone(v) {
  let s = cellText(v).replace(/[\s()+.-]/g, "");
  if (s.startsWith("0")) s = "62" + s.slice(1);
  return s.startsWith("8") ? "62" + s : s;
}
function findBrokerRows(sheets) {
  for (const s of sheets)
    for (let n = 0; n < Math.min(15, s.rows.length); n++) {
      const heads = Array.from(s.rows[n] || [], (v) => cellText(v).toLowerCase()),
        short = (h) => h.length <= 60,
        at = Object.fromEntries(Object.entries(brokerHeads).map(([k, re]) => [k, heads.findIndex((h) => short(h) && re.test(h))]));
      if (at.email < 0 && at.phone < 0) continue;
      const get = (row, k) => (at[k] < 0 ? "" : cellText(row[at[k]])),
        rows = s.rows
          .slice(n + 1)
          .map((row, j) => ({ line: n + 2 + j, email: get(row, "email").toLowerCase(), phone: plainPhone(get(row, "phone")), status: get(row, "status"), name: get(row, "name") }))
          .filter((r) => r.email || r.phone);
      if (!rows.length) throw Error("Berkas belum berisi data nasabah.");
      const statuses = at.status < 0 ? null : new Map([...new Set(rows.map((r) => r.status))].map((v) => [v, doneWords.includes(v.toLowerCase())]));
      return { rows, statuses };
    }
  throw Error("Kolom email atau nomor HP tidak ditemukan. Periksa judul kolomnya.");
}
function matchBroker({ rows, statuses }) {
  const out = { ready: [], already: [], refused: [], clash: [], unknown: [], waiting: 0 },
    seen = new Set();
  for (const r of rows) {
    if (statuses && !statuses.get(r.status)) {
      out.waiting++;
      continue;
    }
    const hits = deskRows.filter((p) => (r.email && p.email.toLowerCase() === r.email) || (r.phone && p.phone === r.phone));
    if (!hits.length) out.unknown.push(r);
    else if (hits.length > 1) out.clash.push(r);
    else if (!seen.has(hits[0].id)) {
      seen.add(hits[0].id);
      (hits[0].confirmed ? out.already : hits[0].share ? out.ready : out.refused).push(hits[0]);
    }
  }
  return out;
}
function previewBroker() {
  const d = brokerDraft,
    m = matchBroker(d),
    some = (list, text) => `<ul>${list.slice(0, 10).map((x) => `<li>${esc(text(x))}</li>`).join("")}</ul>${list.length > 10 ? `dan ${list.length - 10} lainnya` : ""}`,
    line = (r) => `Baris ${r.line}: ${r.name || r.email || "+" + r.phone}`;
  $("brokerPreview").innerHTML =
    (d.statuses
      ? `<fieldset class="e-status"><legend>Status mana yang berarti akun sudah dibuka?</legend>${[...d.statuses].map(([v, on], i) => `<label class="check"><input type="checkbox" ${on ? "checked" : ""} onchange="setBrokerStatus(${i},this.checked)"><span>${v ? esc(v) : "Kosong"} (${d.rows.filter((r) => r.status === v).length} baris)</span></label>`).join("")}</fieldset>`
      : '<p class="hold">Berkas ini tidak punya kolom status, jadi semua barisnya dianggap sudah membuka akun.</p>') +
    `<h3>Hasil pencocokan</h3><ul><li><b>${m.ready.length}</b> peserta cocok dan siap dikonfirmasi</li>${m.already.length ? `<li><b>${m.already.length}</b> sudah terkonfirmasi sebelumnya</li>` : ""}${m.waiting ? `<li><b>${m.waiting}</b> baris belum berhasil menurut statusnya</li>` : ""}</ul>` +
    (m.ready.length ? some(m.ready, (p) => p.name) : "") +
    (m.refused.length ? `<div class="hold"><b>${m.refused.length} peserta cocok, tetapi belum setuju datanya dibagikan. Mereka dilewati.</b>${some(m.refused, (p) => p.name)}Peserta bisa menyetujuinya sendiri di halaman tiket.</div>` : "") +
    (m.clash.length ? `<div class="hold"><b>${m.clash.length} baris cocok dengan dua peserta berbeda. Periksa manual.</b>${some(m.clash, line)}</div>` : "") +
    (m.unknown.length ? `<div class="hold"><b>${m.unknown.length} baris tidak ada di daftar peserta event ini</b>${some(m.unknown, line)}Mungkin mereka memakai email dan nomor yang berbeda.</div>` : "") +
    `<button class="primary" ${m.ready.length ? "" : "disabled"} onclick="saveBroker(this)">Konfirmasi ${m.ready.length} peserta</button>`;
}
function setBrokerStatus(i, on) {
  brokerDraft.statuses.set([...brokerDraft.statuses.keys()][i], on);
  previewBroker();
}
function saveBroker(btn) {
  btn.disabled = true;
  $("issue")?.remove();
  const ids = matchBroker(brokerDraft).ready.map((p) => p.id);
  attempt(async () => {
    await api(`events/${deskEvent}/attendees`, { key: "confirmed", on: true, ids });
    deskRows.forEach((r) => ids.includes(r.id) && (r.confirmed = 1));
    countDesk();
    box.close();
    drawDesk();
    notify(ids.length + " akun terkonfirmasi");
  }).finally(() => (btn.disabled = false));
}

/* Nasional: hanya jumlah, tanpa nama dan kontak peserta. */
function nationalEvents() {
  const rows = ims.events.map((e) => ({ ...e, o: localRows.find((x) => x.id === e.report) })).sort((a, b) => b.o.detail.localeCompare(a.o.detail)),
    total = (k, list = rows) => sum(list.map((e) => e[k])),
    brokers = [...new Set(rows.map((e) => e.broker).filter(Boolean))].sort();
  setHeading("Kegiatan", "Pendaftaran event dan buka akun dari semua regional");
  const num = (list) => list.map((v) => `<td class="num">${v}</td>`).join("");
  const grid = (title, heads, body) =>
    `<div class="card table"><div class="spread bar"><h2>${title}</h2></div><div class="scroll"><table><thead><tr>${heads.map(([t, n]) => `<th${n ? ' class="num"' : ""}>${t}</th>`).join("")}</tr></thead><tbody>${body || `<tr><td colspan="${heads.length}">Belum ada event dengan pendaftaran.</td></tr>`}</tbody></table></div></div>`;
  const counts = [["Pendaftar", 1], ["Hadir", 1], ["Mengaku buka akun", 1], ["Terkonfirmasi", 1]],
    keys = ["total", "present", "claimed", "confirmed"];
  $("panel").innerHTML =
    numsHTML([
      ["Event dengan pendaftaran", rows.length, rows.filter((e) => e.open && e.close >= ims.today).length + " sedang dibuka"],
      ["Pendaftar", fmt(total("total")), fmt(total("present")) + " tercatat hadir"],
      ["Mengaku sudah buka akun", fmt(total("claimed")), "Diisi peserta"],
      ["Terkonfirmasi sekuritas", fmt(total("confirmed")), "Cocok dengan data sekuritas"],
    ]) +
    grid("Per sekuritas", [["Sekuritas"], ["Event", 1], ...counts], brokers.map((b) => ((list) => `<tr><td><b>${esc(b)}</b></td>${num([list.length, ...keys.map((k) => total(k, list))])}</tr>`)(rows.filter((e) => e.broker === b))).join("")) +
    grid(
      "Per event",
      [["Tanggal"], ["Regional"], ["Kegiatan"], ["Sekuritas"], ...counts],
      rows.map((e) => `<tr><td>${humanDate(e.o.detail)}</td><td>${esc(regionName(e.region))}</td><td><b class="wrapped">${esc(e.o.t)}</b></td><td>${esc(e.broker || "—")}</td>${num([attendeeText(e), e.present, ...(e.broker ? [e.claimed, e.confirmed] : ["—", "—"])])}</tr>`).join(""),
    ) +
    "<p>Nama dan kontak peserta hanya bisa dibuka ketua dan sekretaris regional penyelenggara.</p>";
}
