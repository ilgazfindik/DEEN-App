# Deneme raporu, 31 Aralık 2026 (9939destek)

Dört ajan oyunu taklit ekranlarda oynadı: iPhone (SE, 15, 17 Pro Max), Samsung ve Flip, iPhone Duo, tabletler. Gerçek cihaz değil, Chromium. **D** = ayrıca elle doğrulandı, **A** = yalnız ajan gördü.

## 1. App Store'dan önce
- [ ] D Yaş seçmeden "Devam Et" denince profil sessizce "Yetişkin" oluyor.
- [ ] D Ebeveyn kilidi iki sayılı toplama (`placement.js` `gate`), yanlışta bekleme yok. PIN ya da daha zor kilit.
- [ ] D Durum sorularında şıklar karışmıyor (`0077`): 274 sorunun 189'unda doğru A, 85'inde C.
- [ ] D en/de/fr/ar tekrar turunda Türkçe yazı: "Yanlışlarını pekiştiriyoruz", "1 KALDI" (`0107`). en/de/fr'de Build 187'deki puan düzeltmesiyle görünür oldu.
- [ ] D Çocuk ve genç anlatımında cümle bozuluyor: ";" yerine ". " (`0118` `teenExplain`).
- [ ] D Enerji ekranında "Ödüllü reklam henüz bağlı değil; bu deneme sürümünde ücretsiz."
- [ ] D iPhone SE: ana sayfadaki başlatma düğmesi alt menünün altında (Fransızcada tamamen). A: ilk rozette "Devam et" ekran dışında.
- [ ] D "Uymayanı bul": yanlışta açıklama kalıcı değil; doğruya basınca "Birlikte düzeltelim" deniyor.
- [ ] D "Eksik kelimeyi bul" şıklarında bazı Kur'an kelimeleri kutucuk (gömülü yazı tipi bağlı değil; gerçek iPhone'da bakılmalı).
- [ ] D Sıralama sorularının 26/38'i doğru sırada kayıtlı. A: ekran karıştırmıyor.
- [ ] A "Uzman incelemesi bekliyor" yazıları (derslerin "i" düğmesi, ana sayfa, profil).
- [ ] A Boşluk doldurmada sonuç paneli cümleyi kapatıyor (tablet), 393-599 genişlikte dar ve sola yapışık.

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
