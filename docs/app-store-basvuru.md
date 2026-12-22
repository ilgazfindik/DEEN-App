# App Store başvurusu: kutu kutu ne yazılacak

App Store Connect › Uygulamalar › Ilnura. İlk sürüm **ücretsiz ve satışsız**. Metinler `docs/app-store-metni.md`, görseller `docs/magaza/<dil>/`.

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
| Kids Category (Çocuk kategorisi) | **Seçme** (politika 13 yaş altına yönelik olmadığını söylüyor) |

## 2. App Privacy (gizlilik) cevapları
"Do you collect data?" → **Yes**. "Tracking" (izleme) → **No**, her satırda.

| Veri türü | Ne için | Kullanıcıya bağlı mı |
|---|---|---|
| Email Address | App Functionality (isteğe bağlı hesap) | Evet |
| Name | App Functionality (uygulamaya yazılan ad, hesap açılırsa yedekte) | Evet |
| User ID | App Functionality | Evet |
| Gameplay Content (ilerleme, XP, lig puanı) | App Functionality | Evet |
| Other User Content (soru bildirimi notu) | App Functionality | Hayır |

Konum, rehber, fotoğraf, reklam kimliği, tarama geçmişi, çökme/analiz verisi: **toplanmıyor**.
Hesap silme uygulamanın içinde: Profil › Hesap ve yedek › Hesabımı sil.

## 3. Yaş sınıflandırması
- Şiddet, cinsellik, küfür, korku, alkol/uyuşturucu, tıbbi bilgi: **None / No**.
- Simulated gambling, contests: **No**.
- Loot boxes: sandıklar gerçek parayla **satılmaz**, yalnızca derslerde kazanılan Pırıltı ile açılır; olasılıklar gösterilir. Soru "para ile alınabilen rastgele ödül" diye soruyorsa **No**.
- Unrestricted web access: **No**. Messaging and chat: **No**.
- User-generated content: yalnızca ligde görünen takma ad (sunucuda süzülür). Sorulursa bunu belirt.

Beklenen sonuç: 4+ veya 9+. Çıkan sonucu değiştirme.

## 4. İncelemeciye not (App Review Information › Notes) — aynen yapıştır
```
Ilnura is a free app that teaches the basics of Islam with short lessons.

- No account is needed: tap "Hadi başlayalım" / "Let's start", choose a companion and begin. Every feature except cloud backup and the weekly League works without signing in, so no demo account is provided. If you want to test sign-in, use Sign in with Apple.
- The language can be changed on the first screen and in Profile > Settings (Turkish, English, German, French, Arabic).
- There are no in-app purchases, no ads and no tracking.
- Chests in the Market are opened only with "Sparkles", which are earned by finishing lessons. They cannot be bought. The odds are shown before opening.
- The League shows only a nickname chosen by the learner; nicknames are filtered on the server. There is no chat.
- Account deletion: Profile > Account & backup > Delete my account.
- Content sources: Tanzil (Arabic text), Elmalılı Hamdi Yazır and Pickthall (translations), Wikimedia Commons (recitations). See Quran > Sources and credits.
```
"Sign-in required" kutusu: **işaretleme**.

## 5. Export compliance
Uygulamada hazır (`ITSAppUsesNonExemptEncryption = false`); soru çıkmaz, çıkarsa **No**.

## 6. Göndermeden önce
- [ ] Mali müşavirden: ücretsiz ve satışsız yayın için bir engel yok
- [ ] Meal kullanım hakkı netleşti (Diyanet izni ya da 1938 aslı)
- [ ] Build seçildi, 5 dilin metin ve görselleri yüklendi
- [ ] 5-10 kişi bir hafta denedi

## Satış açılınca değişecekler
`subscribe.js` içinde `SALES=true`, `legal.js` içinde `SALES=true` ve "uygulama içi satın alma yoktur" cümlesi, açıklamaya `docs/app-store-premium-metni.md`, bu belgedeki incelemeci notu.
