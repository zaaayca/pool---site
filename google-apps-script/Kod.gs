/**
 * Pool – başvuru formu alıcısı (Google Apps Script)
 *
 * Bu kod, sitedeki iki başvuru formundan gelen yanıtları bu Google tablosuna
 * satır satır yazar. "İşveren" ve "Freelancer" adında iki sayfa (sekme)
 * kendiliğinden oluşur; başlık satırları da ilk başvuruda otomatik eklenir.
 *
 * Aşağıdaki satır, kodun YALNIZCA bu tabloya erişmesini sağlar
 * (Google'ın izin ekranında "yalnızca bu tablo" yazmasının sebebi budur):
 * @OnlyCurrentDoc
 */

// Her formun hangi sayfaya, hangi sütun sırasıyla yazılacağı.
// [sitedeki alan adı, tablodaki sütun başlığı]
var FORMLAR = {
  isveren: {
    sayfa: "İşveren",
    sutunlar: [
      ["tarih", "Tarih"],
      ["ad", "Ad"],
      ["whatsapp", "WhatsApp"],
      ["eposta", "E-posta"],
      ["sirket", "Şirket"],
      ["is_turu", "İş türü"],
      ["is_aciklamasi", "İş açıklaması"],
      ["butce", "Bütçe"],
      ["hizmet_bedeli_makul", "%5 hizmet bedeli makul mü?"],
      ["referans_linkler", "Referans linkler"],
      ["teslim", "Ne teslim edilmeli?"],
      ["ne_zaman", "Ne zamana lazım?"],
      ["freelancer_deneyimi", "Freelancer ile çalıştı mı?"],
      ["nereden_buldun", "Nereden buldu?"],
      ["en_buyuk_sorun", "En büyük sorun"],
      ["kvkk_onay", "KVKK onayı"]
    ]
  },
  freelancer: {
    sayfa: "Freelancer",
    sutunlar: [
      ["tarih", "Tarih"],
      ["ad", "Ad"],
      ["sehir", "Şehir"],
      ["whatsapp", "WhatsApp"],
      ["eposta", "E-posta"],
      ["alanlar", "Hizmet alanları"],
      ["tanitim", "Kendini tanıtımı"],
      ["portfolyo", "Portfolyo / profil"],
      ["depozito_kullanir", "%5 depozitoyu kullanır mı?"],
      ["uzmanlik_araclar", "Uzmanlık / araçlar"],
      ["ortalama_fiyat", "Ortalama fiyat"],
      ["teslim_suresi", "Teslim süresi"],
      ["haftalik_is", "Haftada kaç iş"],
      ["is_kaynagi", "İşleri nereden buluyor"],
      ["teklif_uyelik_ucreti", "Teklif / üyelik ücreti"],
      ["kotu_deneyim", "Ödenmeyen iş / bitmeyen değişiklik"],
      ["pool_link", "Pool Link kullanır mı?"],
      ["kvkk_onay", "KVKK onayı"]
    ]
  }
};

var EN_FAZLA_KARAKTER = 3000;   // tek bir cevap için üst sınır


// Site formu gönderdiğinde Google bu fonksiyonu çalıştırır.
function doPost(e) {
  var kilit = LockService.getScriptLock();
  kilit.waitLock(10000);          // aynı anda gelen iki başvuru birbirini ezmesin
  try {
    var gelen = (e && e.parameters) || {};
    var deger = function (ad) { return (gelen[ad] || []).join(", ").trim(); };

    // Botlar için tuzak alan: gerçek kişiler bunu görmez ve boş bırakır.
    if (deger("web_sitesi")) return yanit({ durum: "tamam" });

    var form = FORMLAR[deger("form_turu")];
    if (!form) return yanit({ durum: "hata", mesaj: "Bilinmeyen form türü" });
    if (deger("kvkk_onay") !== "Onaylandı") return yanit({ durum: "hata", mesaj: "KVKK onayı eksik" });

    var tablo = SpreadsheetApp.getActiveSpreadsheet();
    var sayfa = tablo.getSheetByName(form.sayfa) || tablo.insertSheet(form.sayfa);

    // İlk başvuruda başlık satırını ekle
    if (sayfa.getLastRow() === 0) {
      sayfa.appendRow(form.sutunlar.map(function (s) { return s[1]; }));
      sayfa.setFrozenRows(1);
      sayfa.getRange(1, 1, 1, form.sutunlar.length).setFontWeight("bold");
    }

    var satir = form.sutunlar.map(function (s) {
      return s[0] === "tarih" ? new Date() : temizle(deger(s[0]));
    });
    sayfa.appendRow(satir);

    return yanit({ durum: "tamam" });
  } catch (hata) {
    return yanit({ durum: "hata", mesaj: String(hata) });
  } finally {
    kilit.releaseLock();
  }
}

// Tarayıcıdan adres açılırsa çalıştığını göstermek için
function doGet() {
  return yanit({ durum: "calisiyor" });
}

// Gelen yazıyı güvenli hâle getirir:
// - çok uzun yazıları keser
// - "=" ile başlayan yazıların formül gibi çalışmasını engeller
// - telefon numaralarının baştaki 0'ı kaybolmasın diye sayıları yazı olarak saklar
function temizle(yazi) {
  yazi = String(yazi).slice(0, EN_FAZLA_KARAKTER);
  if (/^[=+\-@]/.test(yazi) || /^[\d\s]+$/.test(yazi)) yazi = "'" + yazi;
  return yazi;
}

function yanit(veri) {
  return ContentService.createTextOutput(JSON.stringify(veri))
    .setMimeType(ContentService.MimeType.JSON);
}
