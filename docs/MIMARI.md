# Mimari

İlgili: imzalar `CONTRACT.md`, akış `docs/OYUN-AKISI.md`, harita `docs/HARITA-VE-FIZIK.md`, veri `docs/ICERIK-VE-KAYIT.md`.

## Kısıtlar

- `file://` ile çalışır: ES module, `import` yok; `fetch` yalnız `js/bulut.js` (sitede); derleme ve bağımlılık yok.
- Her dosya klasik `<script>`'tir ve bir ya da birkaç global tanımlar; kod dosyaları ES5 IIFE'dir.
- Görseller canvas ile çizilir; efektler WebAudio, okuma `speechSynthesis` ile üretilir.

## Betik sırası (`index.html`)

| Sıra | Dosya | Tanımladığı / değiştirdiği |
|---|---|---|
| 1 | `js/config.js` | `CONFIG` |
| 2 | `data/words2.js` | `THEMES_2` |
| 3 | `data/sentences2.js` | `SENTENCES_2` |
| 4 | `data/students2.js` | `STUDENTS_2`, `STUDENT_GENDERS_2`, `ENEMY_NAMES_2` |
| 4a | `data/words3.js`, `data/sentences3.js`, `data/students3.js` | `THEMES_3`, `SENTENCES_3`, `STUDENTS_3`, `STUDENT_GENDERS_3`, `ENEMY_NAMES_3` |
| 5 | `data/yenilikler.js` | `YENILIKLER` |
| 6 | `js/levels.js` | `LEVELS` (16 kaynak harita) |
| 7 | `js/stages.js` | LEVELS'i değiştirir (`LEVELS.__staged`) |
| 8 | `js/sky.js` | LEVELS'i değiştirir (`LEVELS.__sky`) |
| 9 | `js/grades.js` | `Grades`; kaynak haritalardan her sınıfa 17 bölüm kurar, `THEMES`, `SENTENCES`, `LEVELS` yazar |
| 10 | `js/birlestir.js` | `Birlestir` |
| 11 | `js/storage.js` | `SaveData` |
| 12 | `js/bulut.js` | `Bulut` |
| 13 | `js/audio.js` | `Sound` (yüklenirken `SaveData.load` çağırır) |
| 14 | `js/music.js` | `Music` (`Sound.output` kullanır) |
| 15 | `js/ekran.js` | `Ekran` |
| 16 | `js/engine.js` | `Engine`, `Input` |
| 17 | `js/entities.js` | `Entities`, `World` |
| 18 | `js/school.js` | `Entities.School`, `Entities.drawTurkishFlag` ekler |
| 19 | `js/teacher.js` | `Entities.Teacher`, `placeTeachers`, `drawTeacherPortrait` ekler |
| 20 | `js/arkaplan.js` | `Arkaplan`; `World.prototype.drawBackground` sarmalar |
| 21 | `js/ates.js` | `Ates`; `World` (`populateMonsters`, `update`, `respawnPlayer`, `drawParticles`) ve `Enemy` / `Monster` `draw` sarmalar |
| 22 | `js/vine.js` | `World` ve `Player` sarmalar, bütün haritaları uzatır |
| 23 | `js/efekt.js` | `Efekt`; `World` (`drawBackground`, `draw`, `update`) sarmalar |
| 24 | `js/kiyafet.js` | `Kiyafet` |
| 25 | `js/hayvan.js` | `Hayvan`; `World` (`update`, `updateEntering`, `respawnPlayer`, `drawPlayer`) sarmalar |
| 26 | `js/telaffuz.js` | `Telaffuz` (bu oyunda kapalı) |
| 27 | `js/fight.js` | `Fight` |
| 27b | `js/hareket.js` | `Hareket`; `sokak.js`'ten önce |
| 28 | `js/sokak.js` | `Sokak` |
| 29 | `js/ui.js` | `UI` |
| 30 | `js/game.js` | `Game`; `DOMContentLoaded`'da `Game.boot` |

Sıra neden önemli: `js/stages.js` ve `js/sky.js` yükleme anında çalışır ve `js/sky.js`, `js/stages.js`'in yazdığı `regions` ile
`gateCols` alanlarını kullanır. Okul ve bayrak, `World.fromLevel` ile `Flag` çiziminde çalışma anında aranır;
yoksa oyun onlarsız sürer (okul yoksa bayrağa değmek bölümü bitirir).
`js/arkaplan.js` ve `js/ates.js` yüklenirken `World` / `Entities`'i sarmalar: `js/entities.js`'ten sonra, `js/vine.js`'ten
önce gelmelidir (`docs/ARKAPLAN-VE-ATES.md`).
`js/efekt.js` üçünden de sonra gelir; `REQUIRED` içinde değildir, yoksa oyun efektsiz sürer.
`js/kiyafet.js` ve `js/hayvan.js` ondan sonra gelir; onlar da `REQUIRED` içinde değildir, yoksa oyun kıyafetsiz ve hayvansız sürer.

## Veri akışı

```
levels.js -> stages.js -> sky.js -> grades.js (buildLevels2) -> vine.js -> LEVELS -> World.fromLevel -> world
THEMES + SENTENCES -> Game (setupPhase) -> balon metinleri
Input -> World.update -> Player bayrakları -> Game (updatePlaying) -> can / puan / aşama
Game -> UI.updateHUD ve ekranlar;  Game -> SaveData -> localStorage
UI butonları -> handlers (game.js) -> durum değişimi
```

`Grades.set(2)` `js/grades.js` yüklenirken çalışır ve `THEMES`, `SENTENCES`, `LEVELS` globallerini yazar (girişte ve çıkışta da çağrılır).
Bu globalleri `js/grades.js`'ten önce okuma; sonrasında da her kullanımda `window`dan oku.
Oyunda iki sınıf vardır (`Grades.list` `[2, 3]`): aynı oyun, aynı haritalar; kelime, öğrenci listesi, yerel kayıt anahtarı ve sunucu kodu sınıfa göredir.
Sınıf alan fonksiyonlar (`setUser(ad, sinif)`, `idFor(ad, sinif)` gibi) girişteki sınıfla çağrılır; çıkışta `Grades.set(2)` döner.

## Döngü

- `Engine.start(update, render)` bir kez çağrılır ve hep çalışır; hangi işin yapılacağına `Game` durumu karar verir.
- Sabit adım 1/60 sn, karede en çok 5 adım; kare süresi 0,25 sn ile sınırlı. Her adımdan sonra `Input.endFrame`.
- Mantıksal alan `CONFIG.WIDTH` x `CONFIG.HEIGHT`; piksel oranı en çok 3; pencereye 16:9 sığdırılır (`applySize`).

## Yatay ekran (`js/ekran.js`)

- Telefonda menü butonuna basınca tam ekran ve yatay kilit denenir (`lock`); olmazsa sessizce geçilir.
- Dokunmatik cihaz hâlâ dikse `html.rotated` ile `.app` 90 derece döner. Öğrenci ve öğretmen girişi döndürülmez (klavye).
- `Ekran.width` / `height` oyunun gördüğü boyuttur. Fare/parmak noktası gerekiyorsa `Engine.toLogical` kullan.

## Açılış (`Game.boot`)

1. `checkContract`: `REQUIRED` tablosu. Cümleler, öğrenci listesi ve canavar adları denetlenmez.
2. `UI.init(handlers)`, `Engine.init(canvas)`.
3. Ses tercihi (`SaveData`) ve dokunmatik tercihi (`readTouchPref`).
4. `showMenu`; sorun varsa `UI.showError`.
5. `buildMenuWorld`: menü arka planı, ilk bölümün balonsuz dünyası.
6. Sekme gizlenince duraklatma dinleyicisi; `Engine.start`.

## Dayanıklılık

- `api()`, `S()` (game) ve `snd()` (ui) eksik ya da hatalı çağrıyı konsola yazar, oyunu durdurmaz.
- `update` ve `render` hataları toplam en çok 5 kez yazılır. Ekran donmuş görünüyorsa konsola bak.
- `checkWorld` başarısızsa bölüm açılmaz, menüye dönülür.
- `localStorage` yoksa kayıt bellekte tutulur.

## Dışa açık `Game`

`boot`, `startLevel`, `pause`, `resume` ve salt okunur `state`, `run` (testler kullanır).

## Kullanılmayan kod (güvenme)

- `handlers` içindeki `onPlay` ve `onReset`: bağlı buton yok. `UI.showSettingsMessage` yalnız `onReset`'ten çağrılır.
- `player.stomped`: `Game` okumaz.
- `CONFIG.MAX_JUMP_UP_TILES`, `CONFIG.MAX_GAP_TILES`, `CONFIG.ROWS`: tasarım notudur, kod okumaz.
- Bölümlerdeki `distractors`: okunmaz (`docs/OYUN-AKISI.md`, aşama 1). `js/levels.js`'teki tema, süre ve sayılar da oyunda kullanılmaz.
- Telaffuz ve konuşma (`js/telaffuz.js`, `startSpeech`, `speechOn`, `talkOn`, `#screen-speech`, `#screen-talk`): kapalı (`docs/OYUN-AKISI.md`, "Kapalı aşamalar").
- `byNumber` ve `openLogin` (numarayla / serbest giriş): yalnız öğrenci listesi rakamsa ya da boşsa çalışır.
- Piksel avatar (`drawPixelAvatar`) ve avatar listesi: bu oyunda avatar verisi yok, avatar addan üretilir (`Entities.makeAvatar`).
- Zararsız canavar (`friendly`) dalları: `monsterFriendly` bütün bölümlerde `false`.
- `js/game.js` başındaki durum listesi yorumunda login ve report eksiktir.
