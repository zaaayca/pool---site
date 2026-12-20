# Pool – Tanıtım ve Başvuru Sitesi

Pool, işverenlerle freelancer / hizmet verenleri buluşturan ve ödemeyi iş teslim edilene kadar
emanette tutmayı planlayan bir hizmet pazaryeridir. Bu klasör, Pool'un **kuruluş aşamasındaki
tanıtım ve başvuru sitesidir**. Gerçek ödeme veya üyelik sistemi yoktur.

## Klasör yapısı

```
pool - site/
├── index.html                  ana sayfa (tüm bölümler)
├── kvkk.html                   KVKK Aydınlatma Metni (yer tutucu)
├── kullanici-sozlesmesi.html   Kullanıcı Sözleşmesi (yer tutucu)
├── assets/
│   ├── css/style.css           görünüm (renkler, yazı, düzen)
│   ├── js/main.js              küçük etkileşimler (sekmeler, formlar) + form adresi
│   ├── img/                    sekme ikonu ve paylaşım görseli
│   └── fonts/                  sitenin içine gömülü yazı tipi
├── google-apps-script/Kod.gs   Google tablosuna yapıştırılan form alıcısı
└── referanslar/                tasarım ilham görselleri (yayına çıkmaz)
```

## Siteyi bilgisayarında açmak

`index.html` dosyasına çift tıkla. Site tarayıcıda açılır; kurulum gerekmez.

## Teknoloji

Saf HTML + CSS + biraz JavaScript. Sunucu ve veritabanı yok.
Form yanıtları Google Sheets'e (Google Apps Script ile) gönderilir.

## Siteyi güncellemek (GitHub Desktop ile)

1. Dosyalarda değişiklik yap (ya da Claude'a yaptır) ve kaydet.
2. GitHub Desktop'u aç: değişen dosyalar solda listelenir.
3. Sol alttaki **Summary** kutusuna kısa bir not yaz (örn. "SSS güncellendi") ve **Commit to main**'e bas.
4. Üstteki **Push origin** butonuna bas. Site 1–2 dakika içinde güncellenir.

## Yayından önce doldurulacaklar

- `kvkk.html`: sarı ile işaretli `[AD SOYAD]` ve `[E-POSTA ADRESİ]`
- `index.html` başındaki `SITE_ADRESI` (paylaşım önizlemesi için sitenin gerçek adresi)
