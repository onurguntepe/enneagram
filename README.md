# Enneagram Profil

Ücretsiz ve açık kaynak, Türkçe Enneagram öz-değerlendirme envanteri. Envanter ekranı, bireysel rapor (A4 yazdırma), İK ekip paneli ve psikometri paneli tek bir HTML dosyasındadır. İnternet bağlantısı gerektirmez, veri toplamaz.

## Kullanım

**Adres:** https://onurguntepe.github.io/enneagram/

Kurulum, üyelik veya giriş gerekmez. Bağlantı telefonda ve bilgisayarda tarayıcıda açılır. Telefonda tarayıcı menüsündeki "Ana ekrana ekle" ile uygulama gibi simgeden açılabilir.

- **Katılımcı:** Envanteri tamamlar, raporunu görür, "Sonucu kaydet" ile sonuç dosyasını indirir. İsterse "Yazdır / PDF" ile raporu kaydeder.
- **İK / koç:** Katılımcılardan gelen sonuç dosyalarını "Ekip paneli"ne sürükler. Tip dağılımı, merkez dengesi, ekip notları, Excel tablosu ve "Adları gizle" seçeneği vardır. "Psikometri" sekmesi aynı kayıtlarla ölçek güvenirliğini hesaplar.
- **İnternetsiz kullanım:** `dist/enneagram-profil.html` tek dosyadır; çift tıklayınca internet olmadan açılır.

## Envanter yapısı (179 madde, ~35 dk)

| Bölüm | Madde | Amaç |
|---|---|---|
| Motivasyon (Likert 1-5) | 108 | 9 tip x 12; arzu, korku, dikkat, ifade alt boyutları; tip başına 2 ters kodlu |
| İkili seçimler | 36 | 9 tipin 36 olası eşleşmesinin her biri bir kez; iyi görünme etkisini dengeler |
| Enerji yönü (içgüdü) | 27 | Kendini koruma, sosyal, birebir; 9'ar madde |
| Geçerlilik | 8 | 6 tutarlılık çifti + 2 dikkat maddesi |

Puanlama: `bileşik = 0,7 x z(motivasyon) + 0,3 x z(ikili seçim)` (kişi içi z). Ana tip en yüksek bileşik puan; güven düzeyi ilk iki tip arasındaki farka ve geçerlilik kontrollerine göre "net / orta / belirsiz". Kanat, alt tip (baskın içgüdü + tip), tritype, merkezler, tepki stilleri ve stres/gelişim yönleri raporda yer alır. Ayrıntı uygulamanın "Yöntem" sekmesindedir.

## Sınırlar

- Enneagram araştırmalarının bulguları karışıktır (Hook ve ark., 2021). Kanat ve hat kavramlarının bilimsel desteği sınırlıdır.
- Türkiye norm örneklemi henüz yoktur; sonuçlar kişi içi (ipsatif) profildir.
- Motor sentetik yanıtlayıcılarla doğrulanmıştır (`tests/engine.test.js`). Bu, puanlamanın doğru çalıştığını gösterir; ölçeğin gerçek kişilerdeki geçerliliğini göstermez. Psikometri paneli gerçek veriyle madde iyileştirmesi için hazırlanmıştır.
- Tanı aracı değildir. İşe alım, terfi veya eleme kararında tek başına kullanılmamalıdır. Kurumda uygulanacaksa katılımcılar bilgilendirilmeli ve açık rızaları alınmalıdır.

## Gizlilik

Hiçbir sunucuya bağlanmaz; analitik, çerez, dış yazı tipi veya CDN yoktur (sayfa CSP ile `connect-src 'none'`). Yarım kalan envanter ve son rapor tarayıcının yerel depolamasında tutulur, "Yöntem" sekmesinden silinebilir. Ekip panelindeki kayıtlar yalnız açık sekmenin belleğindedir. Yayındaki sürüm GitHub Pages üzerinden sunulur; bu hizmet her web sitesinde olduğu gibi standart sunucu kayıtlarını (IP adresi vb.) kendi tarafında tutabilir. Geliştirici bu kayıtlara erişmez; yanıtlar bu kayıtlara girmez.

## Geliştirme

```
node tests/engine.test.js                 # yapı, geri kazanım, geçerlilik, psikometri testleri
python tests/originality_check.py eski.xlsx [eski2.xlsm]   # özgünlük (K-04) bekçisi
node build.mjs                            # dist/enneagram-profil.html (tek dosya) ve docs/ (GitHub Pages) üretir
```

Geliştirme sırasında `index.html` bir yerel sunucu üzerinden açılmalıdır (ör. `python -m http.server`). Dağıtım için yalnız `dist/enneagram-profil.html` yeterlidir.

Klasörler: `app/wheel.js` enneagram çarkı (SVG) · `src/items.js` madde bankası · `src/content.js` yorum metinleri · `src/engine.js` puanlama ve psikometri · `app/` arayüz · `pages/` ana ekran simgesi ve manifest · `docs/` yayınlanan sayfa (derleme çıktısı) · `tests/` testler.

## Hazırlayan

Erdem Onur Güntepe · [LinkedIn](https://www.linkedin.com/in/erdem-onur-guntepe)

Geri bildirim ve iletişim için LinkedIn üzerinden ulaşabilirsiniz.

## Lisans

Kod: MIT (`LICENSE`). Maddeler ve metinler: CC BY 4.0 (`LICENSE-CONTENT`). Tüm maddeler ve metinler bu proje için özgün yazılmıştır.
