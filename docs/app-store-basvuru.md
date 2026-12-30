# App Store başvurusu: kutu kutu ne yazılacak

App Store Connect › Uygulamalar › Ilnura. İlk sürüm **ücretsiz ve satışsız**. Metinler `docs/app-store-metni.md`, iPhone görselleri `docs/magaza/<dil>/1-10.jpg` (6,9 inç kutusu), iPad görselleri `docs/magaza/<dil>/ipad/1-10.jpg` (13 inç kutusu). Apple ikisini de ister, çünkü uygulama iPad'de de çalışıyor.

## 1. Uygulama bilgileri
| Kutu | Yaz |
|---|---|
| Ad | Ilnura |
| Birincil kategori | Education (Eğitim) |
| İkincil kategori | Reference (Referans) |
| Fiyat | 0 (Ücretsiz), bütün ülkeler |
| Telif hakkı | 2026 ILGAZ FINDIK |
| Gizlilik Politikası URL | https://ilgazfindik.github.io/DEEN-App/legal/privacy.html |
| Destek URL | https://github.com/ilgazfindik/DEEN-App/issues |
| Kids Category (Çocuk kategorisi) | **Seçme** (uygulama her yaşa açık; “Çocuk (8–12)” profilinde hesap, lig ve halka kapalı, veri cihazda kalır) |

## 2. App Privacy (gizlilik) cevapları
"Do you collect data?" → **Yes**. "Tracking" (izleme) → **No**, her satırda.

| Veri türü | Ne için | Kullanıcıya bağlı mı |
|---|---|---|
| Email Address | App Functionality (isteğe bağlı hesap) | Evet |
| Name | App Functionality (uygulamaya yazılan ad, hesap açılırsa yedekte) | Evet |
| User ID | App Functionality | Evet |
| Gameplay Content (ilerleme, XP, lig puanı) | App Functionality | Evet |
| Other User Content (lig takma adı, halka adı, ad bildirimi) | App Functionality | Evet |
| Sensitive Info (hesaba bağlı dinî eğitim ilerlemesi) | App Functionality | Evet |
| Device ID (yedekteki rastgele kurulum numarası) | App Functionality | Evet |
| Crash Data / Other Diagnostic Data (hata metni, sürüm, dil) | App Functionality | Hayır |

Soru bildirimi notu da "Other User Content" içindedir; hesaba bağlanmaz ama satır tek olduğu için "Evet" seç.
Konum, rehber, fotoğraf, reklam kimliği, tarama geçmişi, davranış analizi: **toplanmıyor**.
Hesap silme uygulamanın içinde: Profil › Hesap ve yedek › Hesabımı sil.

## 3. Yaş sınıflandırması
- Şiddet, cinsellik, küfür, korku, alkol/uyuşturucu, tıbbi bilgi: **None / No**.
- Simulated gambling, contests: **No**.
- Loot boxes: sandıklar gerçek parayla **satılmaz**, yalnızca derslerde kazanılan Pırıltı ile açılır; hangi türün daha az çıktığı "?" düğmesinde yazar. Soru "para ile alınabilen rastgele ödül" diye soruyorsa **No**.
- Unrestricted web access: **No**. Messaging and chat: **No**.
- User-generated content: ligde ve halkada görünen takma ad ile halka adı. Sunucuda süzülür; her satırdaki "⋯" düğmesiyle bildirilir ve gizlenir, üç farklı kişinin bildirdiği ad kendiliğinden değişir. Sorulursa bunu belirt.

Beklenen sonuç: 4+ veya 9+. Çıkan sonucu değiştirme.

## 4. İncelemeciye not (App Review Information › Notes) — aynen yapıştır
```
Ilnura is a free app that teaches the basics of Islam with short lessons.

- No account is needed: tap "Hadi başlayalım" / "Let's start", choose a companion and begin. Every feature except cloud backup and the weekly League works without signing in, so no demo account is provided. If you want to test sign-in, use Sign in with Apple.
- The language can be changed on the first screen and in Profile > Settings (Turkish, English, German, French, Arabic).
- There are no in-app purchases, no ads and no tracking.
- Chests in the Market are opened only with "Sparkles", which are earned by finishing lessons. They cannot be bought. The "?" button shows which kinds are rarer.
- The League shows only a nickname chosen by the learner; nicknames are filtered on the server. Every row has a "..." button to report the name or hide the person; a name reported by three people is replaced. There is no chat.
- Account deletion: Profile > Account & backup > Delete my account.
- Content sources: Tanzil (Arabic text), Elmalılı Hamdi Yazır and Pickthall (translations), Wikimedia Commons (recitations). See Quran > Sources and credits.
```
"Sign-in required" kutusu: **işaretleme**.

## 5. Export compliance
Uygulamada hazır (`ITSAppUsesNonExemptEncryption = false`); soru çıkmaz, çıkarsa **No**.

## 6. Göndermeden önce
- [ ] Mali müşavirden: ücretsiz ve satışsız yayın için bir engel yok
- [ ] Meal kullanım hakkı netleşti (Diyanet izni ya da 1938 aslı)
- [ ] Mağaza derlemesi: iOS iş akışında `upload` ve **`store`** seçili (geliştirici araçları tamamen kapalı olur)
- [ ] Apple anahtarı Supabase'e eklendi (`supabase/functions/revoke-apple`), destek e-postası `legal.js` içinde (ilnuramobile@gmail.com)
- [ ] Build seçildi, 5 dilin metin ve görselleri yüklendi
- [ ] 5-10 kişi bir hafta denedi

## Satış açılınca değişecekler
`subscribe.js` içinde `SALES=true`, `legal.js` içinde `SALES=true` ve "uygulama içi satın alma yoktur" cümlesi, açıklamaya `docs/app-store-premium-metni.md`, bu belgedeki incelemeci notu.
