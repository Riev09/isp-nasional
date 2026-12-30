// Keuangan nasional: pantauan semua regional, kas nasional, ekspor dan impor spreadsheet.
const cashHeads = ["ID", "Regional", "Tanggal", "Keterangan", "Uang masuk", "Uang keluar", "Status", "Dicatat oleh", "Alasan"];
const cashId = (id) => "KAS-" + String(id).padStart(6, "0");
let cashPeriod = { kind: "semua", from: "", to: "" },
  cashMode = 0,
  cashFind = "",
  cashDraft = null;
const monthEdge = (d, n, last) => {
  const x = new Date(d.slice(0, 7) + "-01T00:00:00Z");
  x.setUTCMonth(x.getUTCMonth() + n + (last ? 1 : 0));
  if (last) x.setUTCDate(0);
  return x.toISOString().slice(0, 10);
};
function setCashPeriod(kind) {
  const t = ims.today;
  cashPeriod = {
    kind,
    ...({
      semua: { from: "", to: "" },
      bulan: { from: monthEdge(t, 0), to: t },
      lalu: { from: monthEdge(t, -1), to: monthEdge(t, -1, true) },
      tahun: { from: t.slice(0, 4) + "-01-01", to: t },
      pilih: { from: cashPeriod.from || monthEdge(t, 0), to: cashPeriod.to || t },
    }[kind]),
  };
  nationalCash();
}
function setCashDate(key, v) {
  if (!v) return;
  cashPeriod[key] = v;
  if (cashPeriod.from > cashPeriod.to) cashPeriod[key === "from" ? "to" : "from"] = v;
  nationalCash();
}
const periodText = ({ from, to }) => (from ? `${humanDate(from)} – ${humanDate(to)}` : `Semua transaksi sampai ${humanDate(ims.today)}`);
const inPeriod = (o, p) => (!p.from || o.day >= p.from) && (!p.to || o.day <= p.to);
const cashRowsOf = (i) => localRows.filter((o) => o.k === 5 && o.i === i);
// Hanya transaksi berstatus Disetujui yang dihitung ke saldo.
function cashOf(i, p = cashPeriod) {
  const all = cashRowsOf(i),
    done = all.filter((o) => o.state === "Disetujui"),
    now = done.filter((o) => inPeriod(o, p)),
    open = p.from ? sum(done.filter((o) => o.day < p.from).map((o) => o.v)) : 0,
    into = sum(now.filter((o) => o.v > 0).map((o) => o.v)),
    out = -sum(now.filter((o) => o.v < 0).map((o) => o.v));
  return {
    i,
    name: regionName(i),
    open,
    into,
    out,
    end: open + into - out,
    wait: all.filter((o) => o.state === "Menunggu ketua" && inPeriod(o, p)).length,
    count: now.length,
    last: done.map((o) => o.day).sort().pop() || "",
  };
}
const cashPlaces = () => [null, ...ims.regions.map((_, i) => i)];

function nationalCash() {
  const rows = cashPlaces().map((i) => cashOf(i)),
    total = (k) => sum(rows.map((r) => r[k])),
    p = cashPeriod;
  setHeading("Keuangan", "Kas nasional dan semua regional");
  $("actions").innerHTML =
    action("Catat transaksi nasional", "nationalCashForm()") +
    action("Impor", "cashImport()") +
    action(ic(15) + "Unduh gabungan", "attempt(()=>exportCash())", "primary");
  $("panel").innerHTML =
    `<div class="row wrap filters cash-period"><label>Periode<select onchange="setCashPeriod(this.value)">${[
      ["semua", "Semua waktu"],
      ["bulan", "Bulan ini"],
      ["lalu", "Bulan lalu"],
      ["tahun", "Tahun ini"],
      ["pilih", "Pilih tanggal"],
    ]
      .map(([v, n]) => opt(v, n, p.kind))
      .join("")}</select></label>${
      p.kind === "pilih"
        ? `<label>Dari<input type="date" value="${p.from}" max="${ims.today}" onchange="setCashDate('from',this.value)"></label><label>Sampai<input type="date" value="${p.to}" max="${ims.today}" onchange="setCashDate('to',this.value)"></label>`
        : `<span class="muted">${periodText(p)}</span>`
    }</div>` +
    numsHTML([
      ["Total saldo", rp(total("end")), p.from ? "Per " + humanDate(p.to) : "Nasional dan semua regional"],
      ["Uang masuk", rp(total("into")), "Pada periode ini"],
      ["Uang keluar", rp(total("out")), "Pada periode ini"],
      ["Menunggu ketua", fmt(total("wait")), "Transaksi belum dihitung ke saldo"],
    ]) +
    `<div class="card table"><div class="spread bar"><h2>Kas per regional</h2><div class="row wrap chipset" id="cashModes"></div><div class="search">${ic(14)}<input type="search" aria-label="Cari regional" placeholder="Cari regional" value="${esc(cashFind)}" oninput="cashFind=this.value.trim().toLowerCase();cashTable()"></div></div><div class="scroll"><table><thead><tr>${["Regional", "Saldo awal", "Uang masuk", "Uang keluar", "Saldo akhir", "Menunggu", "Transaksi terakhir", ""].map((t, i) => `<th${i > 0 && i < 6 ? ' class="num"' : ""}>${t}</th>`).join("")}</tr></thead><tbody id="cashBody"></tbody></table></div></div>` +
    importHistory();
  cashTable();
}
function cashTable() {
  $("cashModes").innerHTML = ["Semua", "Ada yang menunggu", "Tanpa transaksi"]
    .map((t, i) => `<button aria-pressed="${i === cashMode}" onclick="cashMode=${i};cashTable()">${t}</button>`)
    .join("");
  const rows = cashPlaces()
    .map((i) => cashOf(i))
    .filter((r) => (!cashMode || (cashMode === 1 ? r.wait : !r.count)) && r.name.toLowerCase().includes(cashFind));
  const num = (v) => `<td class="num">${v}</td>`;
  $("cashBody").innerHTML =
    rows
      .map(
        (r) =>
          `<tr><td><b>${esc(r.name)}</b></td>${num(rp(r.open))}${num(rp(r.into))}${num(rp(r.out))}${num(`<b>${rp(r.end)}</b>`)}${num(r.wait ? badge(r.wait, "tone3") : "0")}<td>${r.last ? humanDate(r.last) : "Belum ada"}</td><td><div class="row"><button class="link" aria-label="Rincian ${esc(r.name)}" onclick="cashDetail(${r.i})">Rincian</button><button class="link" aria-label="Unduh ${esc(r.name)}" onclick="attempt(()=>exportCash(${r.i}))">Unduh</button></div></td></tr>`,
      )
      .join("") || '<tr><td colspan="8">Tidak ada regional yang cocok.</td></tr>';
}
function cashDetail(i) {
  const r = cashOf(i),
    rows = cashRowsOf(i).filter((o) => inPeriod(o, cashPeriod)).sort((a, b) => b.day.localeCompare(a.day) || b.id - a.id);
  wideModal(
    i === null ? "Kas nasional" : "Kas ISP " + esc(r.name),
    `<div class="spread wrap"><p>${periodText(cashPeriod)}<br>Saldo akhir <b>${rp(r.end)}</b></p>${action(ic(15) + "Unduh Excel", `attempt(()=>exportCash(${i}))`, "primary")}</div>` +
      table(
        rows.length + " transaksi",
        ["Tanggal", "Keterangan", "Jumlah", "Status", ""],
        rows.map((o) => tr([rowDate(o), `<b class="wrapped">${esc(o.t)}</b><small class="wrapped">${o.reason ? "Alasan: " + esc(o.reason) : cashSource(o)}</small>`, `<span class="nowrap">${signed(o.v)}</span>`, stateBadge(o), detailButton(o)])),
      ),
  );
}
const cashSource = (o) => (!o.batch ? "Dicatat bendahara" : o.batch.startsWith("Impor") ? "Diimpor nasional" : "Dicatat nasional");
function importHistory() {
  const groups = {};
  localRows.forEach((o) => o.k === 5 && o.batch?.startsWith("Impor") && (groups[o.batch] ||= []).push(o));
  const list = Object.values(groups).sort((a, b) => b[0].stamp.localeCompare(a[0].stamp));
  if (!list.length) return "";
  return table(
    "Riwayat impor",
    ["Waktu (WIB)", "Oleh", "Transaksi", "Regional", "Status", ""],
    list.map((g) => {
      const o = g[0],
        live = o.state === "Disetujui",
        places = [...new Set(g.map((x) => regionName(x.i)))];
      return tr([stamp(o.stamp), esc(o.author), g.length, esc(places.length > 3 ? places.length + " regional" : places.join(", ")), badge(live ? "Tersimpan" : "Dibatalkan", live ? "green" : "grey"), live ? action("Batalkan", `voidForm(${o.id})`, "link") : `<span class="wrapped">Alasan: ${esc(o.reason)}</span>`]);
    }),
  );
}
function voidForm(id) {
  const o = localRows.find((x) => x.id === id),
    n = localRows.filter((x) => x.batch === o.batch).length;
  modal(
    o.batch.startsWith("Impor") ? "Batalkan impor" : "Batalkan transaksi",
    form(
      field("", "batch", o.batch, "hidden") +
        `<p>${n} transaksi tidak lagi dihitung ke saldo. Catatannya tetap tersimpan dengan status Dibatalkan.</p>` +
        area("Alasan", "reason", "", 'required maxlength="500"'),
      "voidCash",
      "Batalkan " + n + " transaksi",
    ),
  );
}
async function voidCash(f) {
  await change("cash/void", formValues(f), "Transaksi dibatalkan");
}
function nationalCashForm() {
  modal(
    "Catat transaksi nasional",
    form(
      selectField("Jenis", "sign", opt(1, "Uang masuk") + opt(-1, "Uang keluar")) +
        field("Keterangan", "t", "", "text", 'required maxlength="100"') +
        '<div class="pair">' +
        field("Jumlah (Rp)", "amount", "", "number", 'required min="1" max="1000000000"') +
        field("Tanggal", "day", ims.today, "date", `required max="${ims.today}"`) +
        `</div><p>Saldo kas nasional sekarang ${rp(cashTotal(null))}. Transaksi langsung dihitung ke saldo.</p>`,
      "saveNationalCash",
    ),
  );
}
async function saveNationalCash(f) {
  const d = formValues(f);
  // Transaksi yang sama persis boleh dicatat dua kali karena diketik satu per satu.
  await change("cash", { kind: "Catat", same: true, rows: [{ region: null, day: d.day, t: d.t, v: d.sign * d.amount }] }, "Transaksi tersimpan");
}

/* Impor */
function cashImport() {
  cashDraft = null;
  wideModal(
    "Impor transaksi",
    `<p>Pakai templat atau berkas hasil unduhan dari halaman ini. Satu berkas boleh berisi banyak regional. Isi kolom Regional dengan <b>Nasional</b> untuk kas nasional.</p>
    <p class="hold">Transaksi yang diimpor nasional langsung dihitung ke saldo regional, tanpa persetujuan ketua.</p>
    <div class="row wrap">${action(ic(15) + "Unduh templat", "attempt(cashTemplate)")}</div><p class="hold">Versi simulasi. Berkas hanya dibaca di browser ini, tidak dikirim, dan hasilnya hilang saat halaman dimuat ulang.</p>
    <label>Berkas Excel (.xlsx) atau CSV, hingga 2 MB dan 1.000 transaksi<input type="file" id="cashFile" ${fileFilter(".xlsx,.csv")} onchange="attempt(()=>readCashFile(this))"></label><div id="cashPreview" aria-live="polite"></div>`,
  );
}
async function readCashFile(input) {
  $("issue")?.remove();
  $("cashPreview").innerHTML = "";
  cashDraft = null;
  const file = input.files[0];
  if (!file) return;
  if (file.size > 2e6) throw Error("Berkas lebih dari 2 MB.");
  let sheets;
  const bytes = new Uint8Array(await file.arrayBuffer());
  try {
    sheets = /\.csv$/i.test(file.name) ? [{ rows: readCSV(new TextDecoder().decode(bytes)) }] : await readXLSX(bytes);
  } catch {
    throw Error("Berkas tidak bisa dibaca. Simpan ulang sebagai .xlsx atau .csv, lalu coba lagi.");
  }
  cashDraft = checkCash(sheets);
  previewCash();
}
const cashAlias = {
  id: ["id"],
  region: ["regional", "cabang", "kota"],
  day: ["tanggal"],
  t: ["keterangan", "uraian"],
  into: ["uang masuk", "pemasukan", "masuk"],
  out: ["uang keluar", "pengeluaran", "keluar"],
  state: ["status"],
};
const cellText = (v) => String(v ?? "").trim().replace(/^'/, "");
function parseAmount(v) {
  if (typeof v === "number") return Number.isInteger(v) ? v : NaN;
  const s = cellText(v).replace(/^rp\.?\s*/i, "").replace(/\s/g, "");
  if (!s || s === "-") return 0;
  if (/^\d+$/.test(s)) return +s;
  if (/^\d{1,3}(\.\d{3})+(,0+)?$/.test(s)) return +s.split(",")[0].replaceAll(".", "");
  if (/^\d{1,3}(,\d{3})+(\.0+)?$/.test(s)) return +s.split(".")[0].replaceAll(",", "");
  return NaN;
}
function parseDay(v, epoch = 0) {
  let iso;
  if (typeof v === "number") {
    if (v < 1 || v > 1e5) return "";
    iso = new Date(Math.round((Math.floor(v) + epoch - 25569) * 864e5)).toISOString().slice(0, 10);
  } else {
    const s = cellText(v).split(/[T ]/)[0],
      a = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/),
      b = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/),
      p = a ? a.slice(1) : b ? [b[3], b[2], b[1]] : null;
    if (!p) return "";
    iso = p[0] + "-" + p[1].padStart(2, "0") + "-" + p[2].padStart(2, "0");
  }
  const d = new Date(iso + "T00:00:00Z");
  return !isNaN(d) && d.toISOString().slice(0, 10) === iso ? iso : "";
}
function checkCash(sheets) {
  let found;
  for (const s of sheets) {
    for (let n = 0; n < Math.min(15, s.rows.length) && !found; n++) {
      const heads = (s.rows[n] || []).map((v) => cellText(v).toLowerCase()),
        col = Object.fromEntries(Object.entries(cashAlias).map(([k, names]) => [k, heads.findIndex((h) => names.includes(h))]));
      if (["region", "day", "t", "into", "out"].every((k) => col[k] >= 0)) found = { s, n, col };
    }
    if (found) break;
  }
  if (!found) throw Error("Kolom Regional, Tanggal, Keterangan, Uang masuk, dan Uang keluar tidak ditemukan. Pakai templat.");
  const { s, n, col } = found,
    cities = new Map([["nasional", null], ...ims.regions.map((r, i) => [r.toLowerCase(), i])]),
    ids = new Set(localRows.filter((o) => o.k === 5).map((o) => cashId(o.id))),
    key = (r) => JSON.stringify([r.region, r.day, r.t.toLowerCase(), r.v]),
    known = new Set(localRows.filter((o) => o.k === 5 && !["Ditolak", "Dibatalkan"].includes(o.state)).map((o) => key({ region: o.i, day: o.day, t: o.t, v: o.v }))),
    out = { ready: [], same: [], old: 0, errors: [], keep: false };
  s.rows.slice(n + 1).forEach((row, j) => {
    const at = (k) => (col[k] < 0 ? "" : row?.[col[k]]);
    if (!["region", "day", "t", "into", "out"].some((k) => cellText(at(k)))) return;
    if (ids.has(cellText(at("id")).toUpperCase())) return void out.old++;
    const bad = [],
      city = cellText(at("region")).toLowerCase().replace(/^isp\s+/, ""),
      day = parseDay(at("day"), s.epoch),
      t = cellText(at("t")),
      into = parseAmount(at("into")),
      spent = parseAmount(at("out")),
      state = cellText(at("state"));
    if (!cities.has(city)) bad.push(city ? `regional "${cellText(at("region"))}" tidak dikenal` : "regional kosong");
    if (!day) bad.push("tanggal tidak terbaca, pakai format 31/12/2026");
    else if (day > ims.today) bad.push("tanggal belum tiba");
    if (!t || t.length > 100) bad.push(t ? "keterangan lebih dari 100 huruf" : "keterangan kosong");
    if (!(into >= 0 && spent >= 0) || into > 1e9 || spent > 1e9) bad.push("jumlah tidak terbaca, tulis angka bulat tanpa minus, paling besar 1 miliar");
    else if (!into === !spent) bad.push("isi salah satu: uang masuk atau uang keluar");
    if (state && state.toLowerCase() !== "disetujui") bad.push("status harus Disetujui atau kosong");
    if (bad.length) return void out.errors.push([n + 2 + j, bad.join("; ")]);
    const item = { region: cities.get(city), day, t, v: into || -spent };
    (known.has(key(item)) ? out.same : out.ready).push(item);
  });
  if (!out.ready.length && !out.same.length && !out.old && !out.errors.length) throw Error("Berkas belum berisi transaksi.");
  return out;
}
function previewCash() {
  const d = cashDraft,
    rows = [...d.ready, ...(d.keep ? d.same : [])],
    places = [...new Set(rows.map((r) => r.region))].sort((a, b) => (a ?? -1) - (b ?? -1)),
    after = places.map((i) => {
      const own = rows.filter((r) => r.region === i).map((r) => r.v);
      return [i, own.length, sum(own.filter((v) => v > 0)), -sum(own.filter((v) => v < 0)), cashTotal(i) + sum(own)];
    }),
    minus = after.filter((a) => a[4] < 0),
    stop = d.errors.length || minus.length || !rows.length || rows.length > 1000;
  $("cashPreview").innerHTML =
    `<h3>Hasil pemeriksaan</h3><ul><li><b>${rows.length}</b> transaksi siap disimpan</li>${d.old ? `<li><b>${d.old}</b> baris dilewati karena ID-nya sudah ada di IMS. Perubahan isinya tidak ikut disimpan.</li>` : ""}${d.same.length ? `<li><b>${d.same.length}</b> transaksi sama persis dengan yang sudah tercatat${d.keep ? "" : ", jadi dilewati"}</li>` : ""}</ul>` +
    (d.same.length ? `<label class="check"><input type="checkbox" ${d.keep ? "checked" : ""} onchange="cashDraft.keep=this.checked;previewCash()">Tetap simpan transaksi yang sama persis</label>` : "") +
    (d.errors.length
      ? `<div class="hold"><b>${d.errors.length} baris perlu diperbaiki dulu</b><ul>${d.errors.slice(0, 10).map(([n, t]) => `<li>Baris ${n}: ${esc(t)}</li>`).join("")}</ul>${d.errors.length > 10 ? `dan ${d.errors.length - 10} baris lain` : ""}</div>`
      : "") +
    (rows.length > 1000 ? '<p class="hold">Paling banyak 1.000 transaksi sekali impor. Bagi berkasnya.</p>' : "") +
    (minus.length ? `<p class="hold">Kas akan minus di ${esc(minus.map((a) => regionName(a[0])).join(", "))}. Tambahkan saldo awal atau uang masuk yang belum tercatat ke berkas.</p>` : "") +
    (after.length
      ? table("Saldo setelah impor", ["Regional", "Transaksi", "Uang masuk", "Uang keluar", "Saldo"], after.map(([i, n, a, b, c]) => tr([`<b>${esc(regionName(i))}</b>`, n, rp(a), rp(b), `<b class="nowrap">${c < 0 ? "− " + rp(-c) : rp(c)}</b>`])))
      : "") +
    `<button class="primary" id="saveImport" ${stop ? "disabled" : ""} onclick="sendCash(this)">Simpan ${rows.length} transaksi</button>`;
}
function sendCash(btn) {
  btn.disabled = true;
  $("issue")?.remove();
  const d = cashDraft,
    rows = [...d.ready, ...(d.keep ? d.same : [])];
  attempt(() => change("cash", { kind: "Impor", same: d.keep, rows }, rows.length + " transaksi diimpor")).finally(() => (btn.disabled = false));
}
function readCSV(text) {
  text = text.replace(/^\ufeff/, "");
  const first = text.split("\n")[0],
    sep = [";", ",", "\t"].sort((a, b) => first.split(b).length - first.split(a).length)[0],
    rows = [[]];
  let cell = "",
    quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') (cell += c), i++;
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === sep || c === "\n") {
      rows.at(-1).push(cell.replace(/\r$/, ""));
      cell = "";
      if (c === "\n") rows.push([]);
    } else cell += c;
  }
  rows.at(-1).push(cell.replace(/\r$/, ""));
  return rows;
}

/* Berkas .xlsx: ZIP berisi XML. Dibaca dan ditulis langsung di browser, tanpa pustaka. */
async function unzip(bytes) {
  const v = new DataView(bytes.buffer),
    text = new TextDecoder(),
    files = {};
  let end = bytes.length - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw Error("zip");
  let at = v.getUint32(end + 16, true),
    size = 0;
  for (let n = v.getUint16(end + 10, true); n--; ) {
    if (v.getUint32(at, true) !== 0x02014b50) throw Error("zip");
    const [name, extra, note] = [28, 30, 32].map((o) => v.getUint16(at + o, true)),
      packed = v.getUint32(at + 20, true),
      local = v.getUint32(at + 42, true);
    size += v.getUint32(at + 24, true);
    if (size > 4e7) throw Error("zip");
    const start = local + 30 + v.getUint16(local + 26, true) + v.getUint16(local + 28, true);
    files[text.decode(bytes.subarray(at + 46, at + 46 + name))] = [v.getUint16(at + 10, true), bytes.subarray(start, start + packed)];
    at += 46 + name + extra + note;
  }
  return async (path) => {
    if (!files[path]) return "";
    const [method, data] = files[path];
    if (method === 0) return text.decode(data);
    if (method !== 8) throw Error("zip");
    return new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
  };
}
async function readXLSX(bytes) {
  const file = await unzip(bytes),
    tags = (node, name) => [...node.getElementsByTagNameNS("*", name)],
    xml = async (path) => {
      const s = await file(path);
      return s ? new DOMParser().parseFromString(s, "application/xml") : null;
    };
  // Teks fonetik (rPh) bukan bagian dari isi sel.
  const plain = (node) => tags(node, "t").filter((t) => t.parentNode.localName !== "rPh").map((t) => t.textContent).join("");
  const book = await xml("xl/workbook.xml"),
    links = await xml("xl/_rels/workbook.xml.rels"),
    strings = await xml("xl/sharedStrings.xml"),
    shared = strings ? tags(strings, "si").map(plain) : [],
    epoch = ["1", "true"].includes(tags(book, "workbookPr")[0]?.getAttribute("date1904")) ? 1462 : 0,
    paths = Object.fromEntries(tags(links, "Relationship").map((r) => [r.getAttribute("Id"), r.getAttribute("Target")])),
    out = [];
  for (const s of tags(book, "sheet")) {
    const id = [...s.attributes].find((a) => a.localName === "id" && a.name !== "id")?.value,
      target = paths[id] || "",
      sheet = await xml(target.startsWith("/") ? target.slice(1) : "xl/" + target);
    if (!sheet) continue;
    const rows = [];
    tags(sheet, "row").forEach((row, n) => {
      const cells = [];
      tags(row, "c").forEach((c, m) => {
        const ref = (c.getAttribute("r") || "").match(/^[A-Z]+/)?.[0],
          col = ref ? [...ref].reduce((a, x) => a * 26 + x.charCodeAt(0) - 64, 0) - 1 : m,
          type = c.getAttribute("t"),
          v = tags(c, "v")[0]?.textContent;
        if (col > 40) return;
        cells[col] = type === "inlineStr" ? plain(c) : v == null ? "" : type === "s" ? shared[+v] : type && type !== "n" ? v : +v;
      });
      rows[(+row.getAttribute("r") || n + 1) - 1] = cells;
    });
    out.push({ rows: Array.from(rows, (r) => r || []), epoch });
  }
  return out;
}
function zipFiles(files) {
  const enc = new TextEncoder(),
    table = [...Array(256)].map((_, n) => {
      for (let k = 8; k--; ) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
      return n >>> 0;
    }),
    parts = [],
    index = [];
  let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const n = enc.encode(name),
      data = enc.encode(text);
    let crc = -1;
    for (const b of data) crc = table[(crc ^ b) & 255] ^ (crc >>> 8);
    // Tanggal berkas tetap: 1 Januari 1980.
    const meta = [20, 0x800, 0, 0, 33],
      head = new DataView(new ArrayBuffer(30)),
      dir = new DataView(new ArrayBuffer(46));
    head.setUint32(0, 0x04034b50, true);
    dir.setUint32(0, 0x02014b50, true);
    dir.setUint16(4, 20, true);
    [[head, 4], [dir, 6]].forEach(([d, o]) => {
      meta.forEach((m, i) => d.setUint16(o + i * 2, m, true));
      d.setUint32(o + 10, ~crc >>> 0, true);
      d.setUint32(o + 14, data.length, true);
      d.setUint32(o + 18, data.length, true);
      d.setUint16(o + 22, n.length, true);
    });
    dir.setUint32(42, at, true);
    parts.push(head, n, data);
    index.push(dir, n);
    at += 30 + n.length + data.length;
  }
  const end = new DataView(new ArrayBuffer(22)),
    count = index.length / 2;
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, count, true);
  end.setUint16(10, count, true);
  end.setUint32(12, sum(index.map((x) => x.byteLength)), true);
  end.setUint32(16, at, true);
  return new Blob([...parts, ...index, end], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
// Gaya sel, sesuai urutan cellXfs di bookFile.
const xs = { text: 0, title: 1, head: 2, money: 3, day: 4, totalText: 5, totalMoney: 6, input: 7, note: 8, count: 9, totalCount: 10 };
const xmlText = (s) => esc(String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, ""));
const colName = (i) => String.fromCharCode(65 + i);
const daySerial = (d) => Date.parse(d) / 864e5 + 25569;
// Sel: null, atau [nilai, gaya, rumus].
function sheetXML({ rows, widths, freeze, filter, styles = [], extra = "" }) {
  const cell = (c, x, y) => {
    if (!c) return "";
    const [v, s = 0, f] = c,
      ref = `r="${colName(x)}${y + 1}" s="${s}"`;
    if (typeof v === "number") return `<c ${ref}>${f ? `<f>${xmlText(f)}</f>` : ""}<v>${v}</v></c>`;
    return `<c ${ref} t="inlineStr"><is><t xml:space="preserve">${xmlText(v)}</t></is></c>`;
  };
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView workbookViewId="0" showGridLines="0">${freeze ? `<pane ySplit="${freeze}" topLeftCell="A${freeze + 1}" activePane="bottomLeft" state="frozen"/>` : ""}</sheetView></sheetViews><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"${styles[i] ? ` style="${styles[i]}"` : ""}/>`).join("")}</cols><sheetData>${rows.map((r, y) => `<row r="${y + 1}">${r.map((c, x) => cell(c, x, y)).join("")}</row>`).join("")}</sheetData>${filter ? `<autoFilter ref="${filter}"/>` : ""}${extra}<pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
}
function bookFile(sheets) {
  const open = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',
    ns = "http://schemas.openxmlformats.org/",
    main = `xmlns="${ns}spreadsheetml/2006/main"`,
    type = "application/vnd.openxmlformats-officedocument.spreadsheetml.",
    rel = ns + "officeDocument/2006/relationships",
    font = (extra = "", size = 10) => `<font>${extra.includes("<b/>") ? "<b/>" : ""}<sz val="${size}"/>${extra.replace("<b/>", "") || '<color rgb="FF142442"/>'}<name val="Arial"/></font>`,
    xf = (num, f, fill, border, more = "") => `<xf numFmtId="${num}" fontId="${f}" fillId="${fill}" borderId="${border}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"${more ? ' applyAlignment="1"' : ""}>${more}</xf>`;
  const files = {
    "[Content_Types].xml": `${open}<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${type}styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${type}worksheet+xml"/>`).join("")}</Types>`,
    "_rels/.rels": `${open}<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    "xl/workbook.xml": `${open}<workbook ${main} xmlns:r="${rel}"><sheets>${sheets.map((s, i) => `<sheet name="${s.name}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets>${sheets.some((s) => s.filter) ? `<definedNames>${sheets.map((s, i) => (s.filter ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">${s.name}!${s.filter.replace(/([A-Z]+)(\d+)/g, "$$$1$$$2")}</definedName>` : "")).join("")}</definedNames>` : ""}<calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>`,
    "xl/_rels/workbook.xml.rels": `${open}<Relationships xmlns="${ns}package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${rel}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="${rel}/styles" Target="styles.xml"/></Relationships>`,
    "xl/styles.xml": `${open}<styleSheet ${main}><numFmts count="2"><numFmt numFmtId="164" formatCode="#,##0;\\-#,##0;&quot;-&quot;"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/></numFmts><fonts count="6">${font()}${font('<b/><color rgb="FF092F44"/>', 14)}${font('<b/><color rgb="FFFFFFFF"/>')}${font("<b/>")}${font('<color rgb="FF0000FF"/>')}${font('<color rgb="FF52647B"/>', 9)}</fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF092F44"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE5F4F7"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top style="thin"><color rgb="FF092F44"/></top><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="11">${xf(0, 0, 0, 0)}${xf(0, 1, 0, 0)}${xf(0, 2, 2, 0, '<alignment vertical="center" wrapText="1"/>')}${xf(164, 0, 0, 0)}${xf(165, 0, 0, 0)}${xf(0, 3, 3, 1)}${xf(164, 3, 3, 1)}${xf(164, 4, 0, 0)}${xf(0, 5, 0, 0)}${xf(3, 0, 0, 0)}${xf(3, 3, 3, 1)}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
  };
  sheets.forEach((s, i) => (files[`xl/worksheets/sheet${i + 1}.xml`] = sheetXML(s)));
  return zipFiles(files);
}
function saveFile(blob, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}
// Tanpa argumen: semua regional dan nasional dalam satu berkas.
function cashBook(place, p) {
  const all = place === undefined,
    places = all ? cashPlaces() : [place],
    rows = places.flatMap((i) => cashRowsOf(i).filter((o) => inPeriod(o, p)).sort((a, b) => a.day.localeCompare(b.day) || a.id - b.id)),
    sums = places.map((i) => cashOf(i, p)),
    first = 5,
    end = first + sums.length - 1;
  const total = (k, c, s) => [sum(sums.map((r) => r[k])), s, `SUM(${c}${first}:${c}${end})`];
  const recap = [
    [[all ? "Rekap keuangan ISP Nasional dan regional" : place === null ? "Rekap kas ISP Nasional" : "Rekap keuangan ISP " + regionName(place), xs.title]],
    [[`Periode: ${periodText(p)}. Diunduh ${humanDate(ims.today)}. Semua angka dalam rupiah.`, xs.note]],
    [],
    ["Regional", "Saldo awal", "Uang masuk", "Uang keluar", "Saldo akhir", "Transaksi menunggu ketua"].map((t) => [t, xs.head]),
    ...sums.map((r, n) => {
      const y = first + n,
        add = (c, v) => [v, xs.money, `SUMIFS(Transaksi!$${c}:$${c},Transaksi!$B:$B,$A${y},Transaksi!$G:$G,"Disetujui")`];
      return [
        [r.name],
        [r.open, xs.input],
        add("E", r.into),
        add("F", r.out),
        [r.end, xs.money, `B${y}+C${y}-D${y}`],
        [r.wait, xs.count, `COUNTIFS(Transaksi!$B:$B,$A${y},Transaksi!$G:$G,"Menunggu ketua")`],
      ];
    }),
    ...(all ? [[["Total", xs.totalText], total("open", "B", xs.totalMoney), total("into", "C", xs.totalMoney), total("out", "D", xs.totalMoney), total("end", "E", xs.totalMoney), total("wait", "F", xs.totalCount)]] : []),
    [],
    [["Hanya transaksi berstatus Disetujui yang dihitung ke saldo.", xs.note]],
    [["Saldo awal (biru) adalah saldo IMS sebelum periode dimulai. Kolom lain dihitung dari lembar Transaksi.", xs.note]],
  ];
  const list = [
    cashHeads.map((t) => [t, xs.head]),
    ...rows.map((o) => [[cashId(o.id)], [regionName(o.i)], o.day ? [daySerial(o.day), xs.day] : null, [o.t], o.v > 0 ? [o.v, xs.money] : null, o.v < 0 ? [-o.v, xs.money] : null, [o.state], [o.author], o.reason ? [o.reason] : null]),
  ];
  return {
    count: rows.length,
    blob: bookFile([
      { name: "Rekap", rows: recap, widths: [22, 18, 18, 18, 18, 18], freeze: 4 },
      { name: "Transaksi", rows: list, widths: [13, 18, 13, 42, 16, 16, 17, 34, 34], freeze: 1, filter: `A1:I${rows.length + 1}` },
    ]),
  };
}
async function exportCash(place) {
  const p = national ? cashPeriod : { from: "", to: "" },
    { blob, count } = cashBook(place, p);
  await api("cash/export", { region: place ?? null, count });
  const name = place === undefined ? "Gabungan" : regionName(place).replace(/[^\p{L}\d]+/gu, "-");
  saveFile(blob, `Keuangan-ISP-${name}-${p.from ? p.from + "-sd-" + p.to : "sampai-" + ims.today}.xlsx`);
  notify(count + " transaksi diunduh");
}
async function cashTemplate() {
  const names = ["Nasional", ...ims.regions];
  const guide = [
    [["Cara mengisi", xs.title]],
    [["Isi lembar Transaksi, satu baris untuk satu transaksi. Jangan ubah judul kolomnya."]],
    [["Isi salah satu: Uang masuk atau Uang keluar, angka bulat dalam rupiah tanpa minus."]],
    [["Jika kas regional belum ada di IMS, mulai dengan satu baris Saldo awal di kolom Uang masuk."]],
    [],
    [["Contoh", xs.totalText]],
    cashHeads.slice(1, 6).map((t) => [t, xs.head]),
    [["Yogyakarta"], [daySerial("2026-12-01"), xs.day], ["Iuran anggota Desember"], [1500000, xs.money], null],
    [["Yogyakarta"], [daySerial("2026-12-05"), xs.day], ["Konsumsi kopdar"], null, [450000, xs.money]],
    [],
    [["Nama regional yang dikenali", xs.totalText]],
    ...names.map((n) => [[n]]),
  ];
  saveFile(
    bookFile([
      {
        name: "Transaksi",
        rows: [cashHeads.slice(1, 6).map((t) => [t, xs.head])],
        widths: [20, 14, 44, 18, 18],
        styles: [0, xs.day, 0, xs.money, xs.money],
        freeze: 1,
        extra: `<dataValidations count="1"><dataValidation type="list" allowBlank="1" showErrorMessage="1" errorTitle="Regional" error="Pilih nama regional dari daftar." sqref="A2:A1001"><formula1>Petunjuk!$A$12:$A$${11 + names.length}</formula1></dataValidation></dataValidations>`,
      },
      { name: "Petunjuk", rows: guide, widths: [28, 14, 34, 18, 18] },
    ]),
    "Templat-Keuangan-ISP.xlsx",
  );
}
