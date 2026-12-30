// Kegiatan, artikel, kas, dan persetujuan.
const rolesB = ["Ketua", "Sekretaris", "Bendahara"];
let bIndex,
  job,
  sectionB = 0,
  localRows = [],
  reportFilter = "";
const modules = [
  "Ringkasan",
  "Arsip pengurus",
  "Anggota",
  "Kegiatan",
  "Artikel",
  "Keuangan",
  "KPI Regional",
  "Afiliasi ISCA",
  "Open Recruitment",
  "Periode & struktur",
  "Audit log",
  "Akun pengurus",
  "Laporan BPH",
];
const stateTones = {
  "Menunggu ketua": "tone3",
  "Menunggu nasional": "tone1",
  Disetujui: "green",
  Ditolak: "red",
  Dibatalkan: "grey",
  Tercatat: "grey",
};
const stateBadge = (o) => badge(o.k === 4 && o.state === "Disetujui" ? "Terbit" : o.state, stateTones[o.state]);
const myRows = (k) => localRows.filter((x) => x.i === bIndex && x.k === k),
  myStaff = () => people.filter((o) => o.i === bIndex);
const cashTotal = (r = bIndex) => ims.cash.find((x) => x.region === r)?.total || 0;
const signed = (v) => (v > 0 ? "+ " : "− ") + rp(Math.abs(v));
const canDecide = (o) =>
  o.author !== ims.user &&
  (national ? o.state === "Menunggu nasional" : job === 0 && o.state === "Menunggu ketua");
// Pengajuan yang menunggu keputusan akun ini, untuk penanda angka di menu.
const waitingFor = (k) =>
  ![4, 5, 12].includes(k) ? [] : localRows.filter((o) => canDecide(o) && (k === 12 || o.k === k));
const rowDate = (o) =>
  o.k === 3 ? humanDate(o.detail) : o.day ? humanDate(o.day) : o.stamp ? stamp(o.stamp).split(",")[0] : "—";
const detailButton = (o) =>
  `<button class="link" aria-label="${canDecide(o) ? "Tinjau" : "Detail"} ${esc(o.t)}" onclick="reviewB(${o.id})">${canDecide(o) ? "Tinjau" : "Detail"}</button>`;
const filterChips = (states) =>
  `<div class="row wrap chipset" role="group" aria-label="Saring status">${["", ...states]
    .map((s) => `<button aria-pressed="${s === reportFilter}" onclick="reportFilter='${s}';dash(sectionB)">${s || "Semua"}</button>`)
    .join("")}</div>`;
const filtered = (rows) => rows.filter((o) => !reportFilter || o.state === reportFilter);

function legacy(k) {
  if (k === 1)
    return (
      table(
        "Arsip formulir · 16 Desember 2026",
        ["Nama / inisial", "Jabatan", "Divisi", "Bergabung"],
        myStaff().map((o) => tr([esc(o.name), esc(o.s), esc(o.t || "—"), o.y || "Cek isian"])),
      ) + "<p>Arsip terpisah dari daftar anggota IMS.</p>"
    );
  if (ims.sim && k === 6) return kpiPage();
  if (ims.sim && k === 7) return iscaPage();
  if (k === 6 || k === 7)
    return `<div class="card notice"><h2>${k === 6 ? "Belum ada penilaian nasional" : "Belum ada transaksi ISCA"}</h2><p>${k === 6 ? "Penilaian menunggu evaluasi nasional." : "Komisi dan pencairan akan ditampilkan setelah integrasi ISCA tersedia."}</p></div>`;
  if (job !== 2)
    $("actions").innerHTML = action(ic(13) + (k === 3 ? "Catat kegiatan" : "Tulis artikel"), "newB(" + k + ")", "primary");
  if (k === 3) {
    const rows = myRows(3).sort((a, b) => b.detail.localeCompare(a.detail));
    return table(rows.length + " kegiatan", ["Tanggal", "Kegiatan", "Status"], rows.map((o) => tr([humanDate(o.detail), esc(o.t), o.detail >= ims.today ? badge("Akan datang", "tone1") : badge("Selesai", "grey")])));
  }
  return articleTable();
}
const nextStep = (o) =>
  ({
    "Menunggu ketua": "Menunggu tinjauan ketua",
    "Menunggu nasional": "Sudah disetujui ketua, menunggu nasional",
    Disetujui: "Sudah terbit di website",
    Ditolak: "Alasan: " + (o.reason || "tidak dicatat"),
  })[o.state];
function articleTable() {
  return table(
    "Artikel yang diajukan",
    ["Judul", "Status", "Langkah berikutnya", ""],
    filtered(myRows(4)).map((o) => tr([`<b>${esc(o.t)}</b>`, stateBadge(o), `<span class="wrapped">${esc(nextStep(o))}</span>`, detailButton(o)])),
    filterChips(["Menunggu ketua", "Menunggu nasional", "Ditolak", "Disetujui"]),
  );
}
// Contoh tampilan KPI dan ISCA. Datanya hanya dikirim server di mode simulasi.
const simNote = '<p class="hold">Contoh tampilan. Penilaian sebenarnya belum bisa diisi.</p>';
const kpiScore = (o) => Math.round(o.rows.reduce((a, [, target, real]) => a + Math.min(1, real / target), 0) / o.rows.length * 100);
const kpiTone = (n) => (n >= 80 ? "green" : n >= 60 ? "tone3" : "red");
const kpiBar = (n) => `<div class="k-bar"><i class="${kpiTone(n)}" style="width:${Math.min(100, n)}%"></i></div>`;
function kpiPage() {
  if (national)
    return (
      simNote +
      table(
        "Nilai KPI kuartal ini",
        ["Regional", "Nilai", "", ...ims.sim.kpi[0].rows.map(([n]) => n)],
        ims.sim.kpi
          .map((o) => [kpiScore(o), o])
          .sort((a, b) => b[0] - a[0])
          .map(([n, o]) => tr([`<b>${esc(regionName(o.region))}</b>`, badge(n, kpiTone(n)), kpiBar(n), ...o.rows.map(([, t, r]) => `${r}/${t}`)])),
      )
    );
  const o = ims.sim.kpi[0],
    n = kpiScore(o);
  return (
    simNote +
    `<div class="d-cols k-cols">${boxHTML("Nilai kuartal ini", `<p class="k-score">${n}<small>/100</small></p>${kpiBar(n)}<p>${n >= 80 ? "Target kuartal tercapai." : "Belum mencapai target 80."}</p>`)}${boxHTML(
      "Rincian",
      `<ul class="d-list">${o.rows
        .map(([name, target, real]) => `<li><div><b>${name}</b><span>${real} dari target ${target}</span>${kpiBar((real / target) * 100)}</div></li>`)
        .join("")}</ul>`,
    )}</div>`
  );
}
function iscaPage() {
  const rows = ims.sim.isca,
    sum = (s) => rows.filter((o) => o.state === s).reduce((a, o) => a + o.fee, 0);
  return (
    simNote +
    numsHTML([
      ["Peserta dari regional", rows.length, "Tiga bulan terakhir"],
      ["Komisi menunggu", rp(sum("Menunggu")), "Belum dicairkan"],
      ["Komisi cair", rp(sum("Cair")), "Sudah masuk kas"],
    ]) +
    table("Transaksi afiliasi", ["Tanggal", "Peserta", "Kelas", "Komisi", "Status"], rows.map((o) => tr([humanDate(o.day), esc(o.name), esc(o.course), rp(o.fee), badge(o.state, o.state === "Cair" ? "green" : "tone3")])))
  );
}
function newB(k, sign = 1) {
  const label = k === 3 ? "Nama kegiatan" : k === 4 ? "Judul artikel" : "Keterangan";
  modal(
    k === 5 ? (sign > 0 ? "Catat pemasukan" : "Catat pengeluaran") : modules[k] + " · " + esc(regionName(bIndex)),
    form(
      field("", "k", k, "hidden") +
        field(label, "t", "", "text", 'required maxlength="100"') +
        (k === 5
          ? field("", "sign", sign, "hidden") +
            '<div class="pair">' +
            field("Jumlah (Rp)", "amount", "", "number", `required min="1" max="1000000000" oninput="cashHint(this.value,${sign})"`) +
            field("Tanggal", "day", ims.today, "date", `required max="${ims.today}"`) +
            `</div><p id="cashHint">Saldo sekarang ${rp(cashTotal())}</p>`
          : k === 4
            ? area("Isi artikel", "detail", "", 'required maxlength="8000"')
            : field("Tanggal", "detail", "", "date") + "<p>Kegiatan ini tampil di halaman Kegiatan website publik.</p>"),
      "saveB",
      k === 5 || (k === 4 && job) ? "Ajukan ke ketua" : k === 4 ? "Ajukan ke nasional" : "Simpan",
    ),
  );
}
function cashHint(amount, sign) {
  const left = cashTotal() + sign * (+amount || 0);
  $("cashHint").textContent =
    left < 0
      ? `Melebihi saldo sebesar ${rp(-left)}. Ketua belum bisa menyetujuinya sebelum kas cukup.`
      : `Saldo menjadi ${rp(left)} jika disetujui`;
}
async function saveB(f) {
  await change("reports", formValues(f), "Tersimpan");
}
function reviewB(id) {
  const o = localRows.find((x) => x.id === id);
  if (!o) return;
  const left = cashTotal(o.i) + o.v,
    short = o.k === 5 && o.v < 0 && left < 0;
  modal(
    esc(o.t),
    `<div class="row wrap">${stateBadge(o)}<span class="muted">ISP ${esc(regionName(o.i))} · ${rowDate(o)}${o.k === 5 ? " · " + cashSource(o) : ""} · ${esc(o.author)}</span></div>` +
      (o.k === 5 ? `<p class="big">${signed(o.v)}</p>` : o.k === 4 ? `<div class="prose">${esc(o.detail)}</div>` : "") +
      (o.reason ? `<div class="info"><b>Alasan ${o.state === "Dibatalkan" ? "pembatalan" : "penolakan"}</b><p>${esc(o.reason)}</p></div>` : "") +
      (national && o.batch && o.state === "Disetujui"
        ? action(o.batch.startsWith("Impor") ? "Batalkan seluruh impor ini" : "Batalkan transaksi", `voidForm(${o.id})`)
        : "") +
      (canDecide(o)
        ? (short ? `<p class="hold">Kas kurang ${rp(-left)}, jadi pengeluaran ini ditahan dulu.</p>` : "") +
          `<button class="primary" id="yesB" ${short ? "disabled" : ""} onclick="attempt(()=>decide(${id},true))">Setujui</button>` +
          `<label>Alasan, wajib jika ditolak<textarea id="reasonB" maxlength="500" oninput="noB.disabled=!this.value.trim()"></textarea></label>` +
          `<button id="noB" disabled onclick="attempt(()=>decide(${id},false))">Tolak</button>`
        : ""),
  );
}
async function decide(id, approve) {
  await change("reports/" + id, { approve, reason: $("reasonB")?.value || "" }, approve ? "Disetujui" : "Ditolak, alasan dikirim ke pengaju");
}
function nationalReports() {
  $("panel").innerHTML = table(
    "Semua pengajuan",
    ["Tanggal", "Regional", "Jenis", "Keterangan", "Status", ""],
    filtered(localRows).map((o) =>
      tr([rowDate(o), esc(regionName(o.i)), modules[o.k], `<b class="wrapped">${esc(o.t)}</b>${o.k === 5 ? `<small>${signed(o.v)}</small>` : ""}`, stateBadge(o), detailButton(o)]),
    ),
    filterChips(["Menunggu nasional", "Menunggu ketua", "Ditolak", "Disetujui", "Tercatat"]),
  );
}
