# Bekleyen işler

Son güncelleme: 14 Aralık 2026 (ürün kararları alındı)

## Senin yapman gerekenler
- ~~Supabase şifre ayarları~~ yapıldı (14 Aralık). Sızdırılmış şifre kontrolü uygulamanın içinde.
- 13 eksik Arapça harf sesi ve 2 dinleme dersinin ses kayıtları.

## Ürün kararları (14 Aralık) — yapılacaklar
- [ ] Ders geçme eşiği %50: altında biten ders tamamlanmış sayılmaz, ödül vermez, yol ilerlemez.
- [x] Yarıda kalan derste harcanan enerji geri verilmez (karar: böyle kalsın).
- [ ] Arapça ve sure dersleri kazanılınca XP ve seri versin.
- [ ] "Hızlı tekrar" Pırıltısı oyunun mantığına göre düzenlensin (öneri: ilk 3 tekrar +5, günde en fazla 15; tekrar ödülü seri ve XP'den gelir).
- [ ] Kıyafet satışı kapatılsın: Market'te fiyat, indirim ve "YAKINDA" kalksın (yerine ileride başka bir sistem düşünülecek).
- [ ] Hayvanların açılma kuralı tek olsun ve her ekranda aynı yazsın.
- [ ] Sandıklardaki "5 sandık sonra efsanevi" garanti sayacı tamamen kalksın; sandıklar tamamen şansa bağlı olsun.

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

## Arka plan müziği
- "Morning in the Valley" (`assets/audio/music-loop.m4a` / `.mp3`) çalıyor; lisans konusu kullanıcı tarafından halledildi. Değiştirmek için iki dosyayı ve `assets/design/sound.js` içindeki `LOOP_LEN` değerini güncellemek yeterli.
