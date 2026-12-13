# Bekleyen işler

Son güncelleme: 13 Aralık 2026 (teknik işler turu sonrası)

## Senin yapman gerekenler
- **Supabase şifre ayarları (senin yapacağın, ücretsiz):** Authentication → Sign In / Providers → Email: Minimum password length 8, Password requirements en az "harf ve rakam", Confirm email açık. (Sızdırılmış şifre kontrolü Supabase Pro istediği için uygulamanın içine eklendi: kayıt ve şifre yenilemede Have I Been Pwned ile kontrol ediliyor.)
- 2 kıyafet görseli kaldı: baykuş robe_black_gold (siyah-altın cübbe) ve kartal robe_navy_crescent (lacivert hilalli cübbe). 14 Aralık'ta gelen 22 görselin 20'si eklendi; bu ikisinin yerine kurt için iki görsel gelmişti (lacivert hilalli cübbe, kahverengi yelekli takkesiz cübbe), kurdun bunları zaten netleştirilmiş olduğu için kullanılmadı.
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

Kalanlar:
- Büyük yazı boyutunda taşma kontrolü (cihazda).

## Arka plan müziği (geçici)
- Şu an Gemini (Lyria) ile üretilmiş "Morning in the Valley" geçici olarak çalıyor (`assets/audio/music-loop.m4a` / `.mp3`).
- Yayından önce: Gemini şartlarında ticari kullanım iznini kontrol et, ya da kendi yaptığın / lisanslı bir müzikle değiştir. Değiştirmek için iki dosyayı ve `assets/design/sound.js` içindeki `LOOP_LEN` değerini güncellemek yeterli.
