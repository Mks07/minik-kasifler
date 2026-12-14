# 0001 - 2. sınıf oyunu: Minik Kaşifler

- Tarih: 2026-12-14
- Durum: Tamamlandı
- Yedek: -

## İstek
4. sınıf oyunu Kelime Koşusu gibi, yalnız 2. sınıf için, MEB'in 2. sınıf konularıyla ayrı bir oyun. Kendi adresinden açılacak.

## Neden böyle yapıldı
- Kelime Koşusu'nun 4. sınıf sürümü kopyalanıp yalnız 2. sınıfa indirildi. Aynı projeye üçüncü sınıf olarak eklenmedi: öğrenci listesi, veritabanı,
  şifreler ve adres ayrı olsun, birindeki değişiklik öbürünü bozmasın. Ortak kod paylaşılmaz; düzeltme gerekirse iki projede ayrı yapılır.
- Cümle sıralama, telaffuz ve konuşma kaldırıldı: 7-8 yaş uzun cümleyi ve mikrofonu kullanmakta zorlanır. Yerine kısa kelimelerin harflerini
  toplama kondu; kelimenin yazılışı ilk bölümlerde örnek durur.
- İçerik MEB'in 2. sınıf temalarından alındı: https://tymm.meb.gov.tr/ogretim-programlari/ingilizce-dersi-temel-egitim/3
- Telaffuz / konuşma kodu silinmedi, kapatıldı: `game.js` ve `ui.js` ile iç içedir, ileride açılabilir.

## Ne değişti
| Dosya | Fonksiyon / bölüm | Değişiklik |
|---|---|---|
| `data/words2.js`, `data/sentences2.js` | hepsi | 6 tema, temada 22-30 kelime (iki bölüm grubu `b`), 8 boşluk cümlesi, 4 bilgi |
| `data/students2.js` | biçim | Tek sınıf listesi; eski sınıfların verisi kaldırıldı |
| `js/grades.js` | `buildLevels2` | 12 normal + 5 zor bölüm; süre, can, soru sayısı ve harf eğrisi |
| `js/game.js` | `harfSorulari`, `grupta`, `grupOne`, `setupSentence` | 3. aşama Harfleri Topla; bölüm önce kendi kelime grubunu sorar |
| `js/game.js`, `js/birlestir.js`, `api/kayit.js` | `ogretmenLogin`, `enterOgretmen`, `isOgretmen`, op `ogretmen` | Öğrenci girişinden "Öğretmen" adıyla şifreli deneme girişi: sınırsız can |
| `js/teacher.js` | `drawTeacher` | Yardımcı öğretmen Adem Hoca |
| `js/fight.js`, `js/game.js` | `dovusKelimeleri` | Kelime Canavarı cümle yerine harf toplatır, hedef 4-13 kelime |
| `js/sokak.js` | `ESYA`, `GORUNUS`, `YIYECEK`, `tarif` | Sokak Kahramanı 2. sınıf kelime ve kalıplarıyla |
| `js/kiyafet.js` | `KATALOG` | Açılma yıldızları 17 bölüme göre: 2..51 |
| `js/storage.js`, `js/bulut.js`, `api/kayit.js` | anahtarlar | Yerel `minikKasifler.`, Redis `mk:` |
| `tests/` | hepsi | 2. sınıfa uyarlandı; testte öğrenci adları uydurulur |

## Davranış kuralları
- Tek sınıf vardır. Yeni sınıf bu projeye eklenmeden önce kullanıcıya sorulur.
- Bölüm 12 + 5'tir; zor bölüm temanın 2. bölümünden sonra gelir ve zorunludur.
- Ekrandaki yazı kısa, yazılacak kelime en çok 6 harftir.
- `TEACHER_PASSWORD` ile `OGRETMEN_PASSWORD` ayrıdır ve aynı olmamalıdır.
- Kelime Koşusu'nun klasörüne, deposuna ve veritabanına dokunulmaz.

## Tuzaklar
- `js/levels.js` yalnız harita kaynağıdır; içindeki tema, süre ve sayılar kullanılmaz.
- Bölüm ya da tema sayısı değişirse zor bölüm id'leri (`normal.length + k`) ve Dolabım'ın son yıldızı da değişir.
- Geçilen aşama kapısı arkadan kapanır: kapının açıklığından aşama çıkarılmaz.

## Test sonucu
`bash tests/calistir.sh test` ve `ses`: GEÇTİ.

## Güncellenen belgeler
Bütün belgeler bu oyuna göre yeniden yazıldı; `docs/KONUSMA.md` ve `docs/TELAFFUZ.md` kaldırıldı (`docs/OYUN-AKISI.md`, "Kapalı aşamalar").

## Açık kalanlar
- Gerçek 2. sınıf öğrencisiyle zorluk denenmedi (kelime sayısı, süre, dövüş hızı).
- Canlı sunucu (GitHub, Vercel, Upstash) kurulmadı; adımlar `README.txt` içindedir.
- 8. ve 11. bölümde Harfleri Topla'nın harfleri geniş alana yayılıyor (düz zemin az).
- Telefonda uzun boşluk doldurma cümlesi aşama etiketinin sonunu örtüyor.
- Gün adları bölümünde (2. bölüm) günlerin resmi olmadığı için gruptan resim sorusu gelmez.
