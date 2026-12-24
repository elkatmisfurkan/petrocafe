/**
 * PetroCafe Firebase Bulut & Kalıcı QR Yönlendirme Yapılandırması
 *
 * ÖNEMLİ (KALICI QR MİMARİSİ):
 * Masalara basılan QR kodlar "https://elkatmisfurkan.github.io/petrocafe/?masa=Masa%201" adresine
 * sahip olduğunda ÖMÜR BOYU KALICIDIR. İleride özel bir domain (örn: petrocafe.com) aldığınızda
 * masalardaki QR baskıları değiştirmenize GEREK YOKTUR; aşağıdaki redirectDomain alanına yeni
 * domaininizi yazdığınız an eski QR kodlar masa numarasını koruyarak yeni domaine yönlenir!
 */
window.PETROCAFE_FIREBASE_CONFIG = {
  databaseURL: "",
  storeId: "petrocafe_caglar_main",
  redirectDomain: "" // İleride özel domain alınırsa örn: "https://petrocafe.com" yazılır, basılı QR'lar bozulmaz!
};

(function checkPermanentQrRedirect() {
  try {
    var cfg = window.PETROCAFE_FIREBASE_CONFIG;
    if (cfg && cfg.redirectDomain && cfg.redirectDomain.startsWith("https://")) {
      var targetHost = cfg.redirectDomain.replace(/\/+$/, "");
      if (window.location.origin !== targetHost) {
        var cleanPath = window.location.pathname.replace(/^\/petrocafe(?=\/|$)/i, "") || "/";
        window.location.replace(targetHost + cleanPath + window.location.search);
      }
    }
  } catch (_) {}
})();
