# İçerik ve kayıt

İçerik düzenlerken uyulacak kısa kurallar: `data/CLAUDE.md`. Sorular oyunda nasıl kullanılır: `docs/OYUN-AKISI.md`.

## Müfredat

Kaynak: MEB, *İngilizce Dersi Öğretim Programı (Temel Eğitim)*, Türkiye Yüzyılı Maarif Modeli, 2. sınıf temaları:
https://tymm.meb.gov.tr/ogretim-programlari/ingilizce-dersi-temel-egitim/3

Tema sırası ve İngilizce adları resmîdir; Türkçe başlıklar, cümleler ve ipuçları bizimdir. Kelimeler temanın MEB kelime listesinden ve dil
kalıplarından alınır. Yazım: Türkiye.

| Sıra | id | Tema | Bölümler | 1. bölümün kelimeleri (`b: 1`) | 2. bölümün kelimeleri (`b: 2`) |
|---|---|---|---|---|---|
| 1 | g2school | Okulumuz (School Life) | 1-2, Z1 | okuldaki kişiler ve yerler | günler |
| 2 | g2class | Sınıfımız (Classroom Life) | 3-4, Z2 | sınıf eşyaları | renkler ve sayılar |
| 3 | g2personal | Ben (Personal Life) | 5-6, Z3 | vücut, hediye, doğum günü | kıyafet, hava |
| 4 | g2family | Ailem (Family Life) | 7-8, Z4 | aile bireyleri | oğul, kız, kişiyi anlatan sıfatlar |
| 5 | g2home | Evimiz ve Hayvanlar (Homes and Houses) | 9-10, Z5 | evin bölümleri ve eşyalar | hayvanlar |
| 6 | g2food | Yiyecekler (Life in the City and the World) | 11-12 | meyve ve sebze | öbür yiyecek ve içecekler |

### 3. sınıf (`data/words3.js`, `data/sentences3.js`)

Kaynak: aynı program, 3. sınıf temaları: https://tymm.meb.gov.tr/ogretim-programlari/ingilizce-dersi-temel-egitim/4
(adresteki sayı sınıftan bir fazladır). Kelimeler temanın "İçerik Çerçevesi" listesindendir. Millî bayramlar, "Turkish" dersi ve "turkey"
alınmadı (Türkiye ile ilgili kelime konmaz). Biçim ve kurallar 2. sınıfınkiyle aynıdır (`THEMES_3`, `SENTENCES_3`).

| Sıra | id | Tema | Bölümler | 1. bölümün kelimeleri (`b: 1`) | 2. bölümün kelimeleri (`b: 2`) |
|---|---|---|---|---|---|
| 1 | g3school | Okul Hayatı (School Life) | 1-2, Z1 | okuldaki kişiler ve yerler | aylar, doğum günü |
| 2 | g3class | Sınıf Hayatı (Classroom Life) | 3-4, Z2 | sınıf eşyaları ve araçları | dersler, 20-50 sayıları, renkler |
| 3 | g3personal | Kişisel Hayat (Personal Life) | 5-6, Z3 | vücut, saç, kişiyi anlatan sıfatlar | hava, kıyafet, takı |
| 4 | g3family | Aile Hayatı (Family Life) | 7-8, Z4 | aile bireyleri | günlük işler, ev işleri, hobiler |
| 5 | g3home | Köy ve Çiftlik (Homes & Houses & The Neighbourhood) | 9-10, Z5 | çiftlik hayvanları | köy, tarla ve çiftlik işleri |
| 6 | g3food | Yemek ve Lokanta (Life in the City & The World) | 11-12 | öğünler ve yiyecekler | dışarıda yemek |

Aynı kelime iki temada farklı anlamla geçebilir (g3home `water` sulamak, `milk` sağmak; g3food `water` su, `milk` süt): çeldirici yalnız aynı
temadan geldiği için karışmaz.

Zor bölüm temasının bütün kelimelerini sorar. Bölümler, soru sayıları ve zorluk eğrisi: `docs/HARITA-VE-FIZIK.md`, "Bölümler ve zorluk".

## THEMES_2 (`data/words2.js`)

`{ id, title, titleEn, color, words: [{ b, en, tr, emoji?, resimYok? }], tips: [{ en, ceviri, tr }] }`. Temada 22-30 kelime, 4 ipucu.
- `b`: kelimenin öncelikle sorulduğu bölüm (1 / 2). Her temada iki grup da doludur.
- `en` en çok 12, `tr` en çok 14 karakter; `en` ile `tr` farklı. `uniqueWords` tema içinde yinelenen `en` ya da `tr` değerini atar.
- `resimYok: true`: emojisi tek başına anlaşılmaz ya da temadaki başka kelimeyle karışır; resim sorusunda sorulmaz.
- `tips` (Adem Hoca'nın kartı): `en` İngilizce cümle, `ceviri` Türkçesi, `tr` kısa açıklama; üçü de zorunlu.
- Küçük harfli 3-6 harflik kelimeler Harfleri Topla'da ve Kelime Canavarı'nda kullanılır; her temada yeterince bulunmalıdır.

## SENTENCES_2 (`data/sentences2.js`)

`temaId: { fill: [{ s: "... ___ ...", a: "en değeri", tr }] }`. Temada 8 `fill`; `build` yoktur.
- Cevap o temada olmalı ve aynı temanın diğer kelimelerinden hiçbiri doğru sayılamamalı (çeldiriciler aynı temadan gelir).
- İki grubun kelimelerinden de cevap bulunur: bölüm önce kendi grubunun cümlelerini sorar.
- Cevabı temada olmayan soru hata vermez, oyunda sessizce elenir; testteki `contentTests` yakalar.

## Öğrenci verisi (yalnız biçim, gizli)

`data/students2.js`:

| Global | Biçim |
|---|---|
| `STUDENTS_2` | ad dizisi, büyük harf, tekrarsız. Yalnız bu adlar girebilir |
| `STUDENT_GENDERS_2` | ad -> `"kiz"` / `"erkek"`; yazılmayan nötr avatar alır (`makeAvatar`) |
| `ENEMY_NAMES_2` | canavar adları; öğrenci listesinden türetilir, canavar sayısını belirler |

`data/students3.js` aynı biçimdedir (`STUDENTS_3`, `STUDENT_GENDERS_3`, `ENEMY_NAMES_3`). `STUDENTS_3` doludur (2026-12-17); boş bırakılırsa 3. sınıf girişi serbest olur:
her ad girer, kayıt yalnız o cihazdadır ve rapora düşmez. Aynı adlı öğrenciler soyadının ilk harfiyle, noktasız ayrılır ("AD X").
Yerel kayıt anahtarı sınıfa göredir: `minikKasifler.v1.sinif2.ogrenci.<ad>`, `minikKasifler.v1.sinif3.ogrenci.<ad>`.

Sunucu öğrenci listesini aynı dosyadan okur: adın yazımı değişirse kod da değişir, eski kayıt görünmez olur.

## Kayıt (`js/storage.js`)

| localStorage anahtarı | İçerik |
|---|---|
| `minikKasifler.v1.sinif2.ogrenci.` + ad | öğrencinin (ya da Öğretmen'in) kaydı (JSON) |
| `minikKasifler.v1.misafir` | giriş yokken kullanılan kayıt |
| `minikKasifler.cihaz` | tarayıcının rastgele kodu (`dev` anahtarı) |
| `minikKasifler.bulut.bekleyen` | sunucuya gönderilemeyen kayıtlar |
| `minikKasifler.bulut.oneriler` | gönderilemeyen öneriler |
| `minikKasifler.sound` | `"0"` / `"1"`, ortak |
| `minikKasifler.music` | `"0"` / `"1"`, ortak (`js/music.js` yazar) |
| `minikKasifler.touchButtons` | `"0"` / `"1"`, ortak (`js/game.js` yazar) |
| `minikKasifler.efekt` | `"0"` / `"1"`, ortak (`js/efekt.js` yazar) |
| `minikKasifler.yenilik.2.` + ad | öğrencinin gördüğü son yenilik id'si (`js/game.js` yazar) |

Kayıt: `{ unlocked, stars, best, sound, tries, falls, plays, wins, mistakes, lastPlayed, lastLogin, epoch, dev, say, konus, canavar, sokak, gun, yanlis, dolap, devam }`.
`stars`, `best`, `tries`, `falls` bölüm id'sine göredir (zor bölümler 13-17); `falls` çukura düşme sayısı; tarihler ISO metni;
`gun`: `{ tarih: "YYYY-AA-GG", dev: { cihaz: saniye } }` günlük oyun süresi. `say` ve `konus` (telaffuz, konuşma) bu oyunda boş kalır.

- Anahtar listedeki özgün yazımdır: **listede ad yazımı değişirse eski kayıt görünmez olur.**
- `sanitize` tanımadığı alanı atar. `sound` öğrenci kaydından değil ortak anahtardan okunur.
- `setLevelResult` en iyi yıldız ve puanı tutar, sonraki bölümü açar (`unlockTo`: zor bölüm kuralı, `docs/OYUN-AKISI.md`).
  `unlocked` normal bölüm id'sini gösteren bir sayıdır; zor bölüm onu `unlockTo`'ya taşır (14-18'e değil).
- `setFight` Kelime Canavarı seviyesinin yıldızını `canavar` alanına yazar (seviye 1-10), en iyisi kalır.
- `setSokak` Sokak Kahramanı'nda bitirilen kısmı (`k` 0-4) ve yıldızı (`y` 0-3) `sokak` alanına yazar, en iyisi kalır.
  Dövüş yıldızları bölüm yıldızına ve Dolabım'a sayılmaz.
- `recordAttempt` bitirince ve kaybedince çağrılır; haritaya çıkmak ya da yeniden başlatmak deneme sayılmaz.
  Denemedeki düşme sayısını cihaz sayacına bölüm başına ekler (`dev[cihaz].falls`).
- `yanlis`: yanlış yapılan kelimeler, `en` -> `{ n: toplam yanlış, k: 1 tekrar bekliyor / 0 doğru bildi, lv: bölüm id, t: ISO }`.
  En çok 30 kelime (`MAX_WORDS`); fazlasında önce tekrar bekleyenler, sonra yeni tarihliler kalır. `wrongWord`, `rightWord`, `reviewWords`.
- `dolap`: takılan kıyafet ve hayvan, `{ s: { yuva: eşya id }, t: son değişiklik (ISO) | null }`; hiç seçilmediyse `{ s: {}, t: null }`.
  Yalnız seçim yazılır; açık eşyalar yıldızdan hesaplanır (`docs/KIYAFET-VE-HAYVAN.md`). `setDolap` bütün seçimi yazar.
  `sanitize` tanımadığı eşyayı ve yanlış yuvayı atar (`ESYA`). Raporda ve CSV'de yoktur. Sıfırlama seçimi de siler.
- `devam`: yarım kalan bölümler, bölüm id -> `{ p: biten aşama 1-3 | 0 silindi, e: yanlış, r: e'nin rapora yazılmış kısmı, s: puan,
  z: kalan saniye, t: ISO }`. `setDevam(id, veri)` verilen alanları yazar, `null` siler (`p: 0` kalır); `getDevam(id)` yarım kalanı ya da
  `null` verir. Oyundaki kullanımı `docs/OYUN-AKISI.md`, "Kaldığı yerden devam". Raporda ve CSV'de yoktur.
- Kayıt önce tarayıcıda tutulur; sitede veritabanıyla eşitlenir (`docs/ORTAK-KAYIT.md`).

**Tema ya da bölüm sayısı değişirse:** kayıt bölüm id'siyle tutulur; eski yıldız o id'de kalır. Normal bölüm sayısı değişirse zor bölümlerin
id'leri de kayar (`normal.length + k`).

## Rapor

`showReport` (`js/game.js`) öğrencilerin kaydını `SaveData.loadUser` ile okur; `UI.showReport` sekmeleri ("2. Sınıf", "3. Sınıf", "💬 Öneriler"),
`renderReport` tabloyu kurar, `summarize` toplar.
- Sütunlar: Öğrenci, Bitirdiği bölüm, Yıldız, Toplam puan, Deneme, Yanlış, Düşme, Zorlandığı kelimeler, Kelime Canavarı, Sokak Kahramanı,
  Son oynama, Cihaz, sonra haritadaki sırayla bölümler (`label`; zor bölümün başlığı sarı, `.lv-hard`).
- "Zorlandığı kelimeler" (`hardWords`): en çok yanlış yapılan 5 kelime, "kelime (n)", tekrar bekleyen 🔁. Bölüm hücresinde düşme varsa `↓n` (`.lv-fall`).
  "Kelime Canavarı": geçilen seviye ve yıldız; "Sokak Kahramanı": "🥋 3/4" ya da "🥋 4/4 · ★ 2".
- Hücrenin açık / kilitli görünümü `Grades.isOpen` ile hesaplanır.
- `downloadCSV`: `;` ayraç, UTF-8 BOM (Türkçe Excel), 50 sütun; bölüm başına yıldız ("B1 yıldız", "BZ1 yıldız") ve düşme sütunları. Öneriler girmez.
- Sıfırlama: satır butonu, onay, `SaveData.resetUser`. Listede olmayan öğrencinin satırında "Sil" vardır (`removeUser`).
- Öneriler sekmesi (`renderFeedback`): sunucudaki öneriler, en yeni üstte.
