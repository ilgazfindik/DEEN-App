# Kıyafet görselleri: yeniden üretim istekleri

Bu metinler ChatGPT (görsel oluşturma) veya Gemini'ye verilmek için hazırlandı. Her isteğe **iki referans görsel** ekle
(`referans-gorseller.zip` içinden, ilgili hayvanın):

- `<hayvan>-ornek-stil.png` → karakterin bugünkü çizim tarzı, yüzü ve duruşu (en önemlisi bu)
- `<hayvan>-ciplak.png` → aynı karakterin kıyafetsiz hali (boy ve oran için)

Hayvan adları: `lion` aslan, `cat` kedi, `wolf` kurt, `owl` baykuş, `turtle` kaplumbağa, `eagle` kartal.

## Neden pembe-mor (magenta) zemin?

Eski görseller beyaz zeminden kesildiği için kenarlarda beyaz kırıntı kaldı. Düz **#FF00FF** zemin hiçbir hayvanda ve
kıyafette olmayan bir renk; zemin temiz ayrılır. (Yalnızca **pembe elbise** isteğinde zemin olarak **#00FFFF camgöbeği** iste.)

## Çıkan görsel nasıl olmalı (kontrol listesi)

- [ ] Aynı karakter: aynı yüz, gözler, renkler, çizgi film tarzı (gerçekçi değil)
- [ ] Önden, dik duruş; kollar yanda, ayaklar yere basıyor
- [ ] Başın tepesinden (takke / sarık dahil) ayak uçlarına kadar **hiçbir yer kesilmemiş**
- [ ] Zemin tek renk, gölge yok, zemin çizgisi yok, yazı yok
- [ ] Işık yumuşak ve eşit; karakter referanstan daha koyu ya da daha parlak değil
- [ ] Dikey 2:3 (ör. 1024×1536)

Görseli bana gönder; arka planı ayırıp eski görselle aynı boy ve konuma hizalarım, kenar temizliğinden geçirip
uygulamaya koyarım.

---

## Ortak istek şablonu (İngilizce; görsel araçları İngilizceyle daha iyi sonuç veriyor)

Aşağıdaki şablondaki `{OUTFIT}` yerine listedeki kıyafet tarifini, `{ANIMAL}` yerine hayvanı yaz:

```
Use the attached character exactly as he is: the same {ANIMAL}, the same cartoon style, the same face, eyes,
colours and proportions, the same front-facing standing pose with arms down at the sides, and the same size and
position in the frame as in the reference picture. Only change the clothes: dress him in {OUTFIT}.
Keep the fur, face, hands and feet unchanged.
Soft, even, front studio lighting with the same brightness and colours as the reference; no dramatic shadows.
Background: one flat solid colour, pure magenta #FF00FF, with no shadow, no gradient, no floor line and no text.
Show the full body from the top of the head (including any headwear) to the tips of the feet; nothing cropped.
Vertical 2:3 picture, 1024x1536.
```

---

## Öncelik 1 — "Yeşil yelekli cübbe" (6 hayvanın hepsi)

Bugünkü görselde yüz gerçekçi çizilmiş (diğerlerinden farklı tarz) ve ayakların altı kesik.
Dosya: `ot_robe_green_vest` · hayvanlar: lion, cat, wolf, owl, turtle, eagle

`{OUTFIT}` =
```
a long white ankle-length thobe with a band collar, and over it an open dark green waistcoat (vest) with thin gold
embroidered edges and a small gold mosque motif near the bottom of each front panel
```

## Öncelik 2 — Aslan, "Sultan kaftanı"

Bugünkü aslan başka bir aslan gibi (yele ve yüz farklı, daha gerçekçi).
Dosya: `lion/ot_kaftan_sultan`

`{OUTFIT}` =
```
a long ivory and gold brocade sultan kaftan with rich gold patterns and gold buttons, and a white turban with a
small green jewel and a white feather on the front
```

## Öncelik 3 — Aslan ve kedi, takkeli cübbeler (yaka ve takke)

Yaka ile yele arasında tırtıklı beyaz çizgi var, takke yeleye iyi oturmuyor. Aslan ve kedi oyunun başında açık
olduğu için en çok bunlar görünüyor.

Dosyalar ve `{OUTFIT}` tarifleri (her biri ayrı istek):

| Dosya | `{OUTFIT}` |
|---|---|
| `ot_thobe_kufi` | a plain white ankle-length thobe with a neat round band collar and a short buttoned placket, and a white knitted kufi cap sitting snugly on top of the head |
| `ot_thobe_kufi_blue` | a plain soft blue ankle-length thobe with a neat round band collar and a short placket, and a white knitted kufi cap sitting snugly on top of the head |
| `ot_thobe_kufi_beige` | a plain beige ankle-length thobe with a neat round band collar and a short placket, and a white knitted kufi cap sitting snugly on top of the head |
| `ot_thobe_kufi_gray` | a plain mid-grey ankle-length thobe with a neat round band collar and a short placket, and a white knitted kufi cap sitting snugly on top of the head |
| `ot_thobe_kufi_olive` | a plain olive green ankle-length thobe with a neat round band collar and a short placket, and a white knitted kufi cap sitting snugly on top of the head |
| `ot_thobe_kufi_knit` | a plain white ankle-length thobe with a neat round band collar, and a white open-knit kufi cap with a visible lace pattern sitting snugly on top of the head |
| `ot_thobe_kufi_scarf` | a plain white ankle-length thobe with a neat round band collar, a white knitted kufi cap, and a long black knitted scarf around the neck hanging down the front with fringed ends |
| `ot_thobe_kufi_vest` | a plain white ankle-length thobe with a neat round band collar, a white knitted kufi cap, and an open black waistcoat with thin gold trim |

Aslan için şablona şu cümleyi de ekle (yele ile yaka geçişi için):
```
The collar must sit cleanly under the mane: the mane falls naturally over the collar with no white gap or jagged
edge between them. The kufi sits on top of the mane, centred between the ears.
```

Kedi için:
```
The kufi sits on top of the head between the ears; the ears stay fully visible.
```

## Öncelik 4 (isteğe bağlı) — Aynı tarzda takkesiz düz cübbeler

Aynı yaka sorunu düz cübbelerde de var. Önce Öncelik 3'ü dene; sonuç güzelse aynı tarifi takkesiz iste:
`ot_thobe` (white), `ot_thobe_blue`, `ot_thobe_beige`, `ot_thobe_gray`, `ot_thobe_olive` — tariften
"and a white knitted kufi cap..." kısmını çıkar.

---

## İpuçları

- Araç karakteri değiştirirse (yüz farklı, daha gerçekçi): "Keep the character identical to the reference; only the
  clothes change. Cartoon style, not realistic." diye ekleyip tekrar iste.
- Ayaklar ya da takke kesilirse: "Zoom out a little so there is empty magenta space above the head and below the feet."
- Gölge çıkarsa: "No shadow on the background at all."
- Aynı sohbette sırayla istersen tarz daha tutarlı kalır: önce bir hayvanın bütün kıyafetlerini bitir, sonra diğerine geç.
