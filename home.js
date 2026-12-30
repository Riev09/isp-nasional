// Beranda publik. Ubah kata judul, foto, dan keterangannya di heroWords.
// Kata, berkas foto, tinggi batang, titik fokus foto, keterangan foto
const heroWords = [
  ["nol", "kegiatan-4", 0.5, "72%", "Peserta menyimak pemaparan narasumber."],
  ["teman", "kegiatan-5", 0.66, "50%", "Anggota ISP berfoto bersama di luar ruangan."],
  ["kotamu", "kegiatan-3", 0.83, "55%", "Peserta kegiatan ISP di dalam ruangan."],
  ["komunitas", "kegiatan-1", 1, "62%", "Peserta memenuhi aula kegiatan ISP."],
];
const joinWays = [
  [4, "Belajar investasi", "Pahami dasar pasar modal dan risikonya lewat kelas dan diskusi.", "publicPage(5)"],
  [1, "Temukan komunitas", "Cari regional ISP dan bertemu teman belajar di kotamu.", "publicPage(1)"],
  [2, "Jadi pengurus", "Pilih divisi sesuai minat dan ikut menjalankan kegiatan.", "showRecruitment()"],
];
const calm = matchMedia("(prefers-reduced-motion: reduce)");
let heroNow = 0,
  homeSeen;

function homePage() {
  return `<div class="home">
  <div class="h-hero"><div class="h-in">
    <h1><span class="sr-only">Belajar saham, mulai dari nol, teman, kotamu, dan komunitas.</span><span aria-hidden="true">Belajar saham,<br>mulai dari <span class="h-slot" id="heroSlot"><span>nol.</span></span></span></h1>
    <div class="h-stage" id="heroStage">
      <div class="h-bars" id="heroBars" role="group" aria-label="Pilih kata judul dan fotonya">${heroWords
        .map(
          ([w, f, h, p], i) =>
            `<button type="button" class="h-bar" aria-pressed="${!i}" onclick="showWord(${i})" style="--h:${h};--p:${p};--d:${i * 0.12}s"><span class="h-pic"><img src="${f}.jpg" alt=""></span><b>${w}</b><i></i></button>`,
        )
        .join("")}</div>
      <div class="h-ctl"><span id="heroCap">${heroWords[0][4]}</span><button type="button" id="heroPause" onclick="pauseHero(this)">Jeda animasi</button></div>
    </div>
    <div class="h-say"><p>Kenali pasar modal, temukan teman belajar, dan ambil bagian dalam komunitas investor di berbagai regional.</p>
      <div class="hero-buttons">${pb("Temukan regional", "publicPage(1)", "filled")}${pb("Cari event", "showAgenda()", "outlined")}</div></div>
  </div></div>
  <div class="h-nums"><div class="h-in"><dl>
    <div><dt>Tahun ISP berdiri</dt><dd>2014</dd></div>
    <div><dt>Regional aktif</dt><dd data-n="${site.regions.length}">${site.regions.length}</dd></div>
    <div><dt>Pengurus di seluruh jaringan</dt><dd data-n="1000" data-s="+">1.000+</dd></div>
    <div><dt>Partisipan media sosial</dt><dd data-n="300000" data-s="+">300.000+</dd></div>
  </dl><p>Jumlah pengurus dan partisipan menurut data ISP per November 2026.</p></div></div>
  <section class="h-block"><div class="h-in h-head"><div data-in><h2>Belajar lebih seru kalau ramai-ramai.</h2><p class="h-lead">Kelas, pertemuan regional, dan acara nasional ISP dalam foto.</p></div>
    <div class="h-arrows"><button type="button" aria-label="Foto sebelumnya" onclick="slideReel(-1)"><span class="flip">${ic(16, 22)}</span></button><button type="button" aria-label="Foto berikutnya" onclick="slideReel(1)">${ic(16, 22)}</button></div></div>
    <ul class="h-reel" id="reel" tabindex="0" aria-label="Foto kegiatan ISP">${[2, 6, 3, 5, 1, 4]
      .map((n) => ispGallery.find(([f]) => f === "kegiatan-" + n))
      .map(([f, alt]) => `<li><img src="${f}.jpg" alt="${alt}"></li>`)
      .join("")}</ul></section>
  <section class="h-block h-tight"><div class="h-in"><h2 data-in>Tiga cara untuk ikut.</h2><div class="h-ways">${joinWays
    .map(([icon, t, p, fn]) => `<button type="button" onclick="${fn}"><span class="h-ico">${ic(icon, 38)}</span><h3>${t}</h3><p>${p}</p><span class="h-go">${ic(16, 24)}</span></button>`)
    .join("")}</div></div></section>
  <section class="h-block h-region"><div class="h-in"><div class="h-find"><div data-in><h2>Ada ISP di kotamu?</h2><p class="h-lead">Jelajahi petanya, atau ketik nama kotamu.</p></div>
    <div><label for="homeCity">Cari kota</label><input id="homeCity" type="search" placeholder="Contoh: Yogyakarta" autocomplete="off" oninput="findCity()"><output id="homeCityResult" for="homeCity"></output></div></div>
    ${petaHTML()}</div></section>
  ${site.articles.length ? `<section class="public-inner articles-section"><div class="section-heading"><h2>Artikel ISP</h2>${pb("Semua artikel " + ic(16, 16), "publicPage(2)", "text-action")}</div>${renderArticles(3)}</section>` : ""}
  <section class="public-inner strategic-home"><div><h2>Strategic partner ISP</h2>${pb("Kerja sama dengan ISP " + ic(16, 16), "publicPage(9)", "text-action")}</div>${strategicHTML()}</section>
  <section class="h-block h-join"><div class="h-in"><div data-in><h2>Mulai dari regional terdekat.</h2><p class="h-lead">Cari komunitas ISP di kotamu, lalu kenalan dengan pengurusnya.</p></div>${pb("Temukan regional", "publicPage(1)", "outlined")}</div></section>
  </div>`;
}
function showWord(n) {
  if (n === heroNow) return;
  heroNow = n;
  [...$("heroBars").children].forEach((b, i) => b.setAttribute("aria-pressed", i === n));
  $("heroCap").textContent = heroWords[n][4];
  const slot = $("heroSlot"),
    old = slot.lastElementChild,
    next = document.createElement("span");
  next.textContent = heroWords[n][0] + ".";
  if (calm.matches) return slot.replaceChildren(next);
  slot.replaceChildren(old, next);
  const easing = "cubic-bezier(.3,.8,.2,1)";
  old.animate(
    [
      { transform: "none", opacity: 1 },
      { transform: "translateY(-105%)", opacity: 0 },
    ],
    { duration: 520, easing, fill: "forwards" },
  ).onfinish = () => old.remove();
  next.animate([{ transform: "translateY(105%)" }, { transform: "none" }], { duration: 620, easing });
}
function pauseHero(btn) {
  btn.textContent = $("heroStage").classList.toggle("paused") ? "Putar animasi" : "Jeda animasi";
}
function slideReel(d) {
  $("reel").scrollBy({ left: d * Math.min(440, innerWidth * 0.86), behavior: calm.matches ? "auto" : "smooth" });
}
function findCity() {
  const q = $("homeCity").value.trim().toLowerCase(),
    hit = q ? site.regions.filter((n) => n.toLowerCase().includes(q)) : [];
  peta.find(q ? hit : null);
  $("homeCityResult").textContent = !q
    ? ""
    : hit.length > 4
      ? hit.length + " kota cocok"
      : hit.length
        ? "Ada di " + hit.join(", ")
        : "Belum ada regional aktif di kota itu";
}
function countUp(el) {
  const end = +el.dataset.n,
    suffix = el.dataset.s || "",
    start = performance.now();
  const tick = (now) => {
    const k = Math.min(1, Math.max(0, (now - start) / 1300));
    el.textContent = fmt(Math.round(end * (1 - (1 - k) ** 3))) + suffix;
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function startHome() {
  heroNow = 0;
  petaMulai();
  // Garis waktu di bawah batang aktif menentukan kapan kata berganti.
  $("heroBars").addEventListener("animationend", (e) => {
    if (e.animationName === "h-run") showWord((heroNow + 1) % heroWords.length);
  });
  homeSeen?.disconnect();
  homeSeen = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        homeSeen.unobserve(target);
        if (calm.matches) return;
        if (target.dataset.n) countUp(target);
        else
          target.animate(
            [{ transform: target.matches("li") ? "translateX(90px)" : "translateY(36px)" }, { transform: "none" }],
            { duration: 750, easing: "cubic-bezier(.2,.8,.2,1)" },
          );
      }),
    { threshold: 0.15 },
  );
  document.querySelectorAll(".home [data-in],.home [data-n],.h-reel li").forEach((el) => homeSeen.observe(el));
}
