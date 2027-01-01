# Deneme raporu, 31 Aralık 2026 (9939destek)

Dört ajan oyunu taklit ekranlarda oynadı: iPhone (SE, 15, 17 Pro Max), Samsung ve Flip, iPhone Duo, tabletler. Gerçek cihaz değil, Chromium. **D** = ayrıca elle doğrulandı, **A** = yalnız ajan gördü.

## 1. App Store'dan önce (9941deneme, 1 Ocak 2027, Build 188 ile yayında)
Test: `scripts/test-device-round.cjs [bölüm] [resim klasörü]`.
- [x] Ebeveyn kilidi: ilk açılışta çarpma sorusu, sonra ebeveynin seçtiği 4 haneli PIN (`deen_family_pin`, yalnız cihazda, yedeğe girmez). 3 yanlışta bekleme (30 sn, sonra iki katı). Unutulursa 24 saat sonra silinir; o arada doğru PIN bunu durdurur.
- [x] Durum ve "Uymayanı bul" şıkları her seferinde karışıyor; sıralama parçaları doğru sırada gelmiyor.
- [x] "Uymayanı bul": yanlış seçim hemen açıklanıyor, doğru kart yeşil.
- [x] Çocuk/genç anlatımında bozuk cümleler.
- [x] Kısa ekranda (760 px altı) seri ve hesap kartı ders düğmesinin altında; rozet düğmesi ekranda.
- [x] "Eksik kelimeyi bul"da Kur'an yazı tipi.
- [x] Tekrar turu ve seri rozeti beş dilde.
- [x] Boşluk doldurma paneli tam genişlik, cümle panelin üstünde.
- [x] "Uzman incelemesi bekliyor" yerine "Dinî sorularında bir hocaya danış." Kullanım Şartları'ndaki açıklama duruyor.
- Hata değilmiş: yaş seçmeden geçme yalnız otomatik deneme tarayıcısında (`navigator.webdriver`) mümkün. "Ödüllü reklam" yazısı yalnız geliştirici modunda (TestFlight ve yerel), mağaza sürümünde yok.

## 2. Yayından sonra
- [ ] D Görev sayısı ana sayfada 0/3, profilde 2/3 (ana sayfa yalnız alınan ödülü sayıyor).
- [ ] A Seviye testi "3 ile 9 soru" diyor, ilk yanlışta bitiyor; "9'ini", "0'ini" ekleri; sonrasında hatırlama atlanan 1. üniteyi soruyor.
- [ ] A Alt menünün arkasına renkli düğme gelince seçili sekme okunmuyor.
- [ ] A Arapça: ders başlığı ve şıklar sola yaslı, "3 يومًا" yerine "3 أيام", eşleştirme sayacı ters. Fransızca "1 jours".
- [ ] A "Sure Öğren" yarıdan açılıyor; "SURE 2 Nasr" mushaf numarası sanılabilir.
- [ ] A 8 saniyelik sayaç etkisiz; "Süre doldu" yazıp cevabı kabul ediyor.
- [ ] A Kalan ders geçilen tekrardan çok XP verdi (+31, +14).
- [ ] A Öneri: ilk derste 1-2 anlatım kartı, ilk ünitede daha çok soru, çocuk için gerçekten sade sorular, kıble ve konumdan şehir.

## 3. Tablet ve iPhone Duo
- [ ] A Soru ve Kur'an dersleri büyütülmüş telefon gibi: üstte küçük içerik, altta uzak düğme; Hayvan Odası yatayda 3 dev kart; ders sonu düğmesi yatayda çok geniş.
- Katlayıp açınca durum kaybı ya da takılma görülmedi.

## 4. Play Store'dan önce
- [ ] A Flip kapalı/yarım katlıyken kurulum bitmiyor (sayfa en az 640 px istiyor) ve eşleştirme sorusu çözülemiyor.
- [ ] A Android geri tuşu: şehirde yapı penceresi (`.cty-mx`) ve aşağı kaydırılmış ayarlar kapanmıyor.

## Denenemeyenler
Gerçek Safari, çentik, ses kalitesi, titreşim, giriş, lig verisi, kısım finalleri.
