# 0004 - 3. sınıf: aynı oyun, 3. sınıf müfredatı

- Tarih: 2026-12-17
- Durum: Tamamlandı
- Yedek: minik-kasifler-yedek-20261217-124907

## İstek
2. sınıf oyununun aynısı, yalnız kelimeler ve müfredat 3. sınıfınki olsun. Öğretmenin seçimleri: 3. aşama yine Harfleri Topla (kısa cümle kurma
yok), yardımcı öğretmen Adem Hoca, 2. sınıfla **aynı link**; öğrenci listesi sonra verilecek. Kelime listesi oyuna konmadan önce öğretmene
gösterildi ve onaylandı.

## Neden böyle yapıldı
- Aynı link istendiği için ayrı proje açılmadı; oyun ikinci sınıfı kaldırabiliyordu (kayıt anahtarı, sunucu kodu ve rapor sınıf alıyordu).
  0001'deki "Tek sınıf vardır" kuralı öğretmenin bu kararıyla kalktı.
- İçerik MEB'in 3. sınıf temalarının "İçerik Çerçevesi" listesinden: https://tymm.meb.gov.tr/ogretim-programlari/ingilizce-dersi-temel-egitim/4
  Millî bayramlar, "Turkish" dersi ve "turkey" alınmadı (Türkiye ile ilgili kelime konmaz kuralı).
- Onaylanan listeden sonra iki küçük değişiklik testten geldi: okul temasında harf toplanacak kısa kelime yoktu (aylar büyük harfli), MEB
  listesindeki "help" ve "run" eklendi, 30 kelime sınırı için "corridor" ve "holiday" çıktı; "cake" 1. bölüme geçti.
- Sunucu kodu 2. sınıfta "2-" olarak kaldı (eski kayıtlar bozulmasın); 3. sınıf "3-" alır. Öğretmen her sınıfta "2-": tek kişidir.
- 3. sınıf listesi boş bırakıldı: uydurma ad yerine serbest giriş. Kayıt o cihazda kalır, sunucu listede olmayanı 404 ile geri çevirir.
- Sokak Kahramanı'nda yalnız market sınıfa göre değişti: kıyafet ve görünüş karakterin üstüne çiziliyor, kalıpları ("has got",
  sunglasses, boots, coat) 3. sınıf programında da var.

## Ne değişti
| Dosya | Fonksiyon / bölüm | Değişiklik |
|---|---|---|
| `data/words3.js`, `data/sentences3.js` | hepsi | 6 tema (g3school ... g3food), temada 26-30 kelime, 8 boşluk cümlesi, 4 ipucu |
| `data/students3.js` | biçim | `STUDENTS_3`, `STUDENT_GENDERS_3`, `ENEMY_NAMES_3`; şimdilik boş (serbest giriş) |
| `js/grades.js` | `buildLevels`, `sinif` | Bölüm kurucu temaları parametre alır; `DATA` 2 ve 3, `list` `[2, 3]` |
| `index.html` | menü, rapor, betikler | "🎒 3. Sınıf Öğrenci Girişi" düğmesi, "3. Sınıf" rapor sekmesi, üç yeni veri betiği |
| `js/ui.js`, `js/game.js` | `init`, `onStudentLoginOpen`, `onResetAll`, içerik denetimi | 3. sınıf düğmesi ve sekmesi; giriş sınıfı düğmeden; toplu sıfırlama her sınıfı alır |
| `js/storage.js` | `PREFIXES` | `minikKasifler.v1.sinif3.ogrenci.` |
| `js/birlestir.js`, `api/kayit.js` | `idFor(ad, sinif)`, `lists` | 3. sınıf "3-" kodu; sunucu iki listeyi okur |
| `js/school.js` | `SCHOOL_NAMES` | 3. sınıf aynı okul |
| `js/sokak.js` | `YIYECEK_3`, `marketTurlari` | 3. sınıf marketi 3. sınıf yiyecekleriyle |
| `tests/` | `ucuncuSinifTests`, `contentTests(onek)`, `playLevel(..., onek)`, `sunucu.js`, `calistir.sh` | 3. sınıf içeriği, 17 bölüm, giriş ve kayıt; test sınırı 600 sn |

## Davranış kuralları
- İki sınıf aynı oyunu oynar: aynı haritalar, aynı zorluk, Kelime Canavarı, Sokak Kahramanı ve Dolabım; yalnız kelime, cümle, ipucu,
  öğrenci listesi, yerel kayıt ve sunucu kodu ayrıdır.
- 2. sınıfın kayıt anahtarı ve sunucu kodu değişmez.
- 3. sınıf listesi gelince `data/students3.js` doldurulur (biçim `data/CLAUDE.md`); o zamana kadar girenlerin kaydı yalnız cihazdadır.

## Tuzaklar
- Testte `setTimeout` kullanılmaz: `--dump-dom` beklemez, çıktı "SONUÇ YOK" olur (`tests/CLAUDE.md`).
- Harfleri Topla küçük harfli 3-6 harflik kelime ister; ilk bölümlerde en çok 4 harf. Temanın iki grubunda da bunlardan yeterince olmalı
  (`contentTests` "grubun harf kelimesi az" der).
- Aynı `en` iki temada farklı anlamla olabilir (g3home `water` sulamak, g3food `water` su).

## Test sonucu
`bash tests/calistir.sh test`: GEÇTİ (2. sınıfın bütün testleri, 3. sınıfın 6 teması, 17 bölümü hatasız, giriş/kayıt/kod satırı).
Menü 960x540 ve 640x320'de görüldü. `ses` testi koşulmadı (müzik değişmedi).

## Güncellenen belgeler
`CLAUDE.md`, `CONTRACT.md`, `README.txt`, `data/CLAUDE.md`, `docs/MIMARI.md`, `docs/ICERIK-VE-KAYIT.md`, `docs/ORTAK-KAYIT.md`,
`docs/OYUN-AKISI.md`, `docs/SOKAK-KAHRAMANI.md`, `tests/CLAUDE.md`.

## Açık kalanlar
- 3. sınıf öğrenci listesi (öğretmen verecek).
- Gerçek 3. sınıf öğrencisiyle zorluk denenmedi; süre ve can 2. sınıfınkiyle aynıdır.
- Yayın: değişiklik GitHub'a gönderilince aynı Vercel adresinde açılır; gönderilmedi.
