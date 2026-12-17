# tests/ - test ve ekran görüntüsü (tek kaynak)

Gerekenler: Git Bash, perl, cygpath, Microsoft Edge. Node gerekmez. Oyun dosyaları değişmez.

```
bash tests/calistir.sh test                      # bütün testler (~1,5 dk)
bash tests/calistir.sh ses                       # müzik ve efektler (~60 sn, gerçek zaman)
bash tests/calistir.sh shot-1-school shot-9-sky  # görüntü: shot-<N>-<sahne>
WS=740,360 bash tests/calistir.sh shot-4-sky     # başka pencere boyutu
TEST_OUT=/yol bash tests/calistir.sh test        # başka çıktı klasörü
```

`shot-N` içindeki **N haritadaki sıradır**, bölüm numarası değil: 3 = Z1, 4 = bölüm 3, 17 = bölüm 12. Dik telefon (döndürülmüş): sona `-dik`, `WS=500,900`. 3. sınıfın bölümü (Tuba Hoca, 3. sınıf kelimeleri): sona `-s3` (`shot-1-teacher-s3`).
Varsayılan çıktı: `%TEMP%/minik-kasifler-test`.

Testte gerçek öğrenci adı kullanılmaz: `__srv.uydur()` `data/students2.js`, `__srv.uydur(3)` `data/students3.js` yüklenir yüklenmez listeyi aynı sayıda uydurma adla değiştirir
(`ogrenci listesi` satırında `uydurma=true`). Yine de görüntüleri projeye koyma.

## Sahneler

| Konu | Sahneler |
|---|---|
| Ekranlar | `login`, `map`, `devam`, `devambitti`, `report` (`-cok`: 24 öğrenci; `shot-3-report-cok`: tablo aşağı kaydırılmış) (2: sağa kaydırılmış), `menu`, `settings`, `pause`, `feedback`, `news` (yenilik satırı varken) |
| Bölüm | `ground`, `tower`, `sky`, `brick`, `bonus`, `burger`, `big`, `checkpoint`, `checkpoint2`, `school`, `schoolopen`, `enter`, `flagjump`, `avatars` |
| Sorular | `resim`, `dinle`, `harf`, `harfuzun` (en uzun kelime), `bosluk` (en uzun boşluk cümlesi), `uzunkelime` (en uzun kelimeler balonlarda; `-tr` Türkçeleri) |
| Adem Hoca, Tuba Hoca | `teacher`, `card` (Tuba Hoca: `-s3`) |
| Sarmaşık | `vinebrick`, `vinegrow`, `vineclimb`, `vinetop`, `vineleft` |
| Efekt | `senlik`, `levelend`, `levelendyeni`, `dans`; hava: `shot-1-ground` .. `shot-8-ground` |
| Kıyafet, hayvan | `kiyafet`, `kiyafetkus`, `kiyafetbuyuk`, `kiyafettirman`, `kiyafetdans`, `hayvanlar`, `hayvan`, `yardim`, `yardimuzak`, `yardimharf` |
| Dolap | `dolap`, `dolapson` |
| Kelime Canavarı (N: seviye) | `fightmap`, `fightsel`, `fightintro`, `fight`, `fightuyari` |
| Sokak Kahramanı | `sokakintro`, `sokak` (N. tur), `sokakyanlis`, `sokakpark` (N. tur), `sokakmarket` (2: yanlış), `sokakbaslik` (N. kısım), `sokakpatron` (1-6), `sokakhareket` (1-8 vuruşlar, 9 yere düştü, 10 rakip havada) |

## Çıktıyı okuma

Çıktı `SONUÇ: GEÇTİ` (çıkış 0) ya da nedenleriyle `SONUÇ: KALDI` (çıkış 1) ile biter. Beklenen değerlerin hepsi `degerlendir.pl` içindedir;
hiçbir satırda `HATA` ya da `ISTISNA` olmaz, `konsol hatalari: 0`'dır. Başlıca satırlar:

| Satır | Ne denetler |
|---|---|
| `B<sıra>: ok` (17) | harita: satır boyu, kapı, okul, balon, gökyüzü (`gok[...]` ulaşılan/toplam eşit), hamburger erişimi; tuğlalı ve tuğlasız |
| `icerik <tema>: ok` (6), `icerik bolumler: ok` | kelime ve cümle kuralları, bölümlerde yeterli soru. Tek doğru cevap elle denetlenir |
| `oyna B..` (17), `oyna hayvan B..` (17) | her bölüm baştan sona: `son=levelEnd yanlis=0 kafaVurulamayan=0`, `can=` bölümün canı; hayvanlı turda `hayvan=tür/true` |
| `zorluk`, `zor bolum`, `bolume gore can` | zorluk eğrisi azalmaz, süre listesi, zor bölümün kilidi ve `unlocked` ilerlemesi (13-17'ye sıçramaz), canlar |
| `soru turleri`, `dinle sorusu` | soru türleri, kutunun cevabı göstermemesi, kelime grubu, sahte sesle okuma |
| `harf topla`, `harf sigar`, `harf yeri`, `harf yakinligi` | yinelenen harf, puan ve seri bir kez; her kelime balonlara sığar; üst üste binme 0; yayılma `ort/en çok(bölge)` (yalnız rapor) |
| `konusma yok` | telaffuz ve konuşma kapalı, üç aşama bitince okul açılır |
| `kapi kapanir` | geçilen kapı arkadan kapanır; canavar, düşme, devam, hayvan, sarmaşıkla birlikte; ileri yol açık kalır |
| `siniflar`, `giris*`, `ogrenci listesi`, `hepsi girer`, `sifre` | sınıf listesi (2, 3), giriş, liste biçimi |
| `3.sinif icerik*`, `3.sinif oyna B*`, `3. sinif` | 3. sınıf içeriği, 17 bölümün oynanması, girişi, ayrı kayıt anahtarı ve "3-" sunucu kodu (`ucuncuSinifTests`, en son koşar) |
| `devam`, `devam sonu`, `devam birlestir`, `devam sunucu` | kaldığı yerden devam (tam metin karşılaştırılır) |
| `kontrol noktasi`, `dusunce donus`, `can kazanma` | düşünce dönüş, kontrol noktası, seriyle can |
| `yanlis kelime`, `yanlis birlestir` | yanlış kelime kaydı, tekrarı, düşme sayısı |
| `kelime canavari`, `... seviye`, `... oyun`, `... hoca` | dövüş kuralları; `oyun`: basit oyuncu her seviyeyi 60 canla oynar (`3:win/48sn/-0-0` = süre, kırmızıdan ve sıra hatasından giden can; toplam 15'i aşarsa seviye zordur) |
| `sokak`, `sokak oyuncu`, `sokak sonrasi canavar` | dört kısım, hedefin tekliği, yanlış ve saldırı canı, dövüş hareketleri (`hareket` art arda ve havada vuruşlar, `kaldir` havaya kaldırma, `yere` rakibin tekmesiyle düşme, `birlikte` 3 ve 4 kişilik turda en çok saldıran), basit oyuncunun süresi |
| `sunucu`, `istemci`, `cihaz *`, `toplu sifirlama` | `tests/sunucu.js` ile gerçek `api/kayit.js` ve bellekte Redis |
| `hoca sunucu`, `hoca istemci` | "Öğretmen" adıyla giriş (ayrı şifre, sınırsız can, kayıt gönderilmez), öneri |
| `gunluk sure`, `gunluk birlestir` | günlük süre sınırı |
| `rapor`, `csv` | sütun sayıları |
| `yenilikler` | yenilikler kartı (uydurma satırlarla) |
| `ogretmen`, `ogretmen karti` | Adem Hoca'nın yeri (`aralik` en az 5), kartı, 24 bilgi |
| `dolap *`, `kiyafet`, `hayvan`, `dovuste hayvan` | Dolabım, çizim, takip, yardım; `fizik=true`: eşya varken oyun aynı |
| `efekt`, `canlandirma`, `bolum sonu`, `ates`, `sarmasik`, `okuma destegi` | adı üstünde |

`ses`: 9 genel + 25 bölüm parçası `ok`, `farkli parca` en az 34, `farkli yogunluk: 100/100`, `ortam: ... uyum=17/17` (oyunun kullandığı 17 parça).
`menu` / `theme*` satırlarının süre ve `rms` değeri `degerlendir.pl`deki imzaya eşittir. Satırlar anında yazılır; süre aşılırsa çıktı yarıda kalır
(`cizim suresi` satırına bak).

## Nasıl çalışır

`calistir.sh`, `index.html`'den geçici `test.html` üretir: `<base>` ve hata yakalayıcı (`__errs`) ekler, öğrenci listesini uydurur,
`Engine.start`'ı `__u`/`__r` kancasına çevirir, sona `test.js`'i (ses için `ses.js`) koyar. `test.js` kareleri elle yürütür.

- `explore`: gerçek `Player.update` ile ulaşılabilirlik. Hareketli platform ve çöken blok durağandır.
- `playLevel`: bölümü uçtan uca oynar, okula girer. `oynaHayvan` aynısını hayvan ve kıyafetle yapar.
- `step` açık yenilikler kartını kapatır; çizimde ilerleyen durum için `stepR` kullanılır.
- `fakeSpeech`: sahte `speechSynthesis` (okunanlar `metin@hız`).
- `wait(n)` gerçek süre değil, n adımlık söz zinciridir; sunucuya giden adımlarda `wait(200)` kullanılır.
  Testte `setTimeout` kullanılmaz: `--dump-dom` bekleyen zamanlayıcıyı beklemez, sayfa SONUC yazılmadan dökülür ("SONUÇ YOK").
- `calistir.sh test` sınırı 600 sn: 2. ve 3. sınıfın 17'şer bölümü oynanır (yaklaşık 3-4 dakika).
- `izliTuval`: `Kiyafet.ciz` hatayı yuttuğu için tuval çağrılarını izler.

## Sınamadıkları

Canavar çarpışması (listeler boşaltılır; ateş yalnız `fireTests`te), ekranların görünümü, gerçek telefon ve dokunmatik, kulakla dinleme,
sesli okumanın kalitesi, öğrenciyle zorluk, gerçek Vercel ve Upstash.

## Tuzaklar

- Tarayıcı profili koşular arasında kalır; `test` başında `minikKasifler` kayıtları silinir. Silinmezse günlük süre dolar, `Game.run` null olur.
- Bilerek yanlış harf seçen test, doğru harfin yinelenen kopyasını seçmemelidir ("mum", "dad", "baby").
- Yarıda kesilen test başsız Edge'i açık bırakabilir; sonraki test takılırsa çıktı klasöründeki profille açılmış `msedge` sürecini kapat.
  Aynı anda iki test çalıştıracaksan `TEST_OUT` ile ayrı klasör ver.
- `index.html` içindeki `<head>`, `<script src="data/students2.js"></script>`, `<script src="js/bulut.js"></script>` ya da
  `<script src="js/game.js"></script>` yazımı değişirse düzenek bozulur.
- Uzun oynatma günlük süreyi doldurursa öğrenci çıkışa düşer ve sonraki testler bozulur (`playLevel` süreyi geri alır).
  `dolapTests` bu yüzden zincirin sonundadır.
- 27 satır ve 12 gök satırı (+ `lv.vine.extra`) `test.js`'te elle yazılıdır; `SKY_ROWS` değişirse güncelle.
- `dolap birlestir` beklenen 14 eşyayı testte elle tutar; yeni eşyada güncelle.
