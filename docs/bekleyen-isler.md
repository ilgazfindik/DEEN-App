# Bekleyen işler

Son güncelleme: 22 Aralık 2026

## Senin yapman gerekenler
- **Xcode 27 / iOS 27 SDK (Nisan 2027'ye kadar):** iOS derlemesi `xcode-27` sunucusunu seçebiliyor. `sign_only` seçeneği Apple'a bir şey göndermeden imzalama denemesi yapar.
- ~~Supabase şifre ayarları~~ yapıldı (14 Aralık). Sızdırılmış şifre kontrolü uygulamanın içinde.
- ~~Eksik Arapça harf, hece ve kelime sesleri~~ yapıldı (28 Aralık, 9928voices). 28 harf, 17 hece, 20 kelime tek sesle, ücretli ElevenLabs Starter planında üretildi; ses tanımayla denetlendi, sahip hepsini dinleyip onayladı (hoca denetimi değildir): `assets/quran/audio/arabic-learning/v2/clips.json`. Eski 15 kayıt kaldırıldı. 2 dinleme dersi açıldı.
  - Çok kelimeli ifadeler ve ayetler yapay sesle okutulmaz; ifadelerin tek başına kaydı yok.
- ~~Rehber ve şehir konuşmalarının seslendirilmesi~~ yapıldı (28 Aralık, 9929speech). 5 dilde 745 replik, `assets/voice/<dil>/`, ücretli ElevenLabs Starter planı, Türkçe kadroyu sahip seçti. Replik listesi `scripts/voice-lines.cjs`, denetim `scripts/test-voices.cjs`. Bir metin değişirse o replik sessiz kalır, yeniden kaydedilmeli.
  - **Ramazan'ın 30 günlük konuşmaları henüz sessiz** (`city-more.js`, 5 dil, 8.503 karakter, yaklaşık 4.250 kredi). Sahip bilerek erteledi; kredi 28 Ocak 2027'de yenilenince, 8 Şubat'taki Ramazan'dan önce seslendirilecek.

- [x] **Destek e-postası:** ilnuramobile@gmail.com, `assets/design/legal.js` içinde; destek sayfası `legal/support.html` (1 Ocak 2027, sitede ve Build 188 ile yayında).
- **Apple giriş gizli kodu yenilenmeli (en geç Haziran 2027 ortası):** Supabase › Authentication › Providers › Apple › Secret Key. 1 Ocak 2027'de üretildi, en fazla 6 ay geçerli; dolunca Apple ile giriş durur. Services ID `com.ilgazfindik.ilnura.web`, araç: supabase.com/docs/guides/auth/social-sign-in/auth-apple.
- [x] **Apple bağlantı kapatma anahtarı** girildi ve denendi (`revoke-apple` sürüm 6); hata olursa nedeni Supabase › Edge Functions › Logs içinde yazar. `.p8` anahtarı iptal edilirse yenisi hem buraya hem Apple giriş ayarına girilmeli.
- [x] **Supabase e-posta gönderimi:** özel SMTP bağlandı (destek Gmail'i, uygulama şifresiyle) ve 2 Ocak 2027'de iPhone'da kodla kayıt denendi. Gmail'in günlük gönderim sınırı var; oyuncu artınca ayrı bir servise geçilmeli. Google şifresi değişirse uygulama şifresi yenilenmeli.

## İnceleme düzeltmeleri (22 Aralık 2026)
- Yapıldı: Arapçada bölüm sonu sınavları, ücretsiz ders kuralı ana düğmede, mağaza derlemesinde yönetici araçları kapalı (`store` girdisi), iki cihaz eşitlemesi, yedeği geri getirme, iPhone'da dosya paylaşma, iPhone'da ikinci yedek, dolu hafıza uyarısı, hata kaydı, ad bildir/gizle, halka devri, ders sonu çıkışı, enerji penceresi, kolay Günün Soruları, ders öncesi bilgi kartları (`scripts/learn-extra/build_intro.py`), dil kaçakları, tek para adı.
- Veritabanı: `supabase/schema.sql` + `supabase/migrations/`. **Yeni sürüm yayınlanmadan önce** `20261222_league_safety.sql` ve `revoke-apple` canlıya alınmalı.
- En düşük iOS sürümü 16.4 oldu.
- Sonraki sürüme kalanlar: tek görev listesi, abdest-namaz rehberi, namaz vakitleri, seviye belirleme, ebeveyn görünümü.

## Düğme denemesi (22 Aralık 2026)
- Bütün ekranlardaki düğmeler tek tek denendi; bozuk olanlar düzeltildi (`scripts/test-dead-buttons.cjs`, `scripts/test-dead-buttons-2.cjs`).
- Kalan küçükler: "Vadesi gelenler" sayısı dersteki soru sayısından büyük olabiliyor; Fâtiha ezberinde 1. seviyedeki "TEKRAR ET" görünür bir tepki vermiyor; ayar pencereleri dışarı dokununca kapanmıyor.

## Ürün kararları (14 Aralık) — yapıldı
- [x] Ders geçme eşiği %50 (önce %70'ti ve yanlışlar düzeltilince her ders geçiyordu). Bölüm finalleri %80'de kaldı.
- [x] Yarıda kalan derste harcanan enerji geri verilmez (karar: böyle kalsın).
- [x] Arapça ve sure dersleri bitince XP (ilk seferde 20, tekrarda 5), seri ve günlük hedef sayılıyor.
- [x] Tekrar dersleri (Hızlı tekrar dahil) günde ilk 3 kez Pırıltı veriyor; sonrası XP ve seri veriyor. Günlük üst sınır 30.
- [x] Kıyafet satışı kapandı: Market'te kıyafet bölümü ve fiyatlı/indirimli günlük teklifler kalktı; günlük hediye ve sandıklar duruyor. Kıyafetler sandıklardan çıkıyor.
- [x] Hayvanların açılma kuralı her yerde aynı: seviyeyle açılır, Ender ve üstü sandıklardan daha erken de çıkabilir.
- [x] "Şanssızlık koruması" (8/30 sandık sayacı) kaldırıldı; sandıklar tamamen şansa bağlı. Nadir ve Efsanevi sandığın "en az 1 Ender/Nadir eşya" garantisi duruyor.

## İçerik kontrolü (22 Aralık 2026, hoca onayı değildir)
- Yeni 1.029 sorudan hüküm, sayı, tarih, hadis içeren 732'si tek tek yeniden okundu, çoktan seçmelilerin yanlış şıkları da: cevap anahtarında yanlış yok.
- Düzeltilenler (5 dil): avret (Hanefîlerde göbek hariç, diz kapağı dahil), kaza namazı sorusu (kerahat vakti beklenir; U18 ile çelişki bitti), sûra üfürülüş (Zümer 68'e bağlandı; TDV'de farklı görüşler var), zekâtın farz kılındığı yıl (TDV'ye göre tartışmalı; soru yalnız oruca indirildi). 90 km ölçüsü olduğu gibi kaldı.
- Kâfirûn, İnşirah, Tîn: Diyanet meali yerine diğer surelerdeki Elmalılı metni kondu. Felak 3 yazımı düzeltildi. Kaynak satırından "1938 · kamu malı" çıkarıldı, çünkü bu surelerin metni sadeleştirilmiş sürüm (Tanzil).
- **Kalan:** Sadeleştirilmiş Elmalılı metninin kullanım hakkı belirsiz. Kesin çözüm: 1938 aslı ya da Diyanet'ten yazılı izin. Birlikte çevrilen ayetler (Zilzâl 4-5) aynı metni gösteriyor.
- 448 Arapça soru 21 Aralık 2026'da kaynaklarla karşılaştırıldı (hoca onayı değildir). Cevap anahtarında yanlış yok. Düzeltilenler: üstün/ötre Türkçede e/ü (kalın harflerde a/u) oldu (Diyanet Elif-Bâ), kelime okunuşları Türkçe (kul, hüve, lem), «هُوَ» karşılığı "O (erkek)" yerine "O", الْإِنسَانَ sorusunda ikinci doğru sayılabilecek ال şıkkı, "Kaf (ق)" adının cevabı göstermesi.
- Tesbih zikirleri de karşılaştırıldı: yazılış, okunuş ve anlamlarda hata yok; 33/33/33 Müslim 597'de geçiyor. Aynı hadiste 100'ü tamamlayan "Lâ ilâhe illallâhü vahdehû…" tesbihatın 4. adımı olarak eklendi (21 Aralık).

## Teknik işler
13 Aralık 2026'da yapıldı:
- Birden fazla doğru cevaba açık 4 soru netleştirildi (abdest ayetinde "ilk olarak", oruçta yemek/içmek ayrı); 5 dilin çeviri dosyaları birlikte güncellendi.
- Soru metinlerindeki eski "DEEN" adı "Ilnura" oldu (tüm diller).
- Tekrar eden 34 soru zaten emekliye ayrılmıştı (retired.json); oyunda tekrar çıkmıyor.
- Eşleştirmelerde aynı sağ değer: motor cevabı metne göre kontrol ettiği için doğru çalışıyor; içerik değiştirilmedi.
- Arapça: "0 / 8" gibi sayaçlar artık ters görünmüyor; Sure Yolu başlığı baykuşun üstüne binmiyor.
- Türkçe kaçak taraması Kur'an, Arapça yolu, Sure Yolu, ilerleme ve hayvan odasını da kapsıyor; 4 dilde 0 kaçak.
- Tasarım belirteçleri ve teal/yeşil renkler lacivert-altına çevrildi (Kur'an bölümü, Arapça yolu, Market, profil, tekrar, Premium sayfaları). Doğru cevap yeşili korundu.
- Seri kutlaması artık bir dersin üstünde açılmıyor.
- Öğren sekmesine dönüşte yol değişmediyse yeniden çizilmiyor.
- Erişilebilirlik: ders ekranı açıkken alttaki ekranlar erişilemez (inert), ders "dialog" olarak duyuruluyor; özel pencerelerde Tab odağı içeride kalıyor.
- Yazı tipleri uygulamanın içinde (Google Fonts isteği yok).
- "Ünite Challenge" Türkçe ekranda "Ünite Meydan Okuması" olarak gösteriliyor (kaynak anahtar aynı kaldı).

- Büyük yazı: uygulama artık iPhone "Yazı Puntosu" ayarını izliyor (`assets/design/motion.js`, en çok %130; dar ekranda %115). Zaten büyük başlıklar ve dar etiketler sabit kalıyor. Tarama için localStorage `deen_text_scale` = `1.3`. "Büyütülmüş Ekran" (320 nokta) da beş dilde tarandı.

## Arka plan müziği
- "Morning in the Valley" (`assets/audio/music-loop.m4a` / `.mp3`) çalıyor; lisans konusu kullanıcı tarafından halledildi. Değiştirmek için iki dosyayı ve `assets/design/sound.js` içindeki `LOOP_LEN` değerini güncellemek yeterli.

## Satış kapalı (Bağ-Kur netleşene kadar)
- `assets/design/subscribe.js` içinde `SALES=false`: Premium ekranı "Yakında" gösterir, fiyat ve satın alma düğmesi yok; "Gelince haber ver" Supabase `premium_interest` tablosuna yazar.
- Satış kapalıyken her gün ilk 3 mini ders enerji harcamaz (`FREE_PER_DAY`).
- Satışı açmak: `SALES=true` yap. Test cihazında gerçek satış ekranını görmek için localStorage `deen_sales_preview` = `1`.
- Mali müşavire sorulacaklar: GVK 20/B mobil uygulama istisnası Bağ-Kur'u tetikliyor mu, genç girişimci desteği, mevcut sigortalılık durumu.

## Yeni sorular (21 Aralık 2026)
- 1.027 yeni soru eklendi (5 dilde). Ek soru sayısı 2.363'ten 3.390'a çıktı. 16-30. ünitelerin her birinde 150 soru var; 1-15'te ayrıca 100'lük ana banka var.
- Hepsi standart kaynaklara göre yazıldı; hoca onayı yok (`needs_review`). "Bu soruda hata var" düğmesi açık.
- Zekât hesap soruları nisabın üstünde kalacak şekilde büyütüldü.

## Sosyal katman (Build 145)
- Günün Sorusu, Lig, Halka, Sezon yolu, ücretsiz seri onarma (2 ders), yol arkadaşının ders sonu notu eklendi (`assets/design/social.js`).
- Lig Supabase'te: `league_players`, `league_scores`, `league_results`, `halkas` tabloları ve `league_*` / `halka_*` fonksiyonları.
  Hafta kapanışı pg_cron ile Pazartesi 00:10 UTC (`league-weekly-close`). Haftalık XP sınırı: günde 900.
- **Yapıldı:** Yol arkadaşı büyüme çizimleri (6 hayvan × Genç ve Bilge) oyunda: Hayvan Odası, avatar, büyüme mesajı ve ders pozları.
  **Kalan:** Kaplumbağa Bilge pozları (gelene kadar Genç pozları görünür). Bütün kıyafetlerde büyümüş çizim var (22 Aralık'ta 4 başörtülü kıyafet de eklendi).
  Promptlar: https://claude.ai/artifact/XgtDB4PwrpFPjkQXsvS8Wn
- Lig ilk haftalarda az oyunculu olabilir; sahte oyuncu yok, grup küçükse "henüz kimse yok" yazıyor.

## Market (22 Aralık)
- Üç sekme: Fırsatlar, Görevler, Koleksiyon (`assets/design/market.js`, market-6). Nadirlik açıklaması sandıkların yanındaki "?" düğmesinde.

## Yayın hazırlığı (22 Aralık)
- Satış kapalıyken Premium uygulamada hiç görünmez (`deen-no-premium`); sesi olmayan 2 dinleme dersi kayıtlar gelene kadar gizli.
- Başvuru rehberi `docs/app-store-basvuru.md`, metinler `docs/app-store-metni.md`, görseller `docs/magaza/`.
- Gizlilik politikası güncellendi: Google Fonts çıktı, hesap yedeği ve soru bildirimi doğru anlatılıyor. Soru bildirimi artık hesaba bağlanmaz.
- Büyümüş hayvanda (Genç/Bilge) profil sayfasının sürekli yeniden çizilmesi düzeltildi.

## Yeni düzen (BUILD 9770duzen)

Eklendi: ana sayfa "Bugün" kartı, Lig kartı ve kürsü, tek sayfa Market, Pırıltı düğmesi, Kur'an ve İbadet sekmesi (vakit,
abdest, namaz, tesbih), seviye belirleme, ebeveyn alanı, turkuaz ekranların lacivert-altına dönmesi.

Açık kalanlar:
- Abdest ve namaz metinleri (özellikle kadın anlatımı) Diyanet ilmihaliyle KARŞILAŞTIRILAMADI (siteye buradan erişilemiyor); bir bilen bakmalı.
- Ebeveyn alanında "günde en çok 20 dakika" sınırı yok.
- Gerçek iPhone'da denenmedi: rehberde ekranın açık kalması, akşam namazı hatırlatması.

## Build 159 (23 Aralık 2026) yayında
- Zoom düzeltmesi ve gerçek insan fotoğraflı abdest/namaz rehberi (BUILD 9773foto).
- İstenirse w-n-kiyam eller biraz daha yukarıda yeniden çizdirilebilir.

## Sırada (BUILD 9780secim dalda hazır, yayın onayı bekliyor)
- Kopyalama menüsü kapalı, ebeveyn alanında günlük süre (20/30/45 dk), düğme taraması (`scripts/test-button-sweep.cjs`), Tekrar sayısı, ezberde "Tekrar et" cevabı, pencere dışına dokununca kapanma, halkadan ayrılırken onay, Fransızca aşama satırı.
- Mağaza görselleri 31 Aralık 2026'da yenilendi (`docs/magaza/<dil>/1-10.jpg` ve `ipad/`, 9939destek görünümü).
- Diyanet ve muhasebeci yazıları `docs/yazilar.md`; sahibi doldurup gönderecek.
- Türkçe meal yalnız Fâtiha, İhlâs, Kevser, Felak ve Nâs'ta (Elmalılı 1935-1938 aslı, kamu malı). Diğer 23 surenin sadeleştirilmiş meali dosyalardan çıkarıldı (`withheld`, `scripts/build-surah-pack.mjs` KEEP_TR). İzin gelince ya da asıl metin eklenince geri açılır. Test: `scripts/test-withheld-meal.cjs`.
- Bakılacak: Arapça arayüzdeki et-Tefsîru'l-Müyesser metninin (Kral Fahd Kompleksi) kullanım şartı.
- Bekleyen: `visual-regression` referanslarının yenilenmesi.

## Üç ajanın oyun testi (24 Aralık 2026, BUILD 9782oyuncu)
- Düzeltildi: çocuk (8-12) profilinde cinsel konular sorulmuyor (`deenSensitive`), Günün Soruları'nda hiç yok; tur seviye sorusunu bekliyor; seviye testi doğru üniteyi açıyor; tekrar listesi günde en çok 15; tarih ileri geri alınca hediye tekrar alınmıyor; Ramazan/Bayram tesbihleri mevsiminde açılıyor; dersten önce ezber isteyen yeni bilgi kartla söyleniyor; eşleştirmede çift numarası; yarının altında konfeti, Pırıltı ve görev yok; sayılar yazıyla da kabul; ebeveyn süresi bitince bildirim yok; sure/Arapça dersleri ilk bitirişte göreve sayılıyor; XP yazısı. Test: `scripts/test-play-findings.cjs`.
- Fâtiha, İhlâs, Kevser, Felak, Nâs: Ilnura'nın yazdığı sade anlatım gösteriliyor, Elmalılı aslı altında duruyor (`0297`, PLAIN). **Bir bilen kişi 25 cümleye bakmalı.**
- Kalan öneri: 10. günden sonrası için yeni hedefler (sezon 11. günde doluyor, sıradan kıyafetler 7. günde bitiyor, 30. günde ~3.000 Pırıltı birikiyor).

## 10. günden sonrası (Build 163 ile yayında)
- Beş görünüm pürüzü (BUILD 9792puruz): cami sahnesi karta kaynaştı, hayvan balonu açık sayfaların üstüne çıkmıyor, derste kısa mesaj altta, emoji yerine çizimler, Market Pırıltısı sağda. "Gece ve pirinç" sade tasarımı sahibi beğenmedi: oyunun canlı görünümü korunacak.
- Külliye (`assets/design/kulliye.js`): 16 parça, 60-600 Pırıltı, toplam 4.600; her parçada kısa bilgi. Haftanın hedefleri (4 set dönüşümlü). Sezon 1.800 yerine 4.500 XP, "Hepsini al". Günlük hediye sahip olunan kıyafeti getirmez. Test: `scripts/test-long-goals.cjs`.

## Ilnura Şehri (Build 163, 24 Aralık 2026, yayında)
- `assets/design/city.js`: eğik kuş bakışı harita (canvas), kaydırma ve yakınlaştırma, yürüyen hayvan ve insanlar, saate göre ışık. Meydan (6 yapı, baştan açık), Külliye (kulliye.js ile aynı ilerleme), Çarşı (6 yapı, 2 ünite sonra). Giriş: ana sayfada `#cityCard`, Market'te kart. Test: `scripts/test-city.cjs`.
- Eklendi: Medrese (4 ünite), Liman (6), Has Bahçe (9), 30 yapı; günde bir saklı sandık ve soru; Ramazan ışıkları ve iftar sofrası, bayram flamaları; halkanın ortak camisi (kişi başı günde 50 Pırıltı, 9 aşama, 8.500); halkadaki arkadaşın şehrini gezme. Sunucu: `supabase/migrations/20261224_city.sql` (canlıya uygulandı, yalnız yeni tablo ve işlevler).
- Şehirdeki 30 kısa bilgi ve külliyedeki 16 bilgi bir bilene okutulmalı.
- Şehrin hayatı (`assets/design/city-life.js`): konuşan insanlar, günde bir komşu ricası (2-4 ders, 15 Pırıltı), mevsim ve hava, şehir sesleri (uygulamanın ses ayarına bağlı), mahalle tamamlama sandığı, resim paylaşma, hayvanın karşılaması ve hediye ev.
- Şehrin devamı (`assets/design/city-extra.js`): yapı seviyeleri (3 yıldız), yapıdan ders ve rehberlere geçiş, girilen yerler (fırın, rasathane, kıraathane; günde bir kez 5'er Pırıltı), 12 kişilik sakinler albümü, hayvanlar, cuma / kandil / âşûrâ günleri (hesaplanan takvim, resmî takvimden bir gün farklı olabilir).
- Sonraya kalan: yeni şehirler (Kudüs, Kurtuba, Buhara).

## Sırada (Build 163 sonrası)
- `visual-regression` referans resimleri yenilenecek (33 ekranın 19'u eski tasarıma göre).
- Hocaya okutulacak 117 metin: https://claude.ai/artifact/Aum1QVP1LiXjys5J8VpLg8 (sahibi paylaşacak).
- Build 164 (24 Aralık 2026, BUILD 9861duzen): şehrin hikâyesi "Kayıp Vakıf Defteri" (`assets/design/city-story.js`): 7 bölüm (son 3'ü "Denizcinin Haritası", liman açılınca); konuşma, seçimli konuşma, haritada arama, 7 bulmaca (boru, terazi, ayna, ekmek paylaştırma), taş taş inşa oyunu, toplam 5 ders. Yeni yapılar: su terazisi, yel değirmeni, ışık kulesi, vakıf evi. Test: `scripts/test-city.cjs 6`. Defterin 4 sayfası hoca listesine eklenecek.
- "Bugün" menüsü (`assets/design/city-more.js`): günün inşaatı (herkese aynı yapı, halka sıralaması; `city_daily_score`, canlıda), fırın dükkânı ve sadaka taşı, yol arkadaşının evi (18 eşya), Ramazan günlüğü (30 gün, 15 kandile bayram sandığı; ilk kullanım Şubat 2027). Test: `scripts/test-city.cjs 7`.
- Şehri düzenleme (`assets/design/city-edit.js`): yapıları taşıma (iskele, gemi, fener hariç), 13 süs (10-60 Pırıltı, en fazla 60 tane, kaldırınca tam iade). Yol, su, külliye, hikâye yerleri ve kapalı mahalleler boş kalır. Test: `scripts/test-city.cjs 9`.

## Sırada (Build 164 sonrası)
- Yeni oyuncunun ilk 10 dakikasını sadeleştirmek; App Store görsellerini şehir ve hikâye ile yenilemek.
- Arapça tarama iki parçada yan yana çalışıyor (60 dakika sınırına dayanmıştı).
- Dalda (BUILD 9901ilkadim, yayın onayı bekliyor): haritanın son hâli (`assets/design/city-world.js`): dağlar, tarlalar, koyunlar, şehir kapısı, bulut kenarlar, dalgalı körfez, geceleri yanan pencereler, karlı çatılar; 10 kademeli şehir seviyesi (5. ve 10. seviyede sandık); arkadaşın düzenini görmek (`20261225_city_layout.sql`, canlıda). Yazın ağaç çizimi hatası düzeltildi (Build 163-164'te var, haziranda ortaya çıkardı). Test: `scripts/test-city.cjs 10`.
- Aynı sürümde: işletmeler (`assets/design/city-biz.js`): fırın, pazar yeri, aktar; akçe (Pırıltı'dan ayrı), itibar, 5 kademe, günde 3 vardiya + her derse 1; parası olmayan komşu, sadaka. Test: `scripts/test-city.cjs 11`.
- Beğenilirse sıradaki: sahaf, balıkçı, han, usta tutma, değirmen-fırın-han zinciri.
- Aynı sürümde: Bulmaca Odası (`assets/design/city-puzzle.js`): kelime avı (35 kelime, bitirilen ünitelere göre), çini ustası (20 desen, şehirdeki çini duvarı), sır avı (18 bilmece); her biri 20 kademe, günde bir kez akçe. Test: `scripts/test-city.cjs 12`. Sonra eklenebilir: sıraya diz, mozaik, kervan yolu.
- **Canlıdaki hata (Build 163-164):** şehre ilk girişte karşılama ve hediye ev, ortak cami bilgisi gelince siliniyor, harita dokunuşa kapalı kalıyor. Dalda düzeltildi (`test-city.cjs 13`), bir an önce yayınlanmalı.
- İlk 10 dakika bulguları (24 Aralık): "Yeni başlıyorum" diyene ilk soru zor gelebiliyor (örn. Enbiyâ 107), öğreten kart yok; ilk gün ana sayfada Lig, Sezon, Günün Soruları birlikte görünüyor.

## Güncelleme sırası (sahibiyle konuşuldu)
- App Store'dan önce yeni özellik yok: ilk 10 dakika, hız, hata düzeltme. Sonra: ustalar ve üretim zinciri; kervan ve namaz vaktine göre yaşayan şehir; balık tutma, halka görevleri, yeni şehirler.
- 25 Aralık 2026 kararı (sahibi onayladı): "Çocuk (8–12)" profilinde hesap açma, lig ve halka kapalı; profilden çıkmak için ebeveyn sorusu. Yaşı bilinmeyen kayıtlar da çocuk sayılır. Kod: `assets/design/placement.js` (`child`, `adult`), test: `scripts/test-first-visit.cjs 5`.
- 25 Aralık 2026 soru ve çeviri denetimi: 4.678 soru iki bağımsız göz ve hakem; 336 düzeltme, 15 soru emekli, dört dilde 2.352 çeviri düzeltmesi. Ek soruların düzeltmeleri `scripts/learn-extra/fixes.json` (derleme sırasında üstüne yazılır). Hocaya ilk gösterilecekler: U05-S06-004 (çıkarıldı), U10-S03-X002, U10-S04-X007, U16-S05-X011, U17-S07-X001, U28-S01-X006, U28-S01-X007.
- 2028 ve sonrası için Ramazan, bayram ve kandil tarihleri Diyanet takvimiyle karşılaştırılmalı (oyun Ümmü'l-kurâ takvimini kullanıyor; 2027 tutuyor).
- Halkadan çıkarılınca kod yenilenir: `20261229_halka_remove_new_code.sql` (29 Aralık, canlıda).
- Arapça oyuncu raporundan sonraya kalanlar: Arapça sayı uyumu ("5 أسئلة"), Arap şehirleri listede en altta, Latin harf adları, üye olma hatasının ekranın altında kalması.
- Çocuk oyuncu raporundan sonraya kalan: soruların çocuk diline uygun ayrı bir hâli.
- Yetişkin oyuncu raporundan sonraya kalanlar: eklenen doğru/yanlış sorularına daha çok "Yanlış" cevaplı soru, "Challenge" aşama adları, ısınma sorusunun aynı gün derste yinelenmesi, akşam vakti girince "vakit girdi" yazısı, bağlantı yokken üyelik hatası.
- Ayet okunuşları (256 ayet) `scripts/quran_reading.py` ile harekeli metinden kuralla üretiliyor; bir hocanın göz atması iyi olur.
- Şehir eklemeleri hazır (süs dükkânı, derste biten inşaat, iftar sofrası/mahya/davulcu, arkadaşa yardım). `20261226_city_help.sql` canlıda.
- Yaşayan şehir (`assets/design/city-live.js`): vakit, bahçe, dükkân kazancı, sokak kedileri, bayramlaşma, dört yolculuk (Mekke, Medine, Kudüs, Endülüs). 16 durağın metin ve soruları bir hocaya gösterilmeli.
- Geniş ekranlar (27 Aralık): `assets/design/wide.css` 600 pikselden geniş ekranları doldurur, 840'tan sonra Öğren iki sütun; test `scripts/test-wide-screens.cjs`. iOS projesi artık iPhone + iPad. App Store kaydı için 13 inç iPad ekran görüntüleri de gerekir. iPhone Duo'da gerçek cihaz ya da Xcode simülatörü denemesi yapılmadı.
- 28 Aralık (BUILD 9930bigpad): 13 inç iPad'de bütün uygulama %20 büyük (`deen-narrow`, `index.html`; test `scripts/test-wide-screens.cjs 5`). App Store görselleri yenilendi: 5 dilde 10 iPhone + 10 iPad (`docs/magaza`), metinlere şehir, sesler, fotoğraflı rehber, vakitler ve aile bölümü eklendi (`docs/app-store-metni.md`).
- Android uygulaması (27 Aralık'ta başladı): `android/` klasörü, derleme `.github/workflows/android-app.yml`. Eksikler: Google Play hesabı ve imza anahtarı, ana ekran widget'ı, mağaza metni ve görselleri, gizlilik metnine Android'in eklenmesi, Google Play Data safety formu, gerçek Samsung denemesi.
- **Yeni diller (28 Aralık, sahibiyle konuşuldu), App Store yayınından sonra, bu sırayla:** 1) Endonezce: Endonezya Şâfiî olduğu için mezhebe göre değişen soruların Şâfiî cevapları da hazırlanmalı, izinli bir Endonezce meal bulunmalı. 2) İspanyolca: yalnız giriş metinleri var, sorular çevrilmemiş, dil listesinde görünmüyor. Her biri yaklaşık 4.700 soru, arayüz ve 149 sesli replik.
- Build `9932pictures` (yayında: 184) (29 Aralık): 20 HD rozet (10 yeni), sandık ödülü yeni görünüm, rehber aşağı kayıyor, şehir görev kartı, Evimiz satın alma onayı, hikâyede binaların arkasında kalan 13 yer açığa taşındı.
  Aynı sürümde: yeni cami resmi, sezon ödül yolu, büyük resimli seviye yolu, Tekrar kartı, Arapça/Sure kart resimleri, şehirde 15 yeni çizim karakter.
- Build `9933sharp` (yayında: 185): 6 hayvanın bütün kıyafetleri, genç/bilge hâlleri ve kombo resimleri keskinleştirildi (768×1152); kartalın çini kaftanda kesik kafası, kaftan kollarındaki beyaz lekeler ve başörtülü kurdun çene altı düzeltildi. Eski hd/ klasörleri ve bozuk .avif dosyaları kaldırıldı.
- Build `9934words` (29 Aralık): Türkçede "Challenge" yerine "Meydan Okuma", Arapçada sayıya uyan isimler (`DEEN_AR`), halkadan çıkarma sonrası yeni kod. Test: `scripts/test-words.cjs`.
- Aynı sürümde: Kur'an yarışması meal gizliyken sorusuz kalıyordu (kolay seviyede soruların beşte biri), düzeltildi; Build 186 ile yayında.
- 30 Aralık 2026 (Build 186 ile yayında): Zayıf Ayet yarışması sonradan eklenen 12 sureyi de kapsıyor (28 sure; ustalık listesi de). Bu surelerin ayet ayet kaydı olmadığı için onlara dinleme sorusu gelmez; cevaplar sure yolunun kendi ilerlemesine yazılır. Test: `scripts/test-weak-ayahs.cjs [dil]`.
- Aynı ekranda düzeltildi (9937arena, Build 186 ile yayında): başlık cevabı artık önceden söylemiyor (sure, ayet no ve dinleme soruları); yazılar beş dilde kaynağında (`WORDS`, `0354-…-arena-js.js`); durak işaretleri kutucuk çıkıyordu, Amiri Quran yazı tipi bağlandı. Yeni en/de/fr/ar metinleri anadil denetiminden geçmedi.
- 30 Aralık 2026 (9938ders, Build 187 ile yayında), yeni oyuncu denemesinden: %50 altında kalan ders artık hiçbir yerde bitmiş sayılmıyor (rozet, profil, görev, hedef; `deenLessonPassed`), ekranda nedeni yazıyor. Geçme kuralı aynı kaldı (karar: ilk denemede %50). Ana sayfada hedef "0/2 ders", görevler "Günlük görevler". Doğru/yanlış tek dokunuş. Profildeki ustalık yoldakiyle aynı hesap (başlanan ünitelerin ortalaması).
- Aynı sürümde: en/de/fr'de tekrar turundaki doğrular da puana giriyordu (%40 yerine %63, ders geçiyordu); düzeltildi, Build 187 ile yayında. Test: `scripts/test-lesson-end.cjs [dil]`.
- 2 Ocak 2027 (9942giris, sitede ve Build 190 ile): ilk kurulum bitince giriş ekranı bir kez çıkar (Google, Apple, e-posta, misafir), sonra seviye sorusu gelir. Çocuk profilinde ve internetsizken çıkmaz. Hesabı olan oyuncunun ilerlemesi yeni cihaza sormadan gelir. Misafir seçene ana sayfadaki hesap kartı 3 gün sonra çıkar. Test: `scripts/test-first-account.cjs`.
