const stages = [
  "Pendaftaran masuk",
  "Seleksi administrasi",
  "Wawancara",
  "Diterima",
  "Tidak diterima",
  "Bergabung sebagai pengurus",
];
let ims = {},
  site = {},
  national = false,
  selected = 0;
const mid = (id) => "ISP-" + String(id).padStart(6, "0");
const formValues = (f) => Object.fromEntries(new FormData(f));
const regionName = (r) =>
  r == null ? "Nasional" : (site.regions || ims.regions)[r];
// Nomor induk regional, misalnya "30 · JOG". Daftarnya ada di induk.py. Hanya untuk dashboard, bukan website publik.
const indukText = (r) => ims.induk[r][1] + " · " + ims.induk[r][0];
const periodName = (id) => ims.terms.find((t) => t.id === id)?.name || "—";
const humanDate = (d) =>
  new Date(d + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const stamp = (d) =>
  new Date(d.replace(" ", "T") + "Z").toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "medium",
    timeStyle: "short",
  });
const opt = (v, n, sel) =>
  `<option value="${esc(v)}" ${String(v) === String(sel) ? "selected" : ""}>${esc(n)}</option>`;
const field = (title, name, v = "", type = "text", extra = "required") =>
  `<label>${title}<input name="${name}" type="${type}" value="${esc(v ?? "")}" ${extra}></label>`;
const area = (title, name, v = "", extra = "required") =>
  `<label>${title}<textarea name="${name}" ${extra}>${esc(v)}</textarea></label>`;
const selectField = (title, name, opts, extra = "") =>
  `<label>${title}<select name="${name}" ${extra}>${opts}</select></label>`;
// Divisi kepengurusan ISP, dipakai di open recruitment dan sebagai saran di data anggota.
const ispDivisions = ["Sekretaris", "Bendahara", "Education", "Research", "Media", "Event", "HR", "Public Relations"];
const badge = (t, tone = "") => `<span class="tag ${tone}">${esc(t)}</span>`;
const stageBadge = (i) =>
  badge(stages[i], i === 4 ? "grey" : i === 3 || i === 5 ? "green" : "");
const action = (t, fn, cls = "") =>
  `<button type="button" class="${cls}" onclick="${fn}">${t}</button>`;
const form = (fields, handler, label = "Simpan") =>
  `<form class="form" onsubmit="submitIMS(event,${handler})">${fields}<button class="primary">${label}</button></form>`;
const listHTML = (arr) =>
  "<ul>" + arr.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>";
const lines = (s) =>
  s
    .split("\n")
    .map((t) => t.trim())
    .filter(Boolean);
const spanHTML = (c) => humanDate(c.start) + " – " + humanDate(c.end);
async function api(path, data) {
  const post = data !== undefined,
    upload = data instanceof FormData;
  const res = await fetch("/api/" + path, {
    method: post ? "POST" : "GET",
    headers: {
      "X-IMS": "1",
      ...(post && !upload ? { "Content-Type": "application/json" } : {}),
    },
    body: upload ? data : JSON.stringify(data),
  });
  const r = await res.json();
  if (!res.ok) {
    if (res.status === 401 && path !== "login")
      (location.replace("/#regional"), location.reload());
    throw Error(r.error || "Gagal menyimpan.");
  }
  return r;
}
async function attempt(fn) {
  try {
    await fn();
  } catch (e) {
    // Pesan tampil di jendela yang terbuka, atau di formulir pendaftaran.
    const place = box.open ? box : document.querySelector(".apply-page form, #ticketTest form");
    if (place) {
      let msg = $("issue");
      if (!msg) {
        msg = document.createElement("p");
        msg.id = "issue";
        msg.role = "alert";
        place.append(msg);
      }
      msg.textContent = e.message;
      msg.scrollIntoView({ block: "nearest" });
    } else notify(e.message);
  }
}
function submitIMS(event, fn) {
  event.preventDefault();
  const f = event.target,
    btn = f.querySelector("button.primary");
  if (btn.disabled) return;
  btn.disabled = true;
  $("issue")?.remove();
  attempt(() => fn(f)).finally(() => (btn.disabled = false));
}
function wideModal(t, b) {
  modal(t, b);
  box.classList.add("wide");
}
box.addEventListener("close", () => {
  if (!box.open) box.classList.remove("wide");
});
async function signOut() {
  await attempt(async () => {
    await api("logout", {});
    location.replace("/");
    location.reload();
  });
}
async function load() {
  ims = await api("dashboard");
  national = ims.role === "Nasional";
  bIndex = ims.region;
  job = rolesB.indexOf(ims.role);
  localRows = ims.reports;
  raw = ims.legacy.regs;
  people = ims.legacy.records;
  src = ims.legacy.src || "";
  site.role = ims.role;
}
async function change(url, data, msg = "Perubahan tersimpan", k = sectionB) {
  const out = await api(url, data);
  await load();
  dash(k);
  notify(msg);
  return out;
}
function loginIMS() {
  modal(
    "Masuk pengurus",
    form(
      field(
        "Email ISP",
        "username",
        "",
        "email",
        `required autocomplete="username" placeholder="nama@${esc(site.domain)}"`,
      ) +
        field(
          "Kata sandi",
          "password",
          "",
          "password",
          'required autocomplete="current-password"',
        ),
      "authenticate",
      "Masuk dashboard",
    ) + `<small>Hanya akun email @${esc(site.domain)} yang bisa masuk. Peran dan wilayah mengikuti penugasan akun.${site.trial ? " Mode demo: pakai akun simulasi yang tampil di terminal." : ""}</small>`,
  );
}
async function authenticate(f) {
  await api("login", formValues(f));
  await launchIMS();
}
async function launchIMS() {
  await load();
  dash(0);
}

let publicView = 0;
const pb = (label, fn, cls = "") => action(label, fn, "portal-btn " + cls);
// Situs terpisah berisi pelatihan pengurus. Dibuka di tab baru.
const learningHub = `<a class="portal-btn" href="https://chamidmuhajir-cmd.github.io/Studycase-isp/" target="_blank" rel="noopener" title="Pelatihan untuk pengurus ISP, dibuka di tab baru">Learning Hub<svg width="13" height="13" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.6" role="img" aria-label="(tab baru)"><path d="M4 2h8v8M12 2 2 12"/></svg></a>`;
async function portal() {
  box.close();
  site = await api("public");
  document.body.className = "real publik";
  $("app").innerHTML = `<main class="public portal isp-public">
    <header class="public-header">
      <button class="home-brand" aria-label="Beranda ISP" onclick="publicPage(0)">${brand}</button>
      <nav id="publicNav" aria-label="Navigasi publik">
        ${pb("Tentang", "publicPage(4)")}${pb("Regional", "publicPage(1)")}${pb("Kegiatan", "publicPage(5)")}${pb("Artikel", "publicPage(2)")}${pb("Kerja Sama", "publicPage(9)")}${learningHub}
      </nav>
      <div class="public-header-actions">
        ${pb("Cek status", "publicPage(6)", "nav-status")}
        ${pb(site.role ? "Dashboard IMS" : "Masuk pengurus", site.role ? "attempt(launchIMS)" : "loginIMS()", "login-link")}
        ${langButton()}
        <button class="menu-toggle" aria-label="Buka menu" aria-expanded="false" onclick="togglePublicMenu(this)">${ic(10, 23)}</button>
      </div>
    </header>
    ${site.trial ? '<div class="public-demo">Versi simulasi · Rekrutmen, agenda, artikel, dan isi dashboard adalah contoh. Formulir tidak mengirim data.</div>' : ""}
    <div id="landing"></div>
    <footer class="public-footer"><div class="footer-content">
      <div class="footer-about"><div class="footer-logo">${brand}</div><p>Komunitas belajar pasar modal untuk investor Indonesia.</p></div>
      <div><h3>Jelajahi ISP</h3>${pb("Beranda", "publicPage(0)")}${pb("Tentang ISP", "publicPage(4)")}${pb("Cari regional", "publicPage(1)")}${pb("Kegiatan ISP", "publicPage(5)")}${pb("Artikel", "publicPage(2)")}${pb("Kerja Sama", "publicPage(9)")}</div>
      <div><h3>Kepengurusan</h3>${pb("Open Recruitment", "showRecruitment()")}${pb("Pantau pendaftaran", "publicPage(6)")}${learningHub}${pb(site.role ? "Dashboard pengurus" : "Login IMS", site.role ? "attempt(launchIMS)" : "loginIMS()")}</div>
      <div><h3>Keamanan</h3>${pb("Waspada penipuan", "publicPage(8)")}${pb("Kebijakan privasi", "publicPage(7)")}</div>
    </div><div class="footer-bottom"><span>© ${new Date().getFullYear()} Investor Saham Pemula</span><span>Konten edukasi, bukan rekomendasi saham · Investasi memiliki risiko.</span></div></footer>
  </main>`;
}
function togglePublicMenu(btn) {
  const open = btn.getAttribute("aria-expanded") !== "true";
  btn.setAttribute("aria-expanded", String(open));
  btn.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
  $("publicNav").classList.toggle("expanded", open);
}
// Urutan menu: Tentang, Regional, Kegiatan, Artikel, Kerja Sama, lalu tautan Learning Hub. Beranda dibuka lewat logo,
// Open Recruitment ada di halaman Kegiatan.
const publicNavOrder = [4, 1, 5, 2, 9];
function markPublicNav(k) {
  const nav = $("publicNav");
  nav.classList.remove("expanded");
  const toggle = document.querySelector(".menu-toggle");
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-label", "Buka menu");
  nav.querySelectorAll("button").forEach((b, i) => {
    const on = publicNavOrder[i] === k;
    b.classList.toggle("current", on);
    if (on) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  });
}
function showRecruitment() {
  showSection("rekrutmen", "Open Recruitment", "recruitment");
}
function showAgenda() {
  showSection("agenda", "Agenda regional", "agendaBox");
}
// Bagian di halaman Kegiatan yang punya alamat sendiri.
function showSection(hash, title, id) {
  setHash(hash);
  if (publicView !== 5) renderPublic(5);
  document.title = title + " · Investor Saham Pemula";
  $(id)?.scrollIntoView({
    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "instant"
      : "smooth",
    block: "start",
  });
}
function renderArticles(limit = site.articles.length) {
  return site.articles.length
    ? '<div class="article-grid">' +
        site.articles
          .slice(0, limit)
          .map(articleCard)
          .join("") +
        "</div>"
    : '<div class="public-empty"><div class="mini-icon">' +
        ic(4, 22) +
        "</div><div><h3>Belum ada artikel terbit</h3><p>Tulisan yang telah disetujui pengurus nasional akan tersedia di sini.</p></div></div>";
}
function regionalResults() {
  const q = $("regionSearch").value.trim().toLowerCase(),
    only = $("regionStatus").value === "open";
  const filtered = site.regions
    .map((n, i) => ({
      n,
      i,
      count: site.openings.filter((o) => o.region === i).length,
    }))
    .filter(
      (r) => ("isp " + r.n.toLowerCase()).includes(q) && (!only || r.count),
    );
  $("regionCount").textContent = filtered.length + " regional";
  if (q || only) peta.find(filtered.map((r) => r.n));
  else if (document.activeElement?.closest(".region-filter")) peta.find(null);
  $("regionCards").innerHTML = filtered.length
    ? filtered
        .map(
          (r) =>
            `<article class="region-tile"><div class="mini-icon">${ic(1, 21)}</div><div><h3><button type="button" class="tile-link" onclick="openRegion(${r.i})">ISP ${esc(r.n)}</button></h3><p>${r.count ? '<span class="availability"><i></i> Pendaftaran terbuka</span>' : "Belum ada rekrutmen terbuka"}</p></div>${r.count ? pb("Lihat rekrutmen", "chooseCity(" + r.i + ")", "text-action") : ""}</article>`,
        )
        .join("")
    : '<div class="public-empty"><p>Tidak ada regional yang sesuai dengan pencarian.</p></div>';
}
// Alamat tiap halaman. Tombol Kembali, muat ulang, dan tautan langsung memakai daftar ini.
const publicRoutes = {
  0: "",
  1: "cari-regional",
  2: "artikel",
  3: "rekrutmen",
  4: "tentang",
  5: "kegiatan",
  6: "status",
  7: "privasi",
  8: "waspada",
  9: "kerja-sama",
};
const contoh = () => (site.trial ? ' <span class="tag tone3">Contoh</span>' : "");
const publicTitles = ["", "Regional", "Artikel", "Open Recruitment", "Tentang", "Kegiatan", "Cek status", "Kebijakan privasi", "Waspada penipuan", "Kerja Sama"];
const dashRoutes = [
  "",
  "arsip",
  "anggota",
  "kegiatan",
  "artikel",
  "keuangan",
  "kpi",
  "isca",
  "rekrutmen",
  "struktur",
  "audit",
  "akun",
  "laporan",
  "kerja-sama",
  "dampak",
];
function setHash(hash) {
  if (location.hash.slice(1) === hash) return;
  history.pushState(null, "", hash ? "#" + hash : location.pathname + location.search);
}
async function route() {
  if (box.open) box.close();
  const hash = location.hash.slice(1),
    inside = hash === "regional" || hash.startsWith("regional/");
  if (inside && site.role) {
    if (!ims.role) await load();
    const [page, id] = hash.slice(9).split("/");
    deskEvent = page === "kegiatan" ? +id || 0 : 0;
    return dash(Math.max(0, dashRoutes.indexOf(page)));
  }
  if (!document.querySelector(".isp-public")) await portal();
  if (hash.startsWith("artikel/")) return showArticle(+hash.slice(8));
  if (hash.startsWith("isp/")) {
    const i = site.regions.findIndex((n) => regionSlug(n) === hash.slice(4));
    if (i >= 0) return showRegion(i);
  }
  if (hash.startsWith("event/") && signupOf(+hash.slice(6))) return showEvent(+hash.slice(6));
  if (hash.startsWith("daftar/") && site.openings.some((c) => c.id === +hash.slice(7))) return showApply(+hash.slice(7));
  const k = +(Object.keys(publicRoutes).find((i) => publicRoutes[i] === hash) ?? 0);
  if (k === 3 || hash === "agenda") {
    renderPublic(5);
    return k === 3 ? showRecruitment() : showAgenda();
  }
  renderPublic(k);
  if (inside) loginIMS();
}
function publicPage(k) {
  setHash(publicRoutes[k]);
  renderPublic(k);
}
function renderPublic(k) {
  publicView = k;
  peta?.stop();
  markPublicNav(k);
  document.title = (publicTitles[k] ? publicTitles[k] + " · " : "") + "Investor Saham Pemula";
  scrollTo(0, 0);
  const landing = $("landing");
  if (k === 1) {
    landing.innerHTML = `<section class="public-inner directory-page"><div class="page-intro"><h1>Temukan ISP di sekitarmu.</h1><p>Cari regional dan lihat apakah sedang membuka pendaftaran kepengurusan.</p></div><div class="region-filter"><label><span>Cari regional</span><input id="regionSearch" type="search" placeholder="Contoh: Yogyakarta" oninput="regionalResults()"></label><label><span>Status rekrutmen</span><select id="regionStatus" onchange="regionalResults()"><option value="">Semua regional</option><option value="open">Pendaftaran terbuka</option></select></label><span id="regionCount" aria-live="polite"></span></div>${petaHTML()}<div id="regionCards" class="region-grid"></div></section>`;
    petaMulai();
    regionalResults();
  } else if (k === 2)
    landing.innerHTML = `<section class="public-inner article-page"><div class="page-intro"><h1>Belajar bersama ISP.</h1><p>Jelajahi tulisan dan wawasan yang diterbitkan komunitas.</p></div>${renderArticles()}</section>`;
  else if (k === 4) landing.innerHTML = aboutPage();
  else if (k === 5) {
    agendaQuery = "";
    landing.innerHTML = activityPage();
    openDivision = "";
    listOpen();
  }
  else if (k === 6) trackPage();
  else if (k === 7) landing.innerHTML = privacyPage();
  else if (k === 8) landing.innerHTML = warningPage();
  else if (k === 9) landing.innerHTML = partnerPage();
  else {
    landing.innerHTML = homePage();
    startHome();
  }
}

let openDivision = "";
function pickDivision(i) {
  openDivision = ispDivisions[i] || "";
  document
    .querySelectorAll("#divisionFilter button")
    .forEach((b, n) => b.setAttribute("aria-pressed", n === i + 1));
  listOpen();
}
function listOpen() {
  const i = $("cityFilter").value,
    query = $("jobFilter").value.trim().toLowerCase();
  const cards = site.openings.filter(
    (c) =>
      (i === "" || c.region === +i) &&
      c.slots.some(
        (x) =>
          (!openDivision || x.division === openDivision) &&
          (x.division + " " + x.position).toLowerCase().includes(query),
      ),
  );
  $("openList").innerHTML = cards.length
    ? '<div class="grid directory">' +
      cards
        .map(
          (c) =>
            `<article class="card opening">${badge("ISP " + regionName(c.region), "green")}<h2>${esc(c.title)}</h2><p>${ic(3, 16)} Tutup ${humanDate(c.end)}</p><div class="chips">${[...new Set(c.slots.map((x) => x.division))].map((x) => badge(x)).join("")}</div>${action("Detail & daftar " + ic(16, 16), "applyForm(" + c.id + ")", "primary")}</article>`,
        )
        .join("") +
      "</div>"
    : '<div class="card empty notice">' +
      ic(3, 25) +
      "<h2>" +
      (site.openings.length
        ? "Tidak ada posisi yang cocok"
        : "Belum ada pendaftaran terbuka") +
      "</h2><p>" +
      (site.openings.length
        ? "Coba ubah regional, divisi, atau kata pencarian."
        : "Saat regional membuka pendaftaran, posisi yang tersedia akan muncul di sini.") +
      "</p></div>";
}
const contacts = (m) =>
  field("Nama lengkap", "name", m.name, "text", "required maxlength=120") +
  '<div class="pair">' +
  field("Email", "email", m.email, "email", "required maxlength=180") +
  field(
    "WhatsApp",
    "phone",
    m.phone,
    "tel",
    'required maxlength=28 placeholder="08…"',
  ) +
  "</div>" +
  field(
    "Institusi atau pekerjaan",
    "institution",
    m.institution,
    "text",
    "required maxlength=160",
  );
const isTouch = navigator.maxTouchPoints > 1;
// Di HP dan tablet, berkas yang tidak cocok dengan saringan hanya tampak abu-abu tanpa penjelasan.
// Karena itu semua berkas boleh dipilih di sana, lalu diperiksa dan dijelaskan di formulir.
const fileFilter = (types) => (isTouch ? "" : `accept="${types}"`);
async function checkPDF(input, max) {
  const files = [...input.files],
    label = input.closest("label");
  let note = label.nextElementSibling;
  if (!note?.classList.contains("file-note")) {
    note = Object.assign(document.createElement("div"), { className: "file-note" });
    note.setAttribute("role", "status");
    label.after(note);
  }
  const show = (bad, text) => {
    note.classList.toggle("bad", bad);
    note.textContent = text;
    if (bad) input.value = "";
  };
  if (!files.length) return show(false, input.required ? "Belum ada berkas terpilih." : "");
  if (files.length > max) return show(true, `Paling banyak ${max} berkas. Pilih lagi.`);
  for (const f of files) {
    if (f.size > 3e6) return show(true, `${f.name} berukuran ${(f.size / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 })} MB. Batasnya 3 MB.`);
    let head;
    try {
      head = await f.slice(0, 5).text();
    } catch {
      return show(true, `${f.name} belum bisa dibaca. Jika tersimpan di iCloud atau Google Drive, unduh dulu ke perangkat, lalu pilih lagi.`);
    }
    if (head !== "%PDF-") return show(true, `${f.name} bukan PDF. Simpan atau ekspor dulu sebagai PDF, lalu pilih lagi.`);
  }
  show(false, "Terpilih: " + files.map((f) => f.name).join(", "));
}
// Halaman sendiri, bukan jendela melayang, supaya pemilih berkas di HP dan tablet terbuka seperti biasa.
function applyForm(id) {
  setHash("daftar/" + id);
  showApply(id);
}
function showApply(id) {
  const c = site.openings.find((c) => c.id === id),
    preferred = c.slots.find((x) => x.division === openDivision);
  publicView = -1;
  peta?.stop();
  markPublicNav(5);
  document.title = c.title + " · Investor Saham Pemula";
  $("landing").innerHTML = `<section class="public-inner apply-page">${pb("← Open Recruitment", "showRecruitment()", "text-action")}<h1>${esc(c.title)}</h1>${
    `<p class="hold">Versi simulasi. Isian tidak dikirim atau disimpan, jadi jangan masukkan data asli.</p><p>ISP ${esc(regionName(c.region))} · ${spanHTML(c)} WIB</p><div class="pair info"><div><b>Persyaratan</b><div class="prose">${esc(c.requirements)}</div></div><div><b>Jadwal seleksi</b>${listHTML(c.stages.map((s) => s.replace(/\d{4}-\d{2}-\d{2}/g, humanDate)))}</div></div>` +
      form(
        `<input type="hidden" name="campaign" value="${id}">` +
          selectField(
            "Divisi dan posisi",
            "slot",
            c.slots
              .map((x) =>
                opt(
                  x.id,
                  x.division + " · " + x.position + " (kuota " + x.quota + ")",
                  preferred?.id,
                ),
              )
              .join(""),
          ) +
          contacts({}) +
          c.questions
            .map((q, i) =>
              area(esc(q), "answer" + i, "", "required maxlength=1500"),
            )
            .join("") +
          field(
            "CV · PDF hingga 3 MB (di simulasi boleh dikosongkan)",
            "cv",
            "",
            "file",
            'onchange="checkPDF(this,1)" ' + fileFilter(".pdf,application/pdf"),
          ) +
          field(
            "Dokumen pendukung · hingga 3 PDF, masing-masing 3 MB",
            "attachments",
            "",
            "file",
            'multiple onchange="checkPDF(this,3)" ' + fileFilter(".pdf,application/pdf"),
          ) +
          (isTouch ? `<small>Di HP atau tablet, tekan tombol pilih berkas, lalu Files atau Pilih File untuk membuka berkas di perangkat. CV berupa foto atau Word perlu disimpan sebagai PDF dulu.</small>` : "") +
          `<label class="check"><input type="checkbox" name="consent" value="yes" required>Saya setuju data digunakan untuk seleksi dan pendataan pengurus ISP jika bergabung. ${adultNote}</label>${policyLink()}`,
        "sendApplication",
        "Coba kirim (simulasi)",
      )
  }</section>`;
  scrollTo(0, 0);
}
function dash(k) {
  if (!ims.role) return loginIMS();
  const items = national
    ? [0, 5, 12, 2, 3, 14, 13, 8, 9, ...(ims.sim ? [6] : []), 11, 10]
    : [0, 2, 8, 9, 3, 4, 5, 6, 7, 10, ...(ims.hasArchive ? [1] : [])];
  if (!items.includes(k)) k = 0;
  box.close();
  document.body.className = "real";
  sectionB = k;
  setHash(k ? "regional/" + dashRoutes[k] + (k === 3 && deskEvent ? "/" + deskEvent : "") : "regional");
  const title = national ? "ISP Nasional" : "ISP " + regionName(bIndex);
  document.title = modules[k] + " · " + title;
  const waiting = (n) => {
    const total = waitingFor(n).length;
    return total ? `<span class="count" aria-label="${total} menunggu">${total}</span>` : "";
  };
  $("app").innerHTML =
    `<aside id="side"><div class="spread">${brand}<button class="mobile" aria-label="Tutup menu" onclick="side.classList.remove('open')">${ic(12)}</button></div><small class="side-title">${esc(title)}</small>${items.map((i) => action(ic([0, 4, 2, 3, 4, 5, 6, 7, 13, 3, 4, 2, 4, 7, 6][i]) + modules[i] + waiting(i), "deskEvent=0;dash(" + i + ")", k === i ? "on" : "")).join("")}${national && ims.hasArchive ? action(ic(1) + "Arsip formulir", "openArchive()") : ""}<div class="bottom">${action(ic(8) + "Website ISP", "openPublic()")}${action(ic(17) + "Ganti kata sandi", "passwordForm()")}${action(ic(16) + "Keluar", "signOut()")}</div></aside>
 <main class="workspace"><header><div class="row"><button class="mobile" aria-label="Menu" onclick="side.classList.add('open')">${ic(10)}</button><b>${esc(title)}</b>${site.trial ? '<span class="tag tone3">Data simulasi</span>' : ""}</div><div class="row"><button onclick="attempt(refreshIMS)" aria-label="Muat ulang">Perbarui</button><span class="avatar hide">${national ? "AN" : ims.role[0] + "R"}</span><b class="hide">${national ? "Admin Nasional" : ims.role + " Regional"}<small>${esc(ims.user || "")}</small></b></div></header>
 <section><div class="spread title"><div><h1 id="heading">${modules[k]}</h1><p id="subheading">${["", "Arsip regional", "Direktori anggota dan riwayat jabatan", "Agenda regional", "Tulisan regional", "Buku kas regional", "Evaluasi regional", "Komisi regional", "Pendaftaran dan seleksi pengurus", "Masa bakti, divisi, dan jabatan", "500 aktivitas terakhir · WIB", "Siapa saja yang bisa masuk dashboard", "Artikel, kegiatan, dan transaksi dari semua regional", "Pesan dari halaman Kerja Sama di website", "Hasil tes sebelum dan sesudah kelas dari semua regional"][k]}</p></div><div class="row wrap" id="actions"></div></div><div id="panel"></div></section></main>`;
  const panel = $("panel");
  if (k === 0) overviewIMS();
  else if (k === 2) memberPage();
  else if (k === 3) eventsPage();
  else if (k === 5) cashPage();
  else if (k === 8) recruitPage();
  else if (k === 9) termsPage();
  else if (k === 11) accountPage();
  else if (k === 12) nationalReports();
  else if (k === 13) partnersPage();
  else if (k === 14) impactPage();
  else if (k === 10)
    panel.innerHTML = table(
      "Aktivitas",
      ["Waktu", "Akun", "Regional", "Aktivitas", "Referensi"],
      ims.audit.map((o) =>
        tr([
          stamp(o.stamp),
          esc(o.actor),
          regionName(o.region),
          esc(o.action),
          esc(o.target),
        ]),
      ),
    );
  else panel.innerHTML = legacy(k);
  scrollTo(0, 0);
}
function openPublic() {
  attempt(async () => {
    await portal();
    publicPage(0);
  });
}
async function refreshIMS() {
  await load();
  dash(sectionB);
}
// A future appointment should not prematurely hide the incumbent assignment.
function currentPost(m) {
  const effective = (h) =>
    !h.term || ims.terms.find((t) => t.id === h.term)?.start <= ims.today;
  if (effective(m)) return m;
  const x = ims.history.find((h) => h.member === m.id && effective(h));
  return x
    ? {
        ...m,
        active: x.active,
        term: x.term,
        position: x.position,
        division: x.division,
        officer: x.officer,
      }
    : m;
}
function serving(m) {
  let t = ims.terms.find((t) => t.id === m.term);
  return (
    m.active && m.officer && t && t.start <= ims.today && t.end >= ims.today
  );
}
const countStage = (rows, arr) =>
  sum(rows.filter((x) => !arr || arr.includes(x.stage)).map((x) => x.total));
const rate = (a, b) =>
  b
    ? ((100 * a) / b).toLocaleString("id-ID", { maximumFractionDigits: 1 }) +
      "%"
    : "—";
function availability(c) {
  if (c.state !== "Terbit") return c.state;
  if (c.start > ims.today) return "Terjadwal";
  if (c.end < ims.today) return "Berakhir";
  return c.slots.some((x) => occupied(x) < x.quota) ? "Terbuka" : "Penuh";
}
function occupied(x) {
  return countStage(
    ims.metrics.filter((m) => m.slot === x.id),
    [3, 5],
  );
}
function historyHTML(rows) {
  return table(
    "Riwayat kepengurusan",
    ["Dicatat (WIB)", "Nama", "Periode", "Divisi", "Jabatan", "Status"],
    rows.map((x) =>
      tr([
        stamp(x.stamp),
        esc(ims.members.find((m) => m.id === x.member)?.name || mid(x.member)),
        esc(periodName(x.term)),
        esc(x.division),
        esc(x.position || "Anggota"),
        x.active ? (x.officer ? "Pengurus" : "Anggota") : "Nonaktif",
      ]),
    ),
  );
}
function structure(i) {
  let members = ims.members
    .filter((m) => m.region === i && m.active)
    .map(currentPost)
    .filter(serving)
    .sort((a, b) => a.division.localeCompare(b.division));
  wideModal(
    "ISP " + esc(regionName(i)),
    table(
      "Struktur aktif",
      ["Divisi", "Jabatan", "Nama", "Periode"],
      members.map((m) =>
        tr([
          esc(m.division),
          esc(m.position),
          esc(m.name),
          esc(periodName(m.term)),
        ]),
      ),
    ) + historyHTML(ims.history.filter((h) => h.region === i)),
  );
}
function termsPage() {
  $("actions").innerHTML =
    (national ? "" : action("Tambah divisi / jabatan", "labelForm()")) +
    action(ic(13) + "Tambah periode", "termForm()", "primary");
  $("panel").innerHTML =
    table(
      "Periode kepengurusan",
      ["Lingkup", "Periode", "Mulai", "Selesai", ""],
      ims.terms.map((t) =>
        tr([
          regionName(t.region),
          esc(t.name),
          humanDate(t.start),
          humanDate(t.end),
          national || t.region === bIndex
            ? action("Edit", "termForm(" + t.id + ")", "link")
            : "Diatur nasional",
        ]),
      ),
    ) +
    table(
      "Divisi dan jabatan",
      ["Regional", "Jenis", "Nama"],
      ims.labels.map((t) =>
        tr([
          regionName(t.region),
          t.kind === "division" ? "Divisi" : "Jabatan",
          esc(t.name),
        ]),
      ),
    );
}
function termForm(id) {
  let t = ims.terms.find((x) => x.id === id) || {};
  modal(
    "Periode kepengurusan",
    form(
      (id ? field("", "id", id, "hidden") : ``) +
        (national
          ? selectField(
              "Lingkup",
              "region",
              opt("", "Nasional", t.region) +
                ims.regions.map((x, i) => opt(i, x, t.region)).join(""),
              id ? "disabled" : "",
            )
          : "") +
        field("Nama periode", "name", t.name, "text", "required maxlength=60") +
        '<div class="pair">' +
        field("Mulai", "start", t.start || ims.today, "date") +
        field("Selesai", "end", t.end, "date") +
        "</div>",
      "saveTerm",
    ),
  );
}
async function saveTerm(f) {
  let d = formValues(f);
  if (national && d.id) d.region = ims.terms.find((t) => t.id === +d.id).region;
  await change("terms", d);
}
function labelForm() {
  modal(
    "Tambah struktur",
    form(
      selectField(
        "Jenis",
        "kind",
        opt("division", "Divisi") + opt("position", "Jabatan"),
      ) + field("Nama", "name", "", "text", "required maxlength=80"),
      "saveLabel",
    ),
  );
}
async function saveLabel(f) {
  await change("labels", formValues(f));
}
function memberPage() {
  if (!national)
    $("actions").innerHTML =
      action("Impor / ekspor", "importForm()") +
      action(ic(13) + "Tambah anggota", "memberForm()", "primary");
  const choices = (id, title, pairs) =>
    `<select id="${id}" aria-label="${title}" onchange="memberRows()">${opt("", title) + pairs.map(([i, n]) => opt(i, n)).join("")}</select>`;
  $("panel").innerHTML =
    `<div class="row wrap filters"><div class="search">${ic(14)}<input id="keyword" type="search" aria-label="Cari anggota" oninput="memberRows()" placeholder="Cari nama, ID, jabatan…"></div>${
      national
        ? choices(
            "rFilter",
            "Semua regional",
            ims.regions.map((n, i) => [i, n]),
          )
        : ""
    }${choices("kindFilter", "Semua jenis", [
      [1, "Pengurus"],
      [0, "Anggota biasa"],
    ])}${choices(
      "dFilter",
      "Semua divisi",
      [
        ...new Set(
          ims.labels.filter((x) => x.kind === "division").map((x) => x.name),
        ),
      ].map((n) => [n, n]),
    )}${choices(
      "termFilter",
      "Semua periode",
      ims.terms.map((t) => [
        t.id,
        (national ? regionName(t.region) + " · " : "") + t.name,
      ]),
    )}${choices("activeFilter", "Semua status", [
      [1, "Aktif"],
      [0, "Nonaktif"],
    ])}</div><div id="memberList"></div>`;
  memberRows();
}
function memberRows() {
  const filter = (key, v) => !$(key)?.value || $(key).value === String(v);
  let items = ims.members.filter(
    (m) =>
      filter("rFilter", m.region) &&
      filter("dFilter", m.division) &&
      filter("activeFilter", m.active) &&
      filter("termFilter", m.term) &&
      filter("kindFilter", m.officer) &&
      [mid(m.id), m.name, m.position, m.email, m.phone, m.institution]
        .join(" ")
        .toLowerCase()
        .includes($("keyword").value.toLowerCase().trim()),
  );
  $("memberList").innerHTML = table(
    items.length + " anggota",
    [
      "Nama / ID",
      "Regional",
      "Divisi & jabatan",
      "Periode",
      "Status anggota",
      "",
    ],
    items.map((m) =>
      tr([
        `<div class="row">${m.hasPhoto ? '<img class="avatar" alt="" src="/api/photo/' + m.id + '" loading="lazy">' : ""}<div><b>${esc(m.name)}</b><small>${mid(m.id)}</small></div></div>`,
        regionName(m.region),
        esc(m.division || "—") +
          "<small>" +
          esc(m.position || "Anggota") +
          "</small>",
        esc(periodName(m.term)),
        badge(m.active ? "Aktif" : "Nonaktif", m.active ? "green" : "grey"),
        action("Detail", "memberDetail(" + m.id + ")", "link"),
      ]),
    ),
  );
}
function memberDetail(id) {
  let m = ims.members.find((m) => m.id === id);
  wideModal(
    esc(m.name),
    `<p>${mid(id)} · ISP ${regionName(m.region)} · Sejak ${humanDate(m.joined)}</p>` +
      (national
        ? ""
        : `${m.hasPhoto ? '<img class="portrait" alt="Foto anggota" src="/api/photo/' + id + '">' : ""}<p>${esc(m.institution)} · ${esc(m.email)} · +${esc(m.phone)}</p><div class="row wrap">${action("Edit anggota", "memberForm(" + id + ")", "primary")}${m.active ? action("Nonaktifkan", "deactivate(" + id + ")") : ""}</div>`) +
      historyHTML(ims.history.filter((x) => x.member === id)),
  );
}
function deactivate(id) {
  if (!confirm("Nonaktifkan anggota ini dan simpan riwayatnya?")) return;
  let m = ims.members.find((m) => m.id === id);
  attempt(() => change("members", { ...m, active: 0 }));
}
function importForm() {
  modal(
    "Impor dan ekspor anggota",
    `<div class="row wrap"><a class="btn" href="/api/sheet/xlsx?template=1">Templat Excel</a><a class="btn" href="/api/sheet/csv?template=1">Templat CSV</a></div><p>Impor menambahkan anggota baru ke regional ini. Isi jenis Anggota atau Pengurus, tanggal YYYY-MM-DD, dan status Aktif atau Nonaktif. Periode harus sudah ada. ID dibuat otomatis. Maksimal 500 baris.</p>` +
      form(
        field(
          "Excel atau CSV hingga 2 MB",
          "sheet",
          "",
          "file",
          'required ' + fileFilter(".xlsx,.csv"),
        ),
        "importMembers",
        "Impor anggota",
      ) +
      '<b>Ekspor seluruh anggota regional</b><div class="row"><a class="btn" href="/api/sheet/xlsx">Excel</a><a class="btn" href="/api/sheet/csv">CSV</a></div>',
  );
}
async function importMembers(f) {
  const r = await change("import", new FormData(f));
  notify(r.count + " anggota ditambahkan");
}
// Periode nasional hanya untuk dibaca regional, jadi tidak ditawarkan di formulir.
const ownTerms = () => ims.terms.filter((t) => t.region === bIndex);
const termsSelect = (id, req = false) =>
  selectField(
    "Periode kepengurusan",
    "term",
    opt("", req ? "Pilih periode" : "Tanpa periode") +
      ownTerms().map((t) => opt(t.id, t.name, id)).join(""),
    req ? "required" : "",
  );
const labelsHTML = () =>
  ["division", "position"]
    .map(
      (kind) =>
        `<datalist id="${kind}">${[
          ...new Set([
            ...(kind === "division" ? ispDivisions : []),
            ...ims.labels.filter((x) => x.kind === kind).map((x) => x.name),
          ]),
        ]
          .map((x) => opt(x, x))
          .join("")}</datalist>`,
    )
    .join("");
const assignment = (m, required = "") =>
  field(
    "Divisi",
    "division",
    m.division,
    "text",
    required + ' list="division" maxlength=80',
  ) +
  field(
    "Jabatan",
    "position",
    m.position,
    "text",
    required + ' list="position" maxlength=80',
  );
function memberForm(id) {
  let m = ims.members.find((x) => x.id === id) || {};
  wideModal(
    id ? "Edit " + mid(id) : "Tambah anggota",
    form(
      (id ? field("", "id", id, "hidden") : "") +
        contacts(m) +
        field(
          "Foto profil · JPG, PNG atau WebP hingga 2 MB",
          "photo",
          "",
          "file",
          'accept="image/jpeg,image/png,image/webp"',
        ) +
        '<div class="pair">' +
        selectField(
          "Jenis",
          "officer",
          opt(0, "Anggota", m.officer) + opt(1, "Pengurus", m.officer),
        ) +
        selectField(
          "Status",
          "active",
          opt(1, "Aktif", m.active) + opt(0, "Nonaktif", m.active),
        ) +
        assignment(m) +
        termsSelect(m.term) +
        field("Bergabung", "joined", m.joined || ims.today, "date") +
        "</div>" +
        labelsHTML() +
        "<small>Untuk pengurus, isi divisi, jabatan dan periode. Tambahkan periode melalui menu Periode & struktur.</small>",
      "saveMember",
    ),
  );
}
async function saveMember(f) {
  await change("members", new FormData(f));
}

function recruitPage() {
  if (!national)
    $("actions").innerHTML = action(
      ic(13) + "Buat rekrutmen",
      "campaignForm()",
      "primary",
    );
  let current =
    ims.campaigns.find((c) => c.id === selected) || ims.campaigns[0];
  selected = current?.id || 0;
  $("panel").innerHTML =
    table(
      "Periode rekrutmen",
      [
        "Rekrutmen",
        "Pendaftaran",
        "Status",
        "Pendaftar",
        "Diterima¹",
        "Bergabung",
        "",
      ],
      ims.campaigns.map((c) => {
        let rows = ims.metrics.filter((x) => x.campaign === c.id);
        return tr([
          "<b>" +
            esc(c.title) +
            "</b><small>" +
            esc(regionName(c.region)) +
            " · " +
            esc(periodName(c.term)) +
            "</small>",
          spanHTML(c),
          badge(
            availability(c),
            availability(c) === "Terbuka" ? "green" : "grey",
          ),
          countStage(rows),
          countStage(rows, [3, 5]),
          countStage(rows, [5]),
          action(
            "Detail",
            "selected=" +
              c.id +
              ";recruitPage();document.getElementById(&quot;selection&quot;).scrollIntoView()",
            "link",
          ),
        ]);
      }),
    ) +
    '<p>¹ Termasuk yang bergabung. Waktu pendaftaran mengikuti WIB.</p><div id="selection"></div>';
  if (!current) return;
  let c = current,
    rows = ims.metrics.filter((x) => x.campaign === c.id);
  $("selection").innerHTML =
    `<div class="card notice"><div class="spread wrap"><div><h2>${esc(c.title)}</h2><p>ISP ${regionName(c.region)} · ${esc(periodName(c.term))}</p></div><div class="row wrap">${national ? "" : (!rows.length ? action("Edit", "campaignForm(" + c.id + ")") : "") + action(c.state === "Terbit" ? "Tutup pendaftaran" : c.state === "Draf" ? "Publikasikan" : "Buka kembali", "toggleCampaign()", "primary")}</div></div>
 <div class="chips">${c.slots.map((x) => badge(x.division + " · " + x.position + " — " + occupied(x) + "/" + x.quota + " terisi")).join("")}</div><details><summary>Persyaratan, jadwal, dan pertanyaan</summary><div class="prose">${esc(c.requirements)}</div>${listHTML(c.stages)}${listHTML(c.questions)}</details>
 <div class="row wrap tabs">${action("Semua " + countStage(rows), "candidateRows(-1)", "on")}${stages.map((s, i) => action(s + " " + countStage(rows, [i]), "candidateRows(" + i + ")")).join("")}</div></div><div id="pipeline"></div>`;
  if (!national) candidateRows(-1);
  else
    $("pipeline").innerHTML = table(
      "Distribusi kandidat",
      ["Posisi", ...stages],
      c.slots.map((x) =>
        tr([
          esc(x.division + " · " + x.position),
          ...stages.map((_, i) =>
            countStage(
              rows.filter((m) => m.slot === x.id),
              [i],
            ),
          ),
        ]),
      ),
    );
  if (national)
    document.querySelectorAll("#selection .tabs button").forEach((b) =>
      b.replaceWith(
        Object.assign(document.createElement("span"), {
          textContent: b.textContent,
          className: "tag",
        }),
      ),
    );
}
function toggleCampaign() {
  let c = ims.campaigns.find((c) => c.id === selected);
  attempt(() =>
    change("campaigns/" + selected + "/state", {
      state: c.state === "Terbit" ? "Ditutup" : "Terbit",
    }),
  );
}
function slotFields(x = {}) {
  // Divisi lama di luar daftar tetap bisa dipilih saat rekrutmennya diedit.
  const names = [...new Set([...ispDivisions, x.division].filter(Boolean))];
  return `<div class="slot">${selectField("Divisi", "division", opt("", "Pilih divisi") + names.map((n) => opt(n, n, x.division)).join(""), "required")}${field("Jabatan", "position", x.position, "text", 'required list="position" maxlength=80')}${field("Kuota", "quota", x.quota || 1, "number", "required min=1 max=10000")}${action("Hapus", "this.parentElement.remove()", "link")}</div>`;
}
function campaignForm(id) {
  if (!ownTerms().length) {
    modal(
      "Tambahkan periode dahulu",
      action("Atur periode", "dash(9);termForm()", "primary"),
    );
    return;
  }
  let c = ims.campaigns.find((o) => o.id === id) || {
    slots: [{}],
    questions: [],
    stages: [],
  };
  wideModal(
    id ? "Edit rekrutmen" : "Buat rekrutmen",
    form(
      (id ? field("", "id", id, "hidden") : "") +
        field(
          "Judul rekrutmen",
          "title",
          c.title,
          "text",
          "required maxlength=120",
        ) +
        termsSelect(c.term, true) +
        '<div class="pair">' +
        field("Mulai pendaftaran", "start", c.start || ims.today, "date") +
        field("Tutup pendaftaran", "end", c.end, "date") +
        '</div><div id="slots">' +
        c.slots.map(slotFields).join("") +
        "</div>" +
        labelsHTML() +
        action(
          ic(13) + "Tambah posisi",
          `document.getElementById('slots').insertAdjacentHTML('beforeend',slotFields())`,
        ) +
        area(
          "Persyaratan",
          "requirements",
          c.requirements,
          "required maxlength=4000",
        ) +
        area(
          "Tahapan dan jadwal seleksi · satu per baris",
          "stages",
          c.stages.join("\n"),
          'required placeholder="Seleksi administrasi — 10 Januari&#10;Wawancara — 12 Januari"',
        ) +
        area(
          "Pertanyaan tambahan · satu per baris (opsional)",
          "questions",
          c.questions.join("\n"),
          "",
        ) +
        selectField(
          "Publikasi",
          "state",
          opt("Draf", "Simpan draf", c.state) +
            opt("Terbit", "Terbitkan sesuai tanggal", c.state) +
            opt("Ditutup", "Ditutup", c.state),
        ),
      "saveCampaign",
      "Simpan rekrutmen",
    ),
  );
}
async function saveCampaign(f) {
  let x = formValues(f);
  x.slots = [...f.querySelectorAll(".slot")].map((el) =>
    Object.fromEntries(
      [...el.querySelectorAll("input, select")].map((i) => [i.name, i.value]),
    ),
  );
  x.stages = lines(x.stages);
  x.questions = lines(x.questions);
  selected = (await api("campaigns", x)).id;
  await refreshIMS();
  notify("Rekrutmen tersimpan");
}
function candidateRows(i) {
  if (national) return;
  document
    .querySelectorAll("#selection .tabs button")
    .forEach((b, j) => b.classList.toggle("on", i + 1 === j));
  let c = ims.campaigns.find((c) => c.id === selected);
  let rows = ims.candidates.filter(
    (x) => x.campaign === selected && (i < 0 || x.stage === i),
  );
  $("pipeline").innerHTML = table(
    "Kandidat · " + rows.length,
    ["Nama", "Posisi", "Status", "Nilai", "Wawancara (WIB)", ""],
    rows.map((x) => {
      let slot = c.slots.find((s) => s.id === x.slot);
      return tr([
        esc(x.name) + "<small>" + x.number + " · " + stamp(x.stamp) + "</small>",
        esc(slot.division + " · " + slot.position),
        stageBadge(x.stage),
        x.score ?? "—",
        esc(x.interview.replace("T", " ") || "—"),
        action("Tinjau", "attempt(()=>reviewCandidate(" + x.id + "))", "link"),
      ]);
    }),
  );
}
async function reviewCandidate(id) {
  let x = await api("candidates/" + id),
    c = ims.campaigns.find((c) => c.id === x.campaign),
    slot = c.slots.find((s) => s.id === x.slot);
  let next = [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 4], [4], [5]][x.stage];
  const review =
    field("", "id", id, "hidden") +
    field("", "before", x.stage, "hidden") +
    selectField(
      "Status seleksi",
      "stage",
      next.map((i) => opt(i, stages[i], x.stage)).join(""),
    ) +
    '<div class="pair">' +
    field("Penilaian · 0–100", "score", x.score, "number", "min=0 max=100") +
    field("Wawancara · WIB", "interview", x.interview, "datetime-local", "") +
    "</div>" +
    area("Catatan internal", "notes", x.notes, "maxlength=4000");
  wideModal(
    esc(x.name),
    `<div>${stageBadge(x.stage)}<p>No. pendaftar <b>${x.number}</b></p><p>${esc(slot.division + " · " + slot.position)} · ${esc(x.institution)}</p><p>${esc(x.email)} · +${esc(x.phone)}</p></div><div class="row wrap">${x.documents.map((d) => `<a class="btn" href="/api/files/${d.id}">${ic(15, 16)}${esc(d.kind)}</a>`).join("")}</div>${c.questions.map((q, i) => `<div><b>${esc(q)}</b><p class="prose">${esc(x.answers[i])}</p></div>`).join("")}` +
      (x.stage === 5
        ? `<p>${mid(x.member)} · Nilai ${x.score ?? "—"}</p><p class="prose">${esc(x.notes)}</p>`
        : form(review, "saveReview", "Simpan penilaian & status")) +
      (x.stage === 3
        ? `<div class="info">${x.existing ? "Kontak cocok dengan " + mid(x.existing) + ". Periksa identitas sebelum memperbarui kepengurusan." : "Konfirmasi setelah kandidat menyatakan bergabung."}</div>` +
          action(
            "Konfirmasi bergabung",
            "joinCandidate(" + id + "," + x.existing + ")",
            "confirm",
          )
        : ""),
  );
}
async function saveReview(f) {
  let d = formValues(f);
  await change("candidates/" + d.id, d, "Seleksi diperbarui");
}
function joinCandidate(id, existing) {
  if (
    confirm(
      existing
        ? "Perbarui jabatan " + mid(existing) + " dan simpan riwayat lama?"
        : "Tambahkan sebagai pengurus regional?",
    )
  )
    attempt(async () => {
      let r = await change("candidates/" + id + "/join", {
        confirm: true,
        existing,
      });
      notify("Pengurus terhubung ke " + mid(r.id));
    });
}
function chooseCity(i) {
  renderPublic(5);
  $("cityFilter").value = i;
  listOpen();
  showRecruitment();
}
async function startIMS() {
  site = await api("public");
  await route();
}
window.addEventListener("popstate", () => attempt(route));
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
attempt(startIMS);
