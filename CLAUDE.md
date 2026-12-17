# Minik Kaşifler

2. ve 3. sınıf İngilizce dersi için 2D platform oyunu. Saf HTML/CSS/JS ve canvas; derleme adımı yok.
İki sınıf aynı oyunu, aynı linkte oynar; giriş düğmesi sınıfı seçer, kelime ve öğrenci listesi sınıfa göredir.
`index.html` çift tıklanarak (`file://`) açılır. 6 tema, 17 bölüm (12 normal + tema 1-5'e birer zor bölüm). Her bölüm 3 aşamadır
(Kelime Eşleştirme, Boşluk Doldurma, Harfleri Topla) ve okula girilerek biter.
Oyun, 4. sınıf oyunu Kelime Koşusu'ndan türetildi; iki proje ayrıdır (`docs/gelistirmeler/0001-ikinci-sinif-oyunu.md`).

Bu dosya giriş kapısıdır. Sistemi anlamak için önce buradan ilgili belgeye git; kodu ancak
belge yetmediğinde tara. Belge ile kod çelişirse kod doğrudur; belgeyi aynı işte düzelt.

## Zorunlu süreç

**Başlamadan önce**
1. Aşağıdaki okuma haritasından işe uyan belgeyi oku. Dokunacağın klasörün `CLAUDE.md` dosyasını da
   elle oku: oturum `css/` gibi bir alt klasörden açıldıysa kardeş klasörlerinki kendiliğinden yüklenmeyebilir.
2. `docs/gelistirmeler/README.md` indeksine bak; aynı konuda eski kayıt varsa oku.
3. Büyük işten önce proje klasörünü yanına `minik-kasifler-yedek-YYYYMMDD-HHMMSS` adıyla kopyala.

**İş bitince (kod, veri biçimi ya da davranış değiştiyse atlanamaz)**
1. `bash tests/calistir.sh test` çalıştır ve **çıktıyı oku** (nasıl okunacağı: `tests/CLAUDE.md`).
   Görünüm değiştiyse `shot-...` görüntüsüne de bak.
2. `docs/gelistirmeler/SABLON.md` dosyasını kopyalayıp `docs/gelistirmeler/NNNN-kisa-ad.md` oluştur
   (NNNN = son numara + 1).
3. İndekse satır ekle: `docs/gelistirmeler/README.md`.
4. Etkilenen belgeyi güncelle: `docs/`, `CONTRACT.md` (imza/veri şekli), klasör `CLAUDE.md`,
   öğretmeni ilgilendiriyorsa `README.txt`.
5. Yeni modül ya da sistem eklediysen `docs/` altında yeni konu MD'si aç, aşağıdaki haritaya ve
   dosya tablosuna ekle.
6. Yazdığın MD'lerde öğrenci adı ve şifre olmadığını denetle.
7. Değişiklik öğrencinin gördüğü bir şeyse kullanıcıya **"Bu güncelleme öğrencilere bilgi kutusunda gösterilsin mi?"** diye sor
   (önerdiğin kısa metinle). Evet derse `data/yenilikler.js` başına yeni satır ekle (`docs/OYUN-AKISI.md`, "Yenilikler kutusu").

Yalnız yazım düzeltmesi ya da tek kelimelik içerik düzeltmesi kayıt gerektirmez.
Toplu içerik değişikliği tek kayıttır.

## Okuma haritası

| İş | Oku | Kod |
|---|---|---|
| Genel yapı, yükleme, globaller | `docs/MIMARI.md` | `index.html`, `js/` |
| Fonksiyon imzası, veri şekli | `CONTRACT.md` | `js/` |
| Giriş, ekran, aşama, can, puan, yıldız, HUD, girdi, yenilikler kutusu, Adem Hoca, Tuba Hoca | `docs/OYUN-AKISI.md` | `js/game.js`, `js/ui.js`, `js/engine.js`, `js/teacher.js` |
| Müzik, ses efekti | `docs/SES-VE-MUZIK.md` | `js/audio.js`, `js/music.js` |
| Harita, karo, fizik, kamera, canavar, okul, bayrak, bölüm zorluğu | `docs/HARITA-VE-FIZIK.md` | `js/levels.js`, `js/stages.js`, `js/sky.js`, `js/grades.js`, `js/entities.js`, `js/school.js` |
| Kelime, cümle, müfredat, kayıt, rapor | `docs/ICERIK-VE-KAYIT.md` | `data/`, `js/storage.js`, `js/ui.js` |
| Görünüm, düzen, yatay ekran | `css/CLAUDE.md` | `css/style.css`, `js/ekran.js` |
| Ortak kayıt, veritabanı, sunucu, şifreler | `docs/ORTAK-KAYIT.md` | `api/kayit.js`, `js/birlestir.js`, `js/bulut.js` |
| Sarmaşık | `docs/SARMASIK.md` | `js/vine.js`, `js/game.js` |
| Kelime Canavarı dövüşü | `docs/KELIME-CANAVARI.md` | `js/fight.js`, `js/game.js` |
| Sokak Kahramanı | `docs/SOKAK-KAHRAMANI.md` | `js/sokak.js`, `js/hareket.js`, `js/game.js` |
| Arka plan sahnesi, ateş atan canavar | `docs/ARKAPLAN-VE-ATES.md` | `js/arkaplan.js`, `js/ates.js`, `js/grades.js` |
| Görsel efekt, karakter canlandırması, bölüm sonu kutlaması | `docs/EFEKTLER.md` | `js/efekt.js`, `js/entities.js`, `js/ui.js` |
| Kıyafet, evcil hayvan, hayvanın yardımı, Dolabım | `docs/KIYAFET-VE-HAYVAN.md` | `js/kiyafet.js`, `js/hayvan.js`, `js/entities.js`, `js/game.js`, `js/ui.js` |
| Test, ekran görüntüsü | `tests/CLAUDE.md` | `tests/` |
| Bir şey neden böyle? | `docs/gelistirmeler/README.md` | - |
| Öğretmene anlatım, yayın adımları | `README.txt` | - |

## Dosyalar

| Dosya | Sorumluluk |
|---|---|
| `index.html` | Canvas, HUD, ekran bölümleri, betik sırası |
| `css/style.css` | Bütün stiller |
| `js/config.js` | Ortak sabitler (`CONFIG`) |
| `js/levels.js` | 16 kaynak harita, elle çizilmiş 15 satır |
| `js/stages.js` | Haritayı 3 aşamalı yapar, balonları düzeltir |
| `js/sky.js` | Gökyüzü katmanı, kırılır tuğlalar, okul alanı |
| `js/grades.js` | 2. ve 3. sınıf içeriği, her sınıfa 17 bölüm (`Grades`) |
| `js/birlestir.js` | Kayıt biçimi ve birleştirme (`Birlestir`); sunucuyla ortak |
| `js/storage.js` | Kayıt (`SaveData`) |
| `js/bulut.js` | Ortak kayıt istemcisi (`Bulut`) |
| `api/kayit.js` | Ortak kayıt sunucusu (Vercel Function) |
| `js/audio.js` | Ses ve sesli okuma (`Sound`) |
| `js/music.js` | Arka plan müziği (`Music`) |
| `js/ekran.js` | Yatay görünüm ve ekran boyutu (`Ekran`) |
| `js/engine.js` | Döngü, canvas boyutu, girdi (`Engine`, `Input`) |
| `js/entities.js` | Varlıklar, dünya, çarpışma, çizim (`Entities`, `World`) |
| `js/school.js` | Okul binası ve Türk bayrağı |
| `js/teacher.js` | Yardımcı öğretmen: Adem Hoca (2. sınıf), Tuba Hoca (3. sınıf) |
| `js/arkaplan.js` | Bölüm manzaraları (`Arkaplan`) |
| `js/ates.js` | Ateş atan canavarlar (`Ates`) |
| `js/vine.js` | Sarmaşık: tuğla, tırmanma, tepe alanı |
| `js/efekt.js` | Hava, cevap ve bölüm sonu efektleri (`Efekt`) |
| `js/kiyafet.js` | Kıyafet kataloğu, açılması, seçimi ve çizimi (`Kiyafet`) |
| `js/hayvan.js` | Evcil hayvan: takip, tepki, yardım (`Hayvan`) |
| `js/telaffuz.js` | Ses tanıma (`Telaffuz`); bu oyunda kapalı |
| `js/fight.js` | Kelime Canavarı: 10 seviyeli harf toplama dövüşü (`Fight`) |
| `js/sokak.js` | Sokak Kahramanı: sokak, park, market, patron (`Sokak`) |
| `js/hareket.js` | Sokak Kahramanı'nın dövüş hareketleri ve eklemli iskeleti (`Hareket`); iki sınıf oyununda aynı dosya |
| `js/ui.js` | DOM ekranları, HUD, rapor (`UI`) |
| `js/game.js` | Durum makinesi ve oyun kuralları (`Game`) |
| `data/words2.js` | Temalar, kelimeler ve Adem Hoca'nın bilgileri (`THEMES_2`) |
| `data/sentences2.js` | Boşluk doldurma cümleleri (`SENTENCES_2`) |
| `data/words3.js`, `data/sentences3.js` | 3. sınıfın temaları, ipuçları ve cümleleri (`THEMES_3`, `SENTENCES_3`) |
| `data/yenilikler.js` | Öğrencilere bölüme girince gösterilen yenilikler (`YENILIKLER`) |
| `data/students2.js`, `data/students3.js` | **Gizli**: gerçek öğrenci adları (3. sınıf boşsa giriş serbest) |
| `tests/calistir.sh`, `tests/test.js`, `tests/sunucu.js`, `tests/ses.js`, `tests/degerlendir.pl` | Başsız Edge testi ve ekran görüntüsü |

## Değişmez kurallar

- ES module, `import`, `fetch`, CDN, dış yazı tipi, hazır görsel ya da ses dosyası **yok**.
  Tek istisna: `js/bulut.js` içindeki `/api/kayit` isteği. Oyun o istek olmadan da (`file://`) çalışır.
- Betik sırası korunur. Yeni betik: `index.html` + `CONTRACT.md` + gerekiyorsa `js/game.js` içindeki `REQUIRED`.
- `Storage` ve `Audio` global adı olarak kullanılmaz (tarayıcının yerleşik adları).
- Tema id'leri `data/words<n>.js` ile `data/sentences<n>.js`'te aynıdır (n = 2, 3); tema sırası bölüm sırasıdır. Öğrenciler oynamaya başladıktan sonra
  sıra ve bölüm sayısı değişmez (kayıt bölüm id'siyle tutulur).
- Cümle sıralama, telaffuz ve konuşma bu oyunda yoktur; açılması öğretmenin kararıdır (`docs/OYUN-AKISI.md`, "Kapalı aşamalar").
- Gökyüzü isteğe bağlıdır: zorunlu hiçbir şey (balon, kapı, bayrak) gökyüzüne konmaz.
- Gökyüzü yolu yalnız `-` karosuyla kurulur; bütün tuğlalar kırılsa bile bölüm geçilebilmelidir.
- Balonun dayanağı kırılır tuğla (`=`) olamaz.
- Karakterler özgündür; var olan hiçbir oyunun karakterine benzemez.
- Okul adı ve Türk bayrağı oranları değiştirilmez.
- Öğrenci 7-9 yaşındadır: ekrandaki yazı kısa, kelime 12 harften uzun değil; soru kutusuna dokununca soru okunur (resim sorusu dışında).
- Arayüz metinleri ve belgeler Türkçe, dosyalar UTF-8.

## Gizlilik

- Şifreler hiçbir dosyaya yazılmaz; yalnız Vercel ortam değişkenindedir: `TEACHER_PASSWORD` (rapor) ve `OGRETMEN_PASSWORD`
  (oyunu deneme girişi). İkisi aynı olmamalıdır (`docs/ORTAK-KAYIT.md`).
- Hiçbir MD'ye ya da `README.txt`'ye öğrenci adı ya da şifre yazma. Yalnız veri biçimini anlat.
- `data/students2.js` ve `data/students3.js` dosyalarını iş gerektirmedikçe okuma; okursan içeriğini ekrana ve belgeye taşıma.
- Oyun içi ekran görüntülerinde canavar etiketleri ad gösterir: projeye ya da belgeye koyma. Testler gerçek ad yerine uydurma ad kullanır.

## Belge kuralları

- Her bilginin tek evi var: imza `CONTRACT.md`, davranış `docs/`, klasör tuzağı klasör `CLAUDE.md`,
  gerekçe ve tarih `docs/gelistirmeler/`. Başka yerde yalnız bağlantı ver.
- `docs/` şimdiki durumu anlatır. `docs/gelistirmeler/` tarihçedir: eskiyen kayıt silinmez,
  "Yerine geçen: NNNN" notu alır.
- Satır numarası yazma; fonksiyon adı yaz. Fizik sabitlerinin değeri yalnız `docs/HARITA-VE-FIZIK.md` tablosundadır.
