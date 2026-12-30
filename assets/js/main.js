// Pool – küçük etkileşimler
// JavaScript kapalı olsa bile site çalışır: sekmelerin ikisi de alt alta görünür.

/* ==========================================================
   AYAR: Google Apps Script web uygulamasının adresi
   (Dağıt → Web uygulaması → ".../exec" ile biten adres)
   Boş bırakılırsa formlar "test modunda" çalışır, hiçbir yere gönderilmez.
   ========================================================== */
var FORM_ADRESI = "https://script.google.com/macros/s/AKfycbxfTbEwcsOzOoTUFKr5tDQMm8jNZXwtxkh-Up8xeWC8jfyAaSqI2GmQMZ1OH5gbHdaw/exec";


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


/* ---------- Hero ve form butonları: doğru başvuru formunu aç ---------- */
document.querySelectorAll('[data-form-sec]').forEach(function (link) {
  link.addEventListener('click', function () {
    var sekme = document.getElementById(link.getAttribute('data-form-sec'));
    if (sekme) sekme.click();
  });
});


/* ---------- Hareket (azaltılmış hareket isteyenlerde kapalı) ---------- */
var hareketAzalt = window.matchMedia('(prefers-reduced-motion: reduce)');

// Örnek Pool ekranı: adımlar kendiliğinden ilerler
(function () {
  var ekran = document.querySelector('.ekran');
  if (!ekran) return;
  var maddeler = ekran.querySelectorAll('.ekran-durum li');
  var etiket = ekran.querySelector('[data-ekran="etiket"]');
  var para = ekran.querySelector('[data-ekran="para"]');
  var aciklama = ekran.querySelector('[data-ekran="aciklama"]');
  var asamalar = [
    null,
    { etiket: 'Ödeme yapılıyor', para: '1.050 TL', aciklama: 'İşveren ödemeyi emanete bırakıyor' },
    { etiket: 'Emanette bekliyor', para: '1.050 TL', aciklama: 'İş bitene kadar kimseye geçmez' },
    { etiket: 'Teslim edildi', para: '1.050 TL', aciklama: 'İşveren kontrol ediyor' },
    { etiket: 'Aktarıldı ✓', para: '1.000 TL', aciklama: 'Ödeme hizmet verene geçti' }
  ];
  var sira = 2, zamanlayici = null;

  function goster(k) {
    maddeler.forEach(function (li, i) {
      li.className = i < k ? 'tamam' : (i === k ? 'simdi' : '');
    });
    etiket.textContent = asamalar[k].etiket;
    para.textContent = asamalar[k].para;
    aciklama.textContent = asamalar[k].aciklama;
  }
  function ilerle() {
    sira = sira >= 4 ? 1 : sira + 1;
    goster(sira);
    zamanlayici = setTimeout(ilerle, sira === 4 ? 3200 : 1800);
  }
  function baslat() {
    clearTimeout(zamanlayici);
    if (hareketAzalt.matches) { sira = 2; goster(2); return; }
    zamanlayici = setTimeout(ilerle, 1800);
  }
  if (hareketAzalt.addEventListener) hareketAzalt.addEventListener('change', baslat);
  baslat();
})();

// Tanıtım videosu: kullanıcı videonun olduğu yere gelince baştan başlasın,
// ekrandan çıkınca dursun. "Hareketi azalt" açıksa kendiliğinden oynamaz.
(function () {
  var video = document.querySelector('.video-kutu video');
  if (!video) return;
  var ilkKez = true, kullaniciDurdurdu = false;

  // Kullanıcı kendisi durdurursa, sayfayı kaydırınca tekrar başlatmayalım
  video.addEventListener('pause', function () { if (video.dataset.otomatik !== '1') kullaniciDurdurdu = true; video.dataset.otomatik = ''; });
  video.addEventListener('play', function () { kullaniciDurdurdu = false; });

  function oynat() {
    if (hareketAzalt.matches || kullaniciDurdurdu) return;
    if (ilkKez) { video.currentTime = 0; ilkKez = false; }
    var p = video.play(); if (p && p.catch) p.catch(function () {});
  }
  function durdur() {
    if (!video.paused) { video.dataset.otomatik = '1'; video.pause(); }
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (girdiler) {
      if (girdiler[0].isIntersecting) oynat(); else durdur();
    }, { threshold: 0.6 }).observe(video);
  }
  if (hareketAzalt.addEventListener) hareketAzalt.addEventListener('change', function () { if (hareketAzalt.matches) durdur(); });

  // Sesi aç / kapat: video sessiz başlar (tarayıcılar sesli başlatmaya izin vermez).
  // Ses ilk kez açılınca anlatım baştan duyulsun diye video başa döner.
  var sesDugme = document.querySelector('.ses-dugme');
  var sesIlkKez = true;
  function sesDugmesiniGuncelle() {
    if (!sesDugme) return;
    var acik = !video.muted;
    sesDugme.textContent = acik ? '🔇 Sesi kapat' : '🔊 Sesi aç';
    sesDugme.setAttribute('aria-pressed', acik ? 'true' : 'false');
  }
  if (sesDugme) {
    sesDugme.addEventListener('click', function () {
      if (video.muted) {
        video.muted = false;
        if (sesIlkKez) { video.currentTime = 0; sesIlkKez = false; }
        kullaniciDurdurdu = false;
        var p = video.play(); if (p && p.catch) p.catch(function () {});
      } else {
        video.muted = true;
      }
      sesDugmesiniGuncelle();
    });
  }
  video.addEventListener('volumechange', sesDugmesiniGuncelle);
})();

// Para akışı kartları: ekrana gelince sırayla belirsin
(function () {
  var akis = document.querySelector('.akis');
  if (!akis || hareketAzalt.matches || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('hareketli');
  var gozcu = new IntersectionObserver(function (girdiler) {
    if (girdiler[0].isIntersecting) { akis.classList.add('gorundu'); gozcu.disconnect(); }
  }, { threshold: 0.3 });
  gozcu.observe(akis);
  if (hareketAzalt.addEventListener) hareketAzalt.addEventListener('change', function () {
    if (hareketAzalt.matches) akis.classList.add('gorundu');
  });
})();


/* ---------- "Bir arkadaşına gönder" butonu ---------- */
// WhatsApp mesajına sitenin o anki adresini ekler (yayınlandığında gerçek adres olur)
var paylas = document.getElementById('paylas-whatsapp');
if (paylas) {
  paylas.href = 'https://wa.me/?text=' + encodeURIComponent(
    'PoolLance kuruluyor: kazanamadığın teklife para ödeme. İlk havuza katıl: ' + location.href.split('#')[0]);
}


/* ---------- Başvuru formları ---------- */
document.querySelectorAll('form.form').forEach(function (form) {
  var durum = form.querySelector('.form-durum');
  var buton = form.querySelector('button[type="submit"]');

  // Bir alanın altına kırmızı hata mesajı ekler
  function hataGoster(alan, mesaj) {
    var hedef = alan.closest('.secenekler') || alan.closest('.onay-kutusu') || alan;
    alan.setAttribute('aria-invalid', 'true');
    hedef.classList.add('hatali');
    var p = document.createElement('p');
    p.className = 'alan-hata';
    p.textContent = mesaj;
    hedef.insertAdjacentElement('afterend', p);
  }

  function hatalariTemizle() {
    form.querySelectorAll('.alan-hata').forEach(function (p) { p.remove(); });
    form.querySelectorAll('.hatali').forEach(function (el) { el.classList.remove('hatali'); });
    form.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
    durum.textContent = '';
    durum.className = 'form-durum';
  }

  // Formu kontrol eder; hatalı ilk alanı döndürür (hata yoksa null)
  function kontrolEt() {
    var ilkHata = null;
    function hata(alan, mesaj) { hataGoster(alan, mesaj); ilkHata = ilkHata || alan; }

    // Zorunlu yazı alanları ve seçim listeleri
    form.querySelectorAll('input[required]:not([type="radio"]):not([type="checkbox"]), textarea[required], select[required]').forEach(function (alan) {
      if (!alan.value.trim()) hata(alan, alan.tagName === 'SELECT' ? 'Lütfen bir seçenek seç.' : 'Bu alanı doldurman gerekiyor.');
    });

    // Zorunlu tek seçimli sorular (radio)
    var bakilan = {};
    form.querySelectorAll('input[type="radio"][required]').forEach(function (alan) {
      if (bakilan[alan.name]) return;
      bakilan[alan.name] = true;
      if (!form.querySelector('input[name="' + alan.name + '"]:checked')) hata(alan, 'Lütfen bir seçenek seç.');
    });

    // Freelancer formu: en az bir hizmet alanı
    var alanlar = form.querySelectorAll('input[name="alanlar"]');
    if (alanlar.length && !form.querySelector('input[name="alanlar"]:checked')) hata(alanlar[0], 'En az bir alan seç.');

    // İletişim: WhatsApp ya da e-postadan en az biri
    var whatsapp = form.querySelector('input[name="whatsapp"]');
    var eposta = form.querySelector('input[name="eposta"]');
    var tel = whatsapp.value.replace(/\D/g, '');
    if (!tel && !eposta.value.trim()) {
      hata(eposta, 'WhatsApp numaranı ya da e-posta adresini yaz.');
    } else {
      if (tel && tel.length < 10) hata(whatsapp, 'Numara eksik görünüyor.');
      if (eposta.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(eposta.value.trim())) hata(eposta, 'E-posta adresi doğru görünmüyor.');
    }

    // KVKK onayı
    var kvkk = form.querySelector('input[name="kvkk_onay"]');
    if (!kvkk.checked) hata(kvkk, 'Devam etmek için onay kutusunu işaretlemelisin.');

    return ilkHata;
  }

  function basarili() {
    form.innerHTML =
      '<div class="form-tesekkur" tabindex="-1">' +
        '<h3>Teşekkürler, başvurunu aldık!</h3>' +
        '<p>Başvuruları tek tek okuyoruz. PoolLance açıldığında ilk haberdar olanlardan biri olacaksın.</p>' +
        '<a class="buton buton-ikincil" href="https://wa.me/?text=' +
          encodeURIComponent('PoolLance kuruluyor: kazanamadığın teklife para ödeme. İlk havuza katıl: ' + location.href.split('#')[0]) +
          '" target="_blank" rel="noopener">Bir arkadaşına da gönder</a>' +
      '</div>';
    form.querySelector('.form-tesekkur').focus();
  }

  form.addEventListener('submit', function (olay) {
    olay.preventDefault();
    hatalariTemizle();

    var ilkHata = kontrolEt();
    if (ilkHata) {
      durum.textContent = 'Birkaç alanı kontrol etmen gerekiyor.';
      durum.classList.add('hata');
      ilkHata.focus();
      return;
    }

    var veri = new URLSearchParams(new FormData(form));

    // Adres girilmemişse: test modu
    if (!FORM_ADRESI) {
      console.log('Test modu – gönderilecek veri:', Object.fromEntries(veri));
      durum.textContent = 'Test modu: form henüz Google Sheets\'e bağlı değil, hiçbir yere gönderilmedi.';
      durum.classList.add('hata');
      return;
    }

    buton.disabled = true;
    buton.textContent = 'Gönderiliyor…';

    fetch(FORM_ADRESI, { method: 'POST', body: veri })
      .then(function (cevap) { return cevap.json(); })
      .then(function (sonuc) {
        if (sonuc.durum === 'tamam') basarili();
        else throw new Error(sonuc.mesaj || 'Bilinmeyen hata');
      })
      .catch(function (hata) {
        console.error('Form gönderilemedi:', hata);
        buton.disabled = false;
        buton.textContent = 'Başvurumu gönder';
        durum.textContent = 'Bir sorun oldu, başvurun gönderilemedi. Lütfen biraz sonra tekrar dene.';
        durum.classList.add('hata');
      });
  });
});
