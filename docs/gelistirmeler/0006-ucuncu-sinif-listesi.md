# 0006 - 3. sınıf öğrenci listesi

- Tarih: 2026-12-17
- Durum: Tamamlandı
- Yedek: -

## İstek
Öğretmen 3. sınıfın 22 öğrencilik listesini verdi.

## Neden böyle yapıldı
- Listede iki ad ikişer kez geçiyordu. Öğretmenin seçimiyle soyadının ilk harfi eklendi. Harf noktasız yazıldı ("AD X"):
  giriş adı birebir karşılaştırılır, çocuk noktayı unutursa giremezdi.
- Kız / erkek (karakterin saç biçimi) öğretmenin onayıyla adlardan tahmin edildi; yanlışı öğretmen söyleyince düzeltilir.
- Liste dolunca 3. sınıfta serbest giriş kapandı: o zamana kadar serbest girişle oynayanların yerel kaydı listedeki adla eşleşmezse görünmez.

## Ne değişti
| Dosya | Fonksiyon / bölüm | Değişiklik |
|---|---|---|
| `data/students3.js` | liste | 22 öğrenci, türleri, canavar adları |
| `tests/sunucu.js`, `tests/calistir.sh` | `uydur(n)` | 3. sınıfın gerçek adları da testte uydurma adla değişir (`srv.gercek3`) |
| `tests/test.js`, `tests/degerlendir.pl` | `ucuncuSinifTests`, toplu sıfırlama | Listede olmayan ad girmez; liste biçimi denetlenir; toplu sıfırlama iki sınıfı sayar |

## Davranış kuralları
- Oynamaya başlamış öğrencinin ad yazımı değiştirilmez (kayıt ada bağlıdır).
- Rapordaki toplu sıfırlama iki sınıfın öğrencilerini birlikte sıfırlar.

## Test sonucu
`bash tests/calistir.sh test`: GEÇTİ.

## Güncellenen belgeler
`docs/ICERIK-VE-KAYIT.md`, `README.txt`, `tests/CLAUDE.md`.

## Açık kalanlar
- Kız / erkek tahmini öğretmence denetlenmedi.
