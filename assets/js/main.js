// Pool – küçük etkileşimler
// JavaScript kapalı olsa bile site çalışır: sekmelerin ikisi de alt alta görünür.

/* ---------- Sekmeler ("Nasıl çalışır" bölümü) ---------- */
document.querySelectorAll('[role="tablist"]').forEach(function (liste) {
  var sekmeler = Array.from(liste.querySelectorAll('[role="tab"]'));

  function sec(secilen) {
    sekmeler.forEach(function (sekme) {
      var aktif = sekme === secilen;
      sekme.setAttribute('aria-selected', aktif ? 'true' : 'false');
      sekme.tabIndex = aktif ? 0 : -1;
      document.getElementById(sekme.getAttribute('aria-controls')).hidden = !aktif;
    });
  }

  sekmeler.forEach(function (sekme, sira) {
    // Tıklayınca o sekmeyi aç
    sekme.addEventListener('click', function () { sec(sekme); });

    // Klavye: sağ/sol ok tuşlarıyla sekmeler arasında gezin
    sekme.addEventListener('keydown', function (olay) {
      var yon = olay.key === 'ArrowRight' ? 1 : olay.key === 'ArrowLeft' ? -1 : 0;
      if (!yon) return;
      var yeni = sekmeler[(sira + yon + sekmeler.length) % sekmeler.length];
      sec(yeni);
      yeni.focus();
    });
  });

  // Başlangıç: seçili sekmeyi göster, diğerini gizle
  sec(sekmeler.find(function (s) { return s.getAttribute('aria-selected') === 'true'; }) || sekmeler[0]);
});
