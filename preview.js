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
