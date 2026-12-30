// Ringkasan nasional dan regional per peran, buku kas, dan akun pengurus.
const addDays = (d, n) => {
  const x = new Date(d + "T00:00:00Z");
  x.setUTCDate(x.getUTCDate() + n);
  return x.toISOString().slice(0, 10);
};
const monthName = (m) => new Date(m + "-01T00:00:00").toLocaleDateString("id-ID", { month: "short" });
const setHeading = (h, p) => {
  $("heading").textContent = h;
  $("subheading").textContent = p;
};
const longToday = () => longDate(ims.today);
const numsHTML = (rows) =>
  `<dl class="d-nums">${rows.map(([t, n, note]) => `<div><dt>${t}</dt><dd class="n">${n}</dd><dd>${note}</dd></div>`).join("")}</dl>`;
const boxHTML = (title, body, extra = "", cls = "") =>
  `<section class="d-box ${cls}"><div class="spread wrap"><h2>${title}</h2>${extra}</div>${body}</section>`;
const listRows = (rows, empty) =>
  rows.length ? `<ul class="d-list">${rows.map((r) => `<li>${r}</li>`).join("")}</ul>` : `<p>${empty}</p>`;
const taskRow = (title, note, side) => `<div><b>${title}</b><span>${note}</span></div><div class="row">${side}</div>`;
const activeMembers = (r) => ims.members.filter((m) => m.active && (r == null || m.region === r));
const joinedSince = (r, from) => activeMembers(r).filter((m) => m.joined >= from).length;
const officersOf = (r) => activeMembers(r).map(currentPost).filter(serving);
const isHead = (m) => /^ketua(\s+(umum|regional|isp.*))?$/i.test(m.position.trim());
const openCampaigns = () => ims.campaigns.filter((c) => availability(c) === "Terbuka");
const metricsOf = (r) => ims.metrics.filter((x) => r == null || x.region === r);

function overviewIMS() {
  if (national) return nationalOverview();
  [headOverview, secretaryOverview, treasurerOverview][job]();
}

/* Nasional */
let regionSort = { by: "level", up: true },
  regionMode = 0,
  regionQuery = "",
  allAttention = false;
// Label dihitung dari anggota, periode, dan rekrutmen yang tercatat.
function regionState(i) {
  const terms = ims.terms.filter((t) => t.region === i),
    running = terms.filter((t) => t.start <= ims.today && t.end >= ims.today),
    last = terms.map((t) => t.end).sort().pop() || "",
    officers = officersOf(i),
    fresh = joinedSince(i, addDays(ims.today, -90)),
    open = openCampaigns().some((c) => c.region === i),
    total = metricsOf(i);
  let state;
  if (terms.length && !running.length && last < ims.today)
    state = [0, "Masa bakti habis", `Berakhir ${humanDate(last)}, periode baru belum dibuat`, "red"];
  else if (!officers.some(isHead)) state = [1, "Belum ada ketua", "Jabatan ketua belum tercatat", "red"];
  else if (last <= addDays(ims.today, 30)) state = [2, "Masa bakti hampir habis", `Berakhir ${humanDate(last)}`, "tone3"];
  else if (!fresh) state = [3, "Tanpa anggota baru", "Tidak ada yang bergabung dalam 3 bulan", "tone3"];
  else state = open ? [4, "Rekrutmen terbuka", "", "green"] : [5, "Baik", "", "green"];
  return {
    i,
    name: regionName(i),
    level: state[0],
    label: state[1],
    why: state[2],
    tone: state[3],
    open,
    active: activeMembers(i).length,
    fresh,
    officers: officers.length,
    applicants: countStage(total),
    accepted: countStage(total, [3, 5]),
    joined: countStage(total, [5]),
    until: last,
  };
}
function nationalOverview() {
  const rows = ims.regions.map((_, i) => regionState(i)),
    attention = rows.filter((r) => r.level < 4).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name)),
    articles = localRows.filter((o) => o.k === 4 && canDecide(o)),
    total = countStage(ims.metrics),
    joined = countStage(ims.metrics, [5]),
    month = ims.today.slice(0, 7);
  setHeading(
    attention.length ? attention.length + " regional perlu perhatian" : "Semua regional dalam kondisi baik",
    `Ringkasan ${rows.length} regional per ${longToday()}`,
  );
  $("actions").innerHTML = articles.length
    ? action(ic(4) + `Tinjau ${articles.length} artikel`, "reportFilter='Menunggu nasional';dash(12)", "primary")
    : action(ic(2) + "Lihat anggota", "dash(2)", "primary");
  const months = [...Array(12)].map((_, k) => {
    const d = new Date(month + "-01T00:00:00Z");
    d.setUTCMonth(d.getUTCMonth() - 11 + k);
    return d.toISOString().slice(0, 7);
  });
  const growth = months.map((m) => [m, ims.members.filter((x) => x.joined.startsWith(m)).length]),
    max = Math.max(1, ...growth.map(([, n]) => n));
  const shown = allAttention ? attention : attention.slice(0, 6);
  $("panel").innerHTML =
    numsHTML([
      ["Anggota aktif", fmt(activeMembers().length), joinedSince(null, month + "-01") + " bergabung bulan ini"],
      ["Pengurus", fmt(officersOf().length), "Dalam masa bakti"],
      ["Pendaftar", fmt(total), openCampaigns().length + " rekrutmen terbuka"],
      ["Konversi", rate(joined, total), `${joined} bergabung dari ${total} pendaftar`],
    ]) +
    `<div class="d-cols">` +
    boxHTML(
      "Perlu perhatian",
      listRows(
        shown.map((r) => taskRow(esc(r.name), esc(r.why), badge(r.label, r.tone) + action("Struktur", `structure(${r.i})`, "link"))),
        "Tidak ada regional yang perlu ditindaklanjuti.",
      ) +
        (attention.length > 6
          ? action(allAttention ? "Tampilkan 6 saja" : `Tampilkan semua (${attention.length})`, "allAttention=!allAttention;nationalOverview()", "link")
          : ""),
    ) +
    `<div class="d-stack">` +
    boxHTML(
      "Kas nasional dan regional",
      `<p class="big">${rp(sum(ims.cash.map((c) => c.total)))}</p><p>Total saldo dari transaksi yang disetujui.</p>`,
      action("Buka keuangan", "dash(5)", "link"),
    ) +
    boxHTML(
      "Anggota baru per bulan",
      `<div class="d-chart" role="img" aria-label="${growth.map(([m, n]) => monthName(m) + " " + n).join(", ")}">${growth
        .map(([m, n]) => `<div title="${monthName(m)} ${m.slice(0, 4)}: ${n} orang"><b>${n || ""}</b><i style="height:${Math.round((n / max) * 120)}px" class="${m === month ? "now" : ""}"></i><span>${monthName(m)}</span></div>`)
        .join("")}</div>`,
    ) +
    boxHTML(
      "Artikel menunggu persetujuanmu",
      listRows(
        articles.map((o) => taskRow(esc(o.t), esc(regionName(o.i)) + ", disetujui ketua", action("Tinjau", `reviewB(${o.id})`))),
        "Semua artikel sudah ditinjau.",
      ),
    ) +
    `</div></div><div id="regionTable"></div>`;
  regionTable();
}
function regionTable() {
  const cols = [
    ["name", "Regional"],
    ["level", "Status"],
    ["active", "Anggota aktif"],
    ["fresh", "Baru 3 bulan"],
    ["officers", "Pengurus"],
    ["applicants", "Pendaftar"],
    ["accepted", "Diterima¹"],
    ["until", "Masa bakti sampai"],
  ];
  const { by, up } = regionSort;
  const rows = ims.regions
    .map((_, i) => regionState(i))
    .filter((r) => (!regionMode || (regionMode === 1 ? r.level < 4 : r.open)) && `${r.name} ${site.induk[r.i].join(" ")}`.toLowerCase().includes(regionQuery))
    .sort((a, b) => (a[by] < b[by] ? -1 : a[by] > b[by] ? 1 : 0) * (up ? 1 : -1) || a.name.localeCompare(b.name));
  if (!$("regionBody"))
    $("regionTable").innerHTML =
      `<div class="card table"><div class="spread bar"><h2>Semua regional</h2><div class="row wrap chipset" id="regionModes"></div><div class="search">${ic(14)}<input type="search" aria-label="Cari regional" placeholder="Cari regional" value="${esc(regionQuery)}" oninput="regionQuery=this.value.trim().toLowerCase();regionTable()"></div></div><div class="scroll"><table><thead id="regionHead"></thead><tbody id="regionBody"></tbody></table></div></div><p>¹ Termasuk yang telah bergabung.</p>`;
  $("regionModes").innerHTML = ["Semua", "Perlu perhatian", "Rekrutmen terbuka"]
    .map((t, i) => `<button aria-pressed="${i === regionMode}" onclick="regionMode=${i};regionTable()">${t}</button>`)
    .join("");
  $("regionHead").innerHTML =
    "<tr>" +
    cols
      .map(
        ([k, t]) =>
          `<th aria-sort="${k === by ? (up ? "ascending" : "descending") : "none"}"><button onclick="sortRegions('${k}')">${t} <span aria-hidden="true">${k === by ? (up ? "↑" : "↓") : ""}</span></button></th>`,
      )
      .join("") +
    "<th></th></tr>";
  $("regionBody").innerHTML =
    rows
      .map((r) =>
        tr([`<b>${esc(r.name)}</b><small>No. induk ${indukText(r.i)}</small>`, badge(r.label, r.tone), r.active, r.fresh, r.officers, r.applicants, r.accepted, r.until ? humanDate(r.until) : "—", action("Struktur", `structure(${r.i})`, "link")]),
      )
      .join("") || '<tr><td colspan="9">Tidak ada regional yang cocok.</td></tr>';
}
function sortRegions(by) {
  regionSort = { by, up: regionSort.by === by ? !regionSort.up : ["name", "level", "until"].includes(by) };
  regionTable();
}

/* Regional */
function regionalNums(last) {
  const all = ims.members,
    active = activeMembers(),
    until = ownTerms().filter((t) => t.start <= ims.today && t.end >= ims.today).map((t) => t.end).sort().pop(),
    accepted = countStage(ims.metrics, [3]);
  return numsHTML([
    ["Anggota aktif", active.length, joinedSince(null, ims.today.slice(0, 7) + "-01") + " bergabung bulan ini"],
    ["Pengurus", officersOf().length, until ? "Masa bakti sampai " + humanDate(until) : "Periode berjalan belum dibuat"],
    ["Pendaftar", countStage(ims.metrics), accepted + " diterima, belum bergabung"],
    last || ["Anggota nonaktif", all.length - active.length, "Status diatur di menu Anggota"],
  ]);
}
const cashNum = () => ["Saldo kas", rp(cashTotal()), "Dari transaksi yang disetujui"];
function recruitBox() {
  const open = openCampaigns(),
    rows = ims.metrics.filter((m) => open.some((c) => c.id === m.campaign)),
    counts = [0, 1, 2, 3].map((i) => countStage(rows, [i])),
    max = Math.max(1, ...counts);
  return boxHTML(
    "Rekrutmen berjalan",
    open.length
      ? `<p>${countStage(rows)} pendaftar. Pendaftaran tutup ${humanDate(open.map((c) => c.end).sort()[0])}.</p><ul class="d-bars">${["Masuk", "Administrasi", "Wawancara", "Diterima"].map((t, i) => `<li><span>${t}</span><span><i style="width:${(counts[i] / max) * 100}%"></i></span><b>${counts[i]}</b></li>`).join("")}</ul>`
      : "<p>Belum ada pendaftaran terbuka.</p>",
    action("Lihat", "dash(8)", "link"),
  );
}
function agendaBox() {
  const rows = myRows(3).filter((o) => o.detail >= ims.today).sort((a, b) => a.detail.localeCompare(b.detail)).slice(0, 4);
  return boxHTML(
    "Kegiatan terdekat",
    listRows(rows.map((o) => taskRow(esc(o.t), "", humanDate(o.detail))), "Belum ada kegiatan yang dijadwalkan."),
    action("Semua kegiatan", "dash(3)", "link"),
  );
}
function headOverview() {
  const tasks = localRows.filter(canDecide),
    cash = cashTotal();
  setHeading(
    tasks.length ? tasks.length + " hal menunggu keputusanmu" : "Tidak ada yang menunggu keputusanmu",
    `ISP ${regionName(bIndex)}, ${longToday()}`,
  );
  $("actions").innerHTML = action(ic(4) + "Tulis artikel", "newB(4)") + action(ic(13) + "Buka rekrutmen", "dash(8);campaignForm()");
  const rows = tasks.map((o) => {
    const short = o.k === 5 && o.v < 0 && cash + o.v < 0;
    return (
      taskRow(
        esc(o.t),
        (o.k === 4 ? "Artikel, setelah disetujui lanjut ke nasional" : o.v > 0 ? "Pemasukan" : "Pengeluaran") + " · " + rowDate(o),
        o.k === 5
          ? `<b class="nowrap">${signed(o.v)}</b><button class="primary" aria-label="Setujui ${esc(o.t)}" ${short ? "disabled" : ""} onclick="attempt(()=>decide(${o.id},true))">Setujui</button><button aria-label="Tolak ${esc(o.t)}" onclick="reviewB(${o.id})">Tolak</button>`
          : action("Tinjau", `reviewB(${o.id})`),
      ) + (short ? `<p class="hold">Kas kurang ${rp(-(cash + o.v))}, jadi pengeluaran ini ditahan dulu.</p>` : "")
    );
  });
  $("panel").innerHTML =
    boxHTML("Perlu ditinjau", listRows(rows, "Semua pengajuan sudah kamu tinjau. Pengajuan baru akan muncul di sini."), `<p>Saldo kas sekarang <b>${rp(cash)}</b></p>`) +
    regionalNums(cashNum()) +
    `<div class="d-cols even">${agendaBox()}${recruitBox()}</div>`;
}
function secretaryOverview() {
  const count = (i) => ims.candidates.filter((c) => c.stage === i).length;
  const tasks = [
    count(0) && taskRow(count(0) + " berkas pendaftar belum diperiksa", "Mulai dari seleksi administrasi", action("Periksa", "dash(8)")),
    count(3) && taskRow(count(3) + " pendaftar diterima belum bergabung", "Konfirmasi agar tercatat sebagai pengurus", action("Konfirmasi", "dash(8)")),
    ...myRows(4)
      .filter((o) => o.state === "Ditolak" && o.author === ims.user)
      .map((o) => taskRow("Artikel ditolak: " + esc(o.t), "Alasan: " + esc(o.reason || "tidak dicatat"), action("Lihat", `reviewB(${o.id})`))),
  ].filter(Boolean);
  setHeading(tasks.length ? "Yang perlu kamu urus" : "Tidak ada tugas yang menunggu", `ISP ${regionName(bIndex)} (no. induk ${indukText(bIndex)}), ${longToday()}`);
  $("actions").innerHTML =
    action(ic(13) + "Tambah anggota", "dash(2);memberForm()") + action(ic(3) + "Catat kegiatan", "newB(3)") + action(ic(4) + "Tulis artikel", "newB(4)", "primary");
  $("panel").innerHTML =
    `<div class="d-cols">${boxHTML("Tugasmu", listRows(tasks, "Berkas dan artikelmu sudah tertangani."))}<div class="d-stack">${boxHTML("Kas regional", `<p class="big">${rp(cashTotal())}</p><p>Saldo dari transaksi yang disetujui. Rincian kas hanya bisa dibuka ketua dan bendahara.</p>`)}${recruitBox()}</div></div>` +
    regionalNums() +
    agendaBox() +
    articleTable();
}
function treasurerOverview() {
  cashPage();
  setHeading("Kas ISP " + regionName(bIndex), longToday());
  $("panel").insertAdjacentHTML("beforeend", regionalNums());
}

/* Buku kas */
function cashPage() {
  if (national) return nationalCash();
  if (job === 1) {
    $("panel").innerHTML = boxHTML("Saldo kas", `<p class="big">${rp(cashTotal())}</p><p>Rincian kas hanya bisa dibuka ketua dan bendahara.</p>`);
    return;
  }
  $("actions").innerHTML = action(ic(15) + "Unduh Excel", "attempt(()=>exportCash(bIndex))");
  if (job === 2)
    $("actions").innerHTML += action(ic(13) + "Catat pemasukan", "newB(5,1)", "primary") + action("Catat pengeluaran", "newB(5,-1)");
  const rows = myRows(5).sort((a, b) => (b.day || "").localeCompare(a.day || "") || b.id - a.id),
    done = rows.filter((o) => o.state === "Disetujui"),
    wait = rows.filter((o) => o.state === "Menunggu ketua"),
    month = ims.today.slice(0, 7),
    now = done.filter((o) => o.day.startsWith(month)),
    projected = cashTotal() + sum(wait.map((o) => Math.min(o.v, 0)));
  $("panel").innerHTML =
    `<div class="d-cols">${boxHTML("Saldo kas", `<p class="big">${rp(cashTotal())}</p>${cashChart(done, month)}`)}${boxHTML(
      new Date(month + "-01T00:00:00").toLocaleDateString("id-ID", { month: "long", year: "numeric" }),
      `<dl class="d-facts"><div><dt>Uang masuk</dt><dd>${rp(sum(now.filter((o) => o.v > 0).map((o) => o.v)))}</dd></div><div><dt>Uang keluar</dt><dd>${rp(-sum(now.filter((o) => o.v < 0).map((o) => o.v)))}</dd></div><div><dt>Menunggu ketua</dt><dd>${wait.length} transaksi</dd></div></dl>${projected < 0 ? `<p class="hold">Jika semua pengeluaran disetujui sebelum ada uang masuk, kas kurang ${rp(-projected)}.</p>` : ""}`,
    )}</div>` +
    table(
      "Transaksi",
      ["Tanggal", "Keterangan", "Jumlah", "Status", ""],
      filtered(rows).map((o) =>
        tr([rowDate(o), `<b class="wrapped">${esc(o.t)}</b><small class="wrapped">${o.reason ? "Alasan: " + esc(o.reason) : (o.v > 0 ? "Pemasukan" : "Pengeluaran") + (o.batch ? " · " + cashSource(o) : "")}</small>`, `<span class="nowrap">${signed(o.v)}</span>`, stateBadge(o), detailButton(o)]),
      ),
      filterChips(["Menunggu ketua", "Disetujui", "Ditolak", ...(rows.some((o) => o.batch) ? ["Dibatalkan"] : [])]),
    );
}
// Saldo harian bulan berjalan. Transaksi lama tanpa tanggal masuk ke saldo awal.
function cashChart(done, month) {
  const last = +ims.today.slice(8),
    start = sum(done.filter((o) => o.day < month).map((o) => o.v));
  let total = start;
  const days = [...Array(last)].map((_, k) => {
    const d = month + "-" + String(k + 1).padStart(2, "0");
    return (total += sum(done.filter((o) => o.day === d).map((o) => o.v)));
  });
  if (last < 2 || !done.length) return "<p>Grafik muncul setelah ada transaksi yang disetujui.</p>";
  const max = Math.max(1, start, ...days),
    x = (k) => (k / last) * 600,
    y = (v) => 146 - (Math.max(v, 0) / max) * 136;
  let line = `M0 ${y(start)}`;
  days.forEach((v, k) => (line += `H${x(k)}V${y(v)}H${x(k + 1)}`));
  return `<div class="d-line"><span>${rp(max)}</span><svg viewBox="0 0 600 150" preserveAspectRatio="none" role="img" aria-label="Saldo dari ${rp(start)} di awal bulan menjadi ${rp(total)} hari ini"><path d="${line}V146H0Z" fill="#e3f2f6"/><path d="${line}" fill="none" stroke="#086582" stroke-width="2.500" vector-effect="non-scaling-stroke"/><path d="M0 146H600" stroke="#cfdae2" vector-effect="non-scaling-stroke"/></svg><div class="spread"><small>${humanDate(month + "-01")}</small><small>${humanDate(ims.today)}</small></div></div>`;
}

/* Akun */
const accountRoles = ["Ketua", "Sekretaris", "Bendahara", "Nasional"];
function accountPage() {
  $("actions").innerHTML = action(ic(13) + "Tambah akun", "accountForm()", "primary");
  $("panel").innerHTML =
    table(
      ims.accounts.filter((a) => a.enabled && a.end >= ims.today).length + " akun aktif",
      ["Email", "Peran", "Regional", "Masa akses", "Status", ""],
      ims.accounts.map((a, i) => {
        const live = a.enabled && a.end >= ims.today;
        return tr([
          `<b>${esc(a.username)}</b>`,
          a.role,
          esc(regionName(a.region)),
          spanHTML(a),
          badge(live ? (a.start > ims.today ? "Terjadwal" : "Aktif") : a.enabled ? "Berakhir" : "Nonaktif", live ? "green" : "grey"),
          a.username === ims.user
            ? "Akunmu"
            : `<div class="row">${action("Atur ulang", `accountForm(${i})`, "link")}${a.enabled ? action("Nonaktifkan", `disableAccount(${i})`, "link") : ""}</div>`,
        ]);
      }),
    ) + `<p>Hanya email @${esc(ims.domain)} yang bisa dibuatkan akun. Akses dashboard terpisah dari jabatan di menu Anggota.</p>`;
}
function accountForm(i) {
  const a = ims.accounts[i] || { role: "Ketua" };
  modal(
    i == null ? "Tambah akun pengurus" : "Atur ulang akun",
    form(
      field("Email ISP", "username", a.username, "email", `required maxlength="80" placeholder="nama@${esc(ims.domain)}" ${i == null ? "" : "readonly"}`) +
        '<div class="pair">' +
        selectField("Peran", "role", accountRoles.map((r) => opt(r, r, a.role)).join(""), `onchange="this.form.elements.region.disabled=this.value==='Nasional'"`) +
        selectField("Regional", "region", ims.regions.map((n, r) => opt(r, n, a.region)).join(""), a.role === "Nasional" ? "disabled" : "") +
        field("Akses mulai", "start", a.start || ims.today, "date") +
        field("Akses selesai", "end", a.end, "date") +
        `</div><small>Kata sandi baru dibuat otomatis dan hanya tampil sekali.${i == null ? "" : " Sesi lama akun ini akan dicabut."}</small>`,
      "saveAccount",
      i == null ? "Buat akun" : "Simpan dan buat kata sandi baru",
    ),
  );
}
async function saveAccount(f) {
  const r = await change("accounts", formValues(f), "Akun tersimpan");
  modal(
    "Akun siap dipakai",
    `<p>Kirim kata sandi ini langsung ke pemilik akun. Kata sandi hanya tampil sekali.</p><p><b>${esc(r.username)}</b></p><code class="receipt">${esc(r.password)}</code><small>Minta pemiliknya mengganti kata sandi lewat menu Ganti kata sandi.</small>`,
  );
}
function disableAccount(i) {
  const a = ims.accounts[i];
  if (confirm(`Nonaktifkan ${a.username}? Akun ini langsung keluar dari dashboard.`))
    attempt(() => change("accounts/disable", { username: a.username }, "Akun dinonaktifkan"));
}
function passwordForm() {
  modal(
    "Ganti kata sandi",
    form(
      field("Kata sandi lama", "old", "", "password", 'required autocomplete="current-password"') +
        field("Kata sandi baru, minimal 12 karakter", "new", "", "password", 'required minlength="12" maxlength="256" autocomplete="new-password"'),
      "savePassword",
      "Ganti kata sandi",
    ),
  );
}
async function savePassword(f) {
  await api("password", formValues(f));
  box.close();
  notify("Kata sandi diganti");
}
