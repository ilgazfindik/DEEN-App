# Bekleyen işler

Son güncelleme: 11 Aralık 2026 (PR #312 sonrası)

## Senin yapman gerekenler
- Supabase panelinde Authentication → Policies altından sızdırılmış şifre korumasını (leaked password protection) aç.
- 22 kıyafet görselini `claude/festive-feynman-2q27ww` dalına yükle: 15 kaplumbağa, 5 kurt (robe_brown_tasbih, robe_white_crescent, thobe_mosque_scarf, robe_green_vest_dark, cloak_green), baykuş robe_black_gold, kartal robe_navy_crescent.
- 13 eksik Arapça harf sesi ve 2 dinleme dersinin ses kayıtları.

## Ürün kararı gerekenler
- Ders %70'in altında (hatta %0) bitse de tamamlandı sayılıyor, ödül veriliyor ve yol ilerliyor. Eşik uygulansın mı?
- Ders ortasında uygulama kapanınca harcanan 3 enerji geri verilmiyor, ders baştan başlıyor.
- Arapça ve sure dersleri XP ve seri vermiyor; oyuncuya söylenmiyor.
- Ücretsiz "Hızlı tekrar" her seferinde +5 Pırıltı veriyor (günlük sınır 30).
- Kıyafetler Market'te fiyatlı ve indirimli görünüyor ama satın alınamıyor ("YAKINDA").
- Hayvanların açılma kuralı ekranlar arasında çelişiyor (Market: sandıktan; Hayvan Odası: seviyeyle).

## Uzman kontrolü (içerik değiştirilmedi)
- Kâfirûn, İnşirah ve Tîn surelerinde Diyanet meali "Elmalılı meali" diye gösteriliyor (lisans).
- İnşirah 2-3 ve Zilzâl 4-5'te aynı meal iki ayete yazılmış; Felak 3 "şerriden" yazımı.
- U13-S01-X005: erkekte avret "göbekten" (Hanefî: göbek altından).
- U13-S05-X005 ile U18-S04-X007 kaza namazı zamanında çelişiyor.
- U09-S02-X004 sûra üfürülme sayısı; U16-S01-X005 / U22-S02-X005 zekâtın farz kılındığı yıl; U18-S04-X001 seferîlik mesafesinde "yaklaşık".
- 448 Arapça soru uzman listesinde (CSV dosyaları daha önce verildi).

## Teknik işler
- Ana soru bankası: U15-S01-010 / U15-S03-007 (oruç) ve U12-S03-009 / U12-S05-003 (abdest ayeti) birden fazla doğru cevaba açık. Düzeltmek 5 dilin çeviri dosyalarındaki kaynak metni de güncellemeyi gerektiriyor.
- Eşleştirme sorularında aynı sağ değer iki kez (U05-S02-008, U05-S02-005, U05-S04-003/009/013, U04-S04-007).
- 34 tekrar eden soru; "Challenge" İngilizcesi ve soru metinlerinde eski "DEEN" adı.
- Almanca, Fransızca ve Arapça ekranlarda kalan Türkçe yazılar (seri paneli, profil başlığı, "Kaydet", sesli okuma ayarı); Arapça Sure Yolu sayaçları ters.
- Genel tasarım belirteçleri hâlâ teal (`assets/design/deen-ds.css`); Market'te mavi-yeşil butonlar; Arapça panel/ölçüm sayfaları yeşil.
- Sekme geçişleri yavaş (özellikle Öğren); ders sonu seri kutlaması bazen sonraki dersin ilk sorusunun üstünde açılıyor.
- Erişilebilirlik: ders ekranında `inert`/`role=dialog` yok, pencerelerde odak tuzağı yok, düşük kontrast, büyük yazıda taşma.
- Google Fonts dış bağımlılığı (çevrimdışı ve gizlilik).


## Arka plan müziği (geçici)
- Şu an Gemini (Lyria) ile üretilmiş "Morning in the Valley" geçici olarak çalıyor (`assets/audio/music-loop.m4a` / `.mp3`).
- Yayından önce: Gemini şartlarında ticari kullanım iznini kontrol et, ya da kendi yaptığın / lisanslı bir müzikle değiştir. Değiştirmek için iki dosyayı ve `assets/design/sound.js` içindeki `LOOP_LEN` değerini güncellemek yeterli.
