# js/ - kod kuralları

Davranış: `docs/OYUN-AKISI.md`, `docs/HARITA-VE-FIZIK.md`. İmza: `CONTRACT.md`. Süreç: kök `CLAUDE.md`.

## Kalıp

- Kod ES5'tir (`var`, `function`), IIFE içindedir; dışarıya tek yol `window.X`.
- `game.js` ve `ui.js` başka modülü çoğunlukla korumalı çağırır: `api()`, `S()`, `snd()`, `hasFn()`.
  Hata konsola yazılır (yineleneni bastırılır) ve oyun sürer; sorun ararken konsola bak.
- Oyun mantığı `game.js`'te, gösterim `ui.js`'te. UI, olayları `UI.init(handlers)` ile verilen işleyicilere iletir.

## Tuzaklar

- `stages.js` ve `sky.js` LEVELS'i yükleme anında **yerinde** değiştirir, `grades.js` ondan 17 bölüm kurup `LEVELS`'i yeniden yazar.
  Oyundaki harita `levels.js`'teki değildir; oradaki tema, süre ve sayılar kullanılmaz.
- `gates[k].open` "aşama bitti" demek değildir: geçilen kapı arkadan kapanır (`closeGateBehind`). Aşama için `run.phase`'e bak.
- Öğretmen girişinde can `Infinity`'dir: can hesabında `gidenCan` / `kalanCan` kullan, JSON'a ya da kayda yazma.
- Adem Hoca / Tuba Hoca (`hocaAdi(sinif)`) karakterdir, "Öğretmen" (`OGRETMEN_NAME`, `isOgretmen`) şifreli oyun girişidir; `game.js`'teki `hoca()` yalnız kart başlığıdır.
- Koddaki "sentence" Harfleri Topla'da ve `fight.js`'te kelime, "token" harftir.
- `school.js`, `entities.js`'ten sonra yüklenir ve `Entities`'e ekleme yapar.
- `entities.js` içinde `Enemy`, `WordBubble` ve `Player` için `draw` sonradan sarmalanır
  (`baseEnemyDraw`, `baseBubbleDraw`, `basePlayerDraw`). İlk tanımı değiştirirken sarmalayanı da oku.
  `js/arkaplan.js`, `js/ates.js`, `js/vine.js`, `js/efekt.js` ve `js/hayvan.js` de `World` / `Enemy` / `Monster` işlevlerini sarmalar.
- `isFullSolid` (oyuncu) ile `isSolid` (canavar, yerleşim) farklıdır. `-` karosunu yalnız `isOneWayTile` görür.
- Karakter çizimindeki `giy(...)` satırları kıyafet kancasıdır: çizim sırasını değiştirirsen kancayı da taşı (`docs/KIYAFET-VE-HAYVAN.md`).
- `SaveData` içindeki `sanitize` tanımadığı alanı atar. Yeni alan `defaults`, `sanitize` ve `merge`'e birlikte eklenir.
- `birlestir.js` `ESYA`, `kiyafet.js` `KATALOG`'un id ve yuvalarını yineler (sunucu `Kiyafet`'i yüklemez): ikisi birlikte değişir.
- `Kiyafet` seçimi bellektedir: öğrenci değişen her yolda `kiyafetSec({})` çağrılır (`logout`, `enterStudent`, `enterOgretmen`).
- `THEMES`, `SENTENCES`, `LEVELS` `grades.js` yüklenince hazır olur (`Grades.set`); önceki betikte okuma, değişkene alma.
- Ekran boyutunu `window.innerWidth` yerine `Ekran.width` / `height` ile oku (döndürme).
- `Input` basış bayrakları her adımdan sonra `endFrame` ile silinir; yalnız `update` içinde oku.
- Harita dışı sağ/sol katıdır; alt boştur (düşme).
- Türkçe büyük/küçük harf: ad karşılaştırması yalnız `normName` ile. Sabit metinde `toUpperCase` kullanma (i/İ).

## X eklemek için

| Ne | Nerede |
|---|---|
| Ses | `Sound`'a fonksiyon, `game.js`'te `S('ad')`; CONTRACT |
| Karo | `World.fromLevel`, katılık fonksiyonları, `drawTiles`; gerekirse `stages.js` ve `sky.js`; CONTRACT; HARITA-VE-FIZIK |
| Canavar türü | `Monster` (boyut, `update`, `draw`) ve `populateMonsters` içindeki tür listeleri |
| Ekran | `index.html` `#screen-*`, `SCREEN_IDS`, UI fonksiyonu, `handlers`, durum adı, `update` içindeki arka plan listesi |
| Kayıt alanı | `js/birlestir.js` `defaults`, `sanitize`, `merge`; raporda görünecekse `summarize`, `showReport`, `downloadCSV` |
| Aşama kuralı | `setupPhase`, `handleBubble`, `pushHUD`, `PHASE_NAMES` |
| Oyuncu olayı | `Player` bayrağı; `updatePlaying` içinde oku ve sıfırla |
| Manzara sahnesi | `js/arkaplan.js` `SCENES`'e sahne; `js/grades.js` `BGS` listesine ad; `docs/ARKAPLAN-VE-ATES.md` |
| Efekt, hava, canlandırma | `js/efekt.js` (`HAVA`, `dogru`, `yanlis`), `js/entities.js` `ANIM`; `docs/EFEKTLER.md` |
| Kıyafet, evcil hayvan | `KATALOG`, `ESYA` ve çizim; adımlar `docs/KIYAFET-VE-HAYVAN.md`, "Yeni eşya ekleme" |
| Ateş kuralı / ateşçi türü | `js/ates.js` (`canShoot`, `updateFire`); oran ve bekleme `buildLevels2` içindeki `fire`; sabitler `CONFIG.FIRE_*` |
| Bölüm alanı | `buildLevels2` (zorluk eğrisi); CONTRACT, HARITA-VE-FIZIK |
