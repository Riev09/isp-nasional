// Tes singkat sebelum dan sesudah kelas: di tiket peserta, di daftar peserta regional, dan rekap dampak nasional.
const testOf = (id, list = site.tests || ims.tests) => list.find((t) => t.id === id);
// Di bawah jumlah ini rata-rata tidak ditampilkan, karena bisa menunjukkan nilai orang tertentu.
const minPaired = 5;

/* Tiket peserta */
function testPanel(t) {
  const n = testOf(t.test).count,
    start = (label) => pb(label, "attempt(startTest)", "filled"),
    head = `<h2 class="st-h">Tes singkat</h2>`;
  if (t.post !== null)
    return `${head}${
      t.pre !== null
        ? `<dl class="t-score"><div><dt>Sebelum kelas</dt><dd>${t.pre}/${n}</dd></div><div><dt>Sesudah kelas</dt><dd>${t.post}/${n}</dd></div></dl>`
        : `<dl class="t-score"><div><dt>Sesudah kelas</dt><dd>${t.post}/${n}</dd></div></dl>`
    }<p>Terima kasih sudah mengerjakan tesnya.</p><details class="t-review"><summary>Lihat jawaban yang benar</summary><ol translate="no">${t.review.map((x) => `<li>${esc(x.q)}<b>${esc(x.answer)}</b></li>`).join("")}</ol></details>`;
  if (!t.phase)
    return (
      head +
      (t.pre === null
        ? `<p>Jawab ${n} soal pilihan ganda sebelum kelas dimulai. Soal yang sama muncul lagi sesudah kelas, supaya terlihat apa yang bertambah.</p><p>Tes ini tidak wajib dan bukan ujian kelulusan. Nilaimu hanya dilihat panitia regional.</p>${start("Mulai tes sebelum kelas")}`
        : `<p class="e-done">${ic(17, 18)} <b>Tes sebelum kelas sudah selesai.</b></p><p>Buka tiket ini lagi di akhir kelas untuk mengerjakan tes kedua. Nilaimu tampil setelah itu.</p>`)
    );
  return (
    head +
    (t.present
      ? `<p class="hold">Versi simulasi. Kelas dianggap sudah selesai, jadi tes kedua langsung terbuka.</p><p>Kelas sudah selesai. Jawab ${n} soal untuk melihat pemahamanmu sekarang.</p>${start("Mulai tes sesudah kelas")}`
      : `<p>Tes sesudah kelas terbuka setelah panitia mencatat kehadiranmu. Setelah itu, buka lagi tiket ini.</p>`)
  );
}
async function startTest() {
  const { email, code } = ticketNow,
    t = await api("test", { email, code });
  $("ticketTest").innerHTML =
    `<h2 class="st-h">${t.stage === "post" ? "Tes sesudah kelas" : "Tes sebelum kelas"}</h2><p>Jika belum tahu, pilih jawaban yang menurutmu paling mungkin.</p>` +
    form(
      `<input type="hidden" name="stage" value="${t.stage}">` +
        t.questions.map((x, i) => `<fieldset class="t-q" translate="no"><legend>${i + 1}. ${esc(x.q)}</legend>${x.options.map((o, j) => `<label class="check"><input type="radio" name="q${i}" value="${j}" required><span>${esc(o)}</span></label>`).join("")}</fieldset>`).join(""),
      "sendTest",
      "Kirim jawaban",
    );
  $("ticketTest").scrollIntoView({ block: "start" });
}
async function sendTest(f) {
  const { stage, ...picked } = formValues(f),
    { email, code, fresh } = ticketNow;
  ticketNow = { ...(await api("test", { email, code, stage, answers: Object.values(picked).map(Number) })), email, code, fresh };
  $("ticketTest").innerHTML = testPanel(ticketNow);
  $("ticketTest").scrollIntoView({ block: "center" });
}

/* Daftar peserta regional */
const paired = (rows) => rows.filter((r) => r.pre !== null && r.post !== null);
function testCounts(rows) {
  const both = paired(rows);
  return {
    pre: rows.filter((r) => r.pre !== null).length,
    post: rows.filter((r) => r.post !== null).length,
    paired: both.length,
    pre_sum: sum(both.map((r) => r.pre)),
    post_sum: sum(both.map((r) => r.post)),
    improved: both.filter((r) => r.post > r.pre).length,
  };
}
// Nilai 0 sampai 100 dari jumlah jawaban benar. Gabungan beberapa event dihitung per peserta, bukan rata-rata dari rata-rata.
const scoreOf = (list, k) => (100 * sum(list.map((e) => e[k + "_sum"] / testOf(e.test).count))) / sum(list.map((e) => e.paired));
const points = (v) => (Math.round(v) > 0 ? "+" : Math.round(v) < 0 ? "−" : "") + Math.abs(Math.round(v));
function testBox() {
  const e = eventOf(deskEvent),
    o = localRows.find((x) => x.id === deskEvent),
    c = testCounts(deskRows),
    [a, b] = c.paired ? ["pre", "post"].map((k) => scoreOf([{ ...e, ...c }], k)) : [];
  return boxHTML(
    "Tes: " + esc(testOf(e.test).name),
    `<p>${c.pre} peserta mengerjakan tes sebelum kelas, ${c.post} sesudah kelas, dan ${c.paired} mengerjakan keduanya.${c.paired ? ` Rata-rata nilai mereka ${Math.round(a)} menjadi ${Math.round(b)} dari 100.` : ""}</p>` +
      (e.phase
        ? `<p>Tes sesudah kelas sedang dibuka. Hanya peserta yang ditandai hadir yang bisa mengerjakannya.</p>${c.post ? "" : action("Kembali ke tes sebelum kelas", "switchTest(0)")}`
        : `<p>Tes sebelum kelas sedang dibuka di tiket peserta. Di akhir kelas, tandai yang hadir lalu buka tes sesudah kelas.</p>${o.detail <= ims.today ? action("Buka tes sesudah kelas", "switchTest(1)", "primary") : "<p>Tombol untuk membuka tes sesudah kelas muncul pada hari kegiatan.</p>"}`),
  );
}
function switchTest(phase) {
  if (phase && !confirm("Buka tes sesudah kelas? Tes sebelum kelas langsung ditutup.")) return;
  attempt(async () => {
    await api(`events/${deskEvent}/test`, { phase });
    eventOf(deskEvent).phase = phase;
    drawDesk();
    notify(phase ? "Tes sesudah kelas dibuka" : "Kembali ke tes sebelum kelas");
  });
}

/* Dampak kelas, khusus nasional: hanya jumlah dan rata-rata, tanpa nama. */
// Event masuk rekap setelah tes sesudah kelasnya dibuka.
const testedEvents = () => ims.events.filter((e) => e.test).map((e) => ({ ...e, o: localRows.find((x) => x.id === e.report) })).filter((e) => e.phase);
function impactOf(list) {
  const n = (k) => sum(list.map((e) => e[k])),
    ok = n("paired") >= minPaired,
    before = ok ? scoreOf(list, "pre") : null,
    after = ok ? scoreOf(list, "post") : null;
  return { events: list.length, present: n("present"), paired: n("paired"), before, after, gain: ok ? Math.round(after) - Math.round(before) : null, improved: ok ? (100 * n("improved")) / n("paired") : null };
}
const impactGroups = (rows, key) =>
  [...new Set(rows.map(key))].map((k) => [k, impactOf(rows.filter((e) => key(e) === k))]);
const impactCells = (m) => [fmt(m.present), fmt(m.paired), ...(m.before === null ? ["—", "—", "—"] : [Math.round(m.before), Math.round(m.after), `<b>${points(m.gain)}</b>`])];
function impactPage() {
  const rows = testedEvents().sort((a, b) => b.o.detail.localeCompare(a.o.detail)),
    m = impactOf(rows),
    heads = [["Hadir", 1], ["Kedua tes", 1], ["Sebelum", 1], ["Sesudah", 1], ["Selisih", 1]],
    grid = (title, first, body) =>
      `<div class="card table"><div class="spread bar"><h2>${title}</h2></div><div class="scroll"><table><thead><tr>${[...first.map((t) => [t]), ...heads].map(([t, n]) => `<th${n ? ' class="num"' : ""}>${t}</th>`).join("")}</tr></thead><tbody>${body || '<tr><td colspan="9">Belum ada kelas yang selesai dengan tes.</td></tr>'}</tbody></table></div></div>`,
    line = (first, x) => `<tr>${first.map((t) => `<td>${t}</td>`).join("")}${impactCells(x).map((v) => `<td class="num">${v}</td>`).join("")}</tr>`;
  if (rows.length) $("actions").innerHTML = action(ic(15) + "Unduh rekap (Excel)", "attempt(exportImpact)", "primary");
  $("panel").innerHTML =
    numsHTML([
      ["Peserta hadir", fmt(m.present), `Di ${rows.length} event yang memakai tes`],
      ["Mengerjakan kedua tes", fmt(m.paired), m.present ? rate(m.paired, m.present) + " dari yang hadir" : "Belum ada"],
      ["Rata-rata nilai", m.before === null ? "—" : `${Math.round(m.before)} → ${Math.round(m.after)}`, m.before === null ? `Tampil setelah ${minPaired} peserta` : "Sebelum dan sesudah, dari 100"],
      ["Peserta yang nilainya naik", m.improved === null ? "—" : Math.round(m.improved) + "%", "Dari yang mengerjakan kedua tes"],
    ]) +
    boxHTML(
      "Nilai rata-rata per topik",
      rows.length
        ? `<div class="t-topics">${impactGroups(rows, (e) => e.test)
            .map(([k, x]) => `<div><h3>${esc(testOf(k).name)}</h3>${x.before === null ? "<p>Peserta yang mengerjakan kedua tes masih kurang dari 5.</p>" : `<ul class="d-bars">${[["Sebelum", x.before], ["Sesudah", x.after]].map(([t, v], i) => `<li><span>${t}</span><span><i class="${i ? "" : "before"}" style="width:${v}%"></i></span><b>${Math.round(v)}</b></li>`).join("")}</ul>`}</div>`)
            .join("")}</div>`
        : "<p>Ketua atau sekretaris memilih topik tes di Kegiatan, lalu Atur pendaftaran.</p>",
    ) +
    grid("Per regional", ["Regional", "Event"], impactGroups(rows, (e) => e.region).sort((a, b) => b[1].paired - a[1].paired).map(([r, x]) => line([`<b>${esc(regionName(r))}</b>`, x.events], x)).join("")) +
    grid("Per event", ["Tanggal", "Regional", "Kegiatan"], rows.map((e) => line([humanDate(e.o.detail), esc(regionName(e.region)), `<b class="wrapped">${esc(e.o.t)}</b><small>${esc(testOf(e.test).name)}</small>`], impactOf([e]))).join("")) +
    `<p>Nilai dihitung dari peserta yang mengerjakan kedua tes, dan tidak ditampilkan jika jumlahnya kurang dari ${minPaired}. Event masuk ke sini setelah panitia membuka tes sesudah kelas. Tes ini mengukur pemahaman tepat setelah kelas, bukan perilaku investasi atau hasil jangka panjang.</p>`;
}
function exportImpact() {
  const rows = testedEvents().sort((a, b) => a.o.detail.localeCompare(b.o.detail)),
    heads = ["Event", "Hadir", "Mengerjakan kedua tes", "Nilai sebelum", "Nilai sesudah", "Selisih", "% nilainya naik"],
    cells = (x, skip) => [...(skip ? [] : [x.events]), x.present, x.paired, ...[x.before, x.after, x.gain, x.improved].map((v) => (v === null ? "" : Math.round(v)))].map((v) => [v, typeof v === "number" ? xs.count : xs.text]),
    note = `${site.trial ? "DATA SIMULASI. " : ""}Per ${humanDate(ims.today)}. Nilai 0 sampai 100, dari peserta yang mengerjakan kedua tes. Kosong jika kurang dari ${minPaired} peserta.`,
    sheet = (name, title, first, widths, body) => ({
      name,
      freeze: 4,
      widths,
      rows: [[[title, xs.title]], [[note, xs.note]], [], first.map((t) => [t, xs.head]), ...body],
    }),
    wide = [10, 10, 22, 16, 16, 12, 18];
  saveFile(
    bookFile([
      sheet("Per topik", "Dampak kelas ISP per topik", ["Topik", ...heads], [32, ...wide], [...impactGroups(rows, (e) => e.test).map(([k, x]) => [[testOf(k).name, xs.text], ...cells(x)]), [["Semua topik", xs.text], ...cells(impactOf(rows))]]),
      sheet("Per regional", "Dampak kelas ISP per regional", ["Regional", ...heads], [24, ...wide], impactGroups(rows, (e) => e.region).map(([r, x]) => [[regionName(r), xs.text], ...cells(x)])),
      sheet("Per event", "Dampak kelas ISP per event", ["Tanggal", "Regional", "Kegiatan", "Topik", ...heads.slice(1)], [16, 20, 40, 28, ...wide.slice(1)], rows.map((e) => [[humanDate(e.o.detail), xs.text], [regionName(e.region), xs.text], [e.o.t, xs.text], [testOf(e.test).name, xs.text], ...cells(impactOf([e]), true)])),
    ]),
    `Dampak-kelas-ISP-${ims.today}.xlsx`,
  );
}
