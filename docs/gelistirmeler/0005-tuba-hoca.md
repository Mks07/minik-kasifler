# 0005 - 3. sınıfın öğretmeni Tuba Hoca

- Tarih: 2026-12-17
- Durum: Tamamlandı
- Yedek: -

## İstek
3. sınıfın yardımcı öğretmeni uzun boylu, yuvarlak yüzlü, hafif balık etli bir kadın öğretmen olsun; adı Tuba Hoca, beyaz önlüklü.

## Neden böyle yapıldı
- 2. sınıf Adem Hoca ile kalır; öğretmen sınıfa göre seçilir (`Grades.current`). Yer, bulut, kart ve kurallar ortaktır: yalnız çizim, ad
  etiketi ve kart başlığı değişir.
- Çizim özgündür: omuz hizasında kestane küt saç ve yan kâkül, yuvarlak yüz ve dolgun yanaklar, gül rengi bluz, lacivert kloş etek,
  önü açık beyaz önlük, elinde yeşil kitap. Boyu Adem Hoca'dan biraz uzundur; ad etiketi bu yüzden 6 px yukarıdadır.

## Ne değişti
| Dosya | Fonksiyon / bölüm | Değişiklik |
|---|---|---|
| `js/teacher.js` | `drawTuba`, `ciz`, `hocaAdi`, `Teacher.draw`, `drawPortrait` | Sınıfa göre çizim ve ad |
| `js/birlestir.js` | `HOCA_NAMES`, `hocaAdi` | 2: Adem Hoca, 3: Tuba Hoca |
| `js/game.js` | `hoca` | Kart başlığı sınıfa göre |
| `index.html` | "Nasıl oynanır?" | İki öğretmenin adı |
| `tests/test.js`, `tests/degerlendir.pl` | `ucuncuSinifTests`, ekran görüntüsü `-s3` | Tuba Hoca adı denetlenir; 3. sınıf görüntüsü |

## Davranış kuralları
- Öğretmenin adı ve görünüşü sınıfa göredir; yeni sınıf eklenirse `HOCA_NAMES` ve `ciz` de güncellenir.

## Tuzaklar
- `Birlestir.HOCA_NAME` yalnız 2. sınıfınkidir; ekranda ad için `hocaAdi` kullanılır.

## Test sonucu
`bash tests/calistir.sh test`: GEÇTİ. `shot-1-teacher-s3` ve `shot-1-card-s3` görüldü (oyunda ve kartta Tuba Hoca).

## Güncellenen belgeler
`CLAUDE.md`, `CONTRACT.md`, `README.txt`, `js/CLAUDE.md`, `docs/OYUN-AKISI.md`, `tests/CLAUDE.md`.

## Açık kalanlar
-
