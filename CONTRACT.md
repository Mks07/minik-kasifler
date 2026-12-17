# Geliştirici sözleşmesi: globaller, imzalar, veri şekilleri

Yalnız API burada. Davranış ve gerekçe: `docs/`. Genel kurallar: `CLAUDE.md`. Yükleme sırası: `docs/MIMARI.md`.

## Globaller

| Global | Dosya |
|---|---|
| `CONFIG` | `js/config.js` |
| `THEMES_2` | `data/words2.js` |
| `SENTENCES_2` | `data/sentences2.js` |
| `STUDENTS_2`, `STUDENT_GENDERS_2`, `ENEMY_NAMES_2` | `data/students2.js` |
| `THEMES_3`, `SENTENCES_3` | `data/words3.js`, `data/sentences3.js` |
| `STUDENTS_3`, `STUDENT_GENDERS_3`, `ENEMY_NAMES_3` | `data/students3.js` (boşsa giriş serbest) |
| `YENILIKLER` | `data/yenilikler.js` |
| `LEVELS` | `js/levels.js` (16 kaynak harita; `js/stages.js` ve `js/sky.js` değiştirir, `js/grades.js` 17 bölümle yeniden yazar) |
| `THEMES`, `SENTENCES` | `js/grades.js` (`Grades.set`; `THEMES_2` / `THEMES_3` ve `SENTENCES_2` / `SENTENCES_3`) |
| `Stages` | `js/stages.js` (`findCheckpoints(level) -> [{ region, col, row }]`; `row` oyuncunun durduğu satır) |
| `Grades` | `js/grades.js` |
| `Birlestir` | `js/birlestir.js` (sunucuda `require`) |
| `SaveData` | `js/storage.js` |
| `Bulut` | `js/bulut.js` |
| `Telaffuz` | `js/telaffuz.js` (bu oyunda kapalı) |
| `Fight` | `js/fight.js` |
| `Sokak` | `js/sokak.js` |
| `Hareket` | `js/hareket.js` |
| `Sound` | `js/audio.js` |
| `Music` | `js/music.js` |
| `Ekran` | `js/ekran.js` |
| `Engine`, `Input` | `js/engine.js` |
| `Entities`, `World` | `js/entities.js` (`js/school.js`, `js/teacher.js` ekler) |
| `Arkaplan` | `js/arkaplan.js` (`World.prototype.drawBackground` sarmalar) |
| `Ates` | `js/ates.js` (`World` ve `Enemy` / `Monster` işlevlerini sarmalar) |
| `Efekt` | `js/efekt.js` (`World.prototype.drawBackground`, `draw`, `update` sarmalar) |
| `Kiyafet` | `js/kiyafet.js` |
| `Hayvan` | `js/hayvan.js` (`World.prototype.update`, `updateEntering`, `respawnPlayer`, `drawPlayer` sarmalar) |
| `UI` | `js/ui.js` |
| `Game` | `js/game.js` |

`Storage` ve `Audio` adları yasak. Tablo dışında global ekleme; eklersen buraya yaz.

## Veri

```js
THEMES_2    = [{ id, title, titleEn, color, words: [{ b: 1|2, en, tr, emoji?, resimYok? }], tips: [{ en, ceviri, tr }] }]
              // b: kelimenin öncelikle sorulduğu bölüm; resimYok: resim sorusunda sorulmaz; ceviri: en'in Türkçesi, tr: açıklama
SENTENCES_2 = { temaId: { fill: [{ s: "... ___ ...", a, tr }] } }
STUDENTS_2 = [ad]   STUDENT_GENDERS_2 = { ad: "kiz"|"erkek" }   ENEMY_NAMES_2 = [ad]
YENILIKLER = [{ id, tarih: "YYYY-AA-GG", metin }]   // id büyük = yeni
```

Kurallar ve tema id'leri: `docs/ICERIK-VE-KAYIT.md`.

## LEVELS

```js
// js/levels.js (kaynak harita): id, themeId, name, wordCount, distractors, mixed, timeLimit oyunda kullanılmaz (grades.js yeniden yazar)
map                             // 15 eşit uzunlukta metin; sky.js sonrası 27 satır
// js/stages.js ekler
regions: [{ start, end }], gateCols: [sutun], monsterFriendly   // sayı alanlarını da yazar, grades.js ezer
// js/sky.js ekler
skyRows
// js/grades.js yazar (buildLevels2). LEVELS haritadaki sıradadır: 1, 2, Z1, 3, 4, Z2, ..., 9, 10, Z5, 11, 12
id                              // normal bölüm 1-12; tema k'nin (1-5) zor bölümü 12 + k
label                           // "1".."12", "Z1".."Z5" (harita, rapor, CSV)
order                           // haritadaki sıra 1..17 (aşağıda p = order - 1)
themeId, name                   // tema; "tema adı 1" | "tema adı 2" | "tema adı ⭐ Zor"
bolum: 1|2                      // temanın kaçıncı bölümü (kelimedeki b ile eşleşir); zor bölümde alan yok
hard, after, unlockTo           // zor bölümde hard: true, after: 2k (kapı bölümü), unlockTo: 2k + 1
                                // tema 1-5'in 2. normal bölümünde unlockTo: null; öbür bölümlerde alan yok
turler: ["tr2en"|"resim"|"dinle"|"en2tr"]   // Kelime Eşleştirme soru türleri
wordCount, fillCount            // 1. ve 2. aşamanın soru sayısı
harfCount, harfMax, harfOrnek   // Harfleri Topla: kelime sayısı, en uzun kelime (harf), yazılış HUD'da örnek dursun mu
buildCount, buildDistractors    // buildCount hep 0; buildDistractors + 1 = Harfleri Topla'daki yanlış harf
mixed                           // order >= 13; turler'e en2tr ekler
teacherSpots: [{ col, row }]    // row: bulut satırı
timeLimit                       // CONFIG.LEVEL_TIME_2; n >= LEVEL_TIME_2_FROM: + LEVEL_TIME_2_EXTRA + (n - LEVEL_TIME_2_FROM) * LEVEL_TIME_2_STEP
lives                           // n >= CONFIG.LIVES_MID_FROM: LIVES_MID; n >= LIVES_LATE_FROM: LIVES_LATE (yoksa alan yok, CONFIG.LIVES)
                                // n: normal bölümde id, zor bölümde unlockTo (sonraki normal bölüm)
bg: "orman"|"sehir"|"bulut"|"deniz"|"col"|"kar"|"gunbatimi"|"gece"   // Arkaplan sahnesi, BGS[p % 8]
music: "lvl0".."lvl16"          // Music parçası, "lvl" + p
fire: { share, cooldown }       // ateşçi canavar oranı (0-1), iki ateş arası sn
monsterSpeed
```

Değerler: `docs/HARITA-VE-FIZIK.md`, "Bölümler ve zorluk". Karo karakterleri: aynı belge.

## Grades

```
list = [2, 3]  current
get(sinif?) -> { grade, label, teacher, openLogin, byNumber, themes, sentences, levels, students, genders, enemies }   // bilinmeyen sınıf: 2
set(sinif)  // THEMES, SENTENCES, LEVELS globallerini yazar; dosya yüklenirken çağrılır
isOpen(level, kayit) -> bool   // normal: id <= unlocked; zor: unlocked > after || stars[after] >= 1
```

## SaveData

```
setUser(ad|null, sinif)  getUser()  load()  save(kayit)  deviceId() -> "a-z0-9" (6-16, bu tarayıcı)
setLevelResult(levelId, stars, score, unlockTo?)   // stars >= 1 iken unlocked: unlockTo undefined -> max(unlocked, id + 1); null -> değişmez; sayı -> max(unlocked, unlockTo)
recordAttempt(levelId, kazandi, yanlis, dusme = 0)   setTalk(levelId, 2|1)   // konuşma sonucu, en iyisi kalır
wrongWord(levelId, en)  rightWord(en)  reviewWords(levelId) -> [{ en, n, lv, t }]   // tekrar bekleyen, levelId bölümününkiler hariç
markLogin()  setSound(bool)  reset()       loadUser(ad, sinif)  resetUser(ad, sinif)
addPlayTime(saniye, "YYYY-AA-GG")  playedToday("YYYY-AA-GG", ad?, sinif?) -> saniye   // ad yoksa giriş yapan
removeUser(ad, sinif)  listUsers(sinif) -> [ad]  mergeUser(ad, sinif, kayit)
setDolap({ yuva: id }) -> kayit   // bütün seçimi yazar, {} hepsini çıkarır; nesne değilse kayıt değişmez
setDevam(levelId, { p, e, r, s, z } | null) -> kayit   // yarım kalan bölüm; verilmeyen alan kalır, null siler   getDevam(levelId) -> { p, e, r, s, z, t } | null
kayit = { unlocked, stars, best, sound, say, konus, canavar, sokak, tries, falls, plays, wins, mistakes, lastPlayed, lastLogin,
          epoch, dev: { cihaz: { plays, wins, mistakes, tries, falls } }, gun: { tarih, dev: { cihaz: saniye } },
          yanlis: { en: { n: toplam yanlış, k: 1 tekrar bekliyor | 0, lv: bölüm id, t: ISO } },   // en çok 30 kelime
          devam: { bölüm id: { p: biten aşama 1-3 | 0 silindi, e: yanlış, r: rapora yazılmış yanlış, s: puan, z: kalan sn, t: ISO } },
          dolap: { s: { yuva: eşya id }, t: ISO | null } }   // takılanlar; t: son seçim, null: hiç seçilmedi
// plays, wins, mistakes, tries, falls (bölüm -> çukura düşme): dev toplamı
// canavar (Kelime Canavarı): { seviye 1-10: yıldız 1-3 }
// sokak (Sokak Kahramanı): { k: bitirilen kısım 0-4, y: yıldız 0-3 }
// say, konus (telaffuz, konuşma): bu oyunda hep boş
```

`localStorage` erişimleri korumalıdır; yoksa bellekte çalışır. Anahtarlar: `docs/ICERIK-VE-KAYIT.md`.

## Birlestir, Bulut, /api/kayit

```
Birlestir.defaults()  sanitize(kayit, cihaz)  merge(a, b, cihaz)  normName(ad)  idFor(ad, sinif?) -> "2-..." | "3-..." (3. sınıf; Öğretmen hep "2-")
Birlestir.playedOn(kayit, "YYYY-AA-GG") -> saniye
Birlestir.HOCA_NAME                  // 2. sınıfın yardımcı öğretmeni (Adem Hoca)
Birlestir.hocaAdi(sinif) -> ad        // 2: "Adem Hoca", 3: "Tuba Hoca"
Birlestir.OGRETMEN_NAME  isOgretmen(ad) -> bool   // şifreli oyun girişinin adı ("Öğretmen")
Birlestir.nextDolapT(eskiT|null, simdiMs) -> ISO   // yeni dolap seçiminin tarihi; eskiT'den en az 1 ms büyük
Bulut.enabled  sync(ad, sinif) -> Promise("ok"|"yok"|"bekliyor"|"cihaz")  flush()  pending()
Bulut.login(ad, sinif) -> Promise({ status, error })   // 200 | 403 error "cihaz-sinir" | "ad-sinir" | 0 (kapalı ya da ulaşılamadı)
Bulut.clearDevices(ad, sinif, sifre) -> Promise({ status })   deviceLabel() -> "Android telefon · Chrome"
Bulut.report(sifre) -> Promise({ status, records })   reset(ad, sinif, sifre) -> Promise({ status })
Bulut.report(sifre) döndürdüğünde ayrıca oneriler: [{ id, lv, t, d }], cihazlar: { id: [{ c, e, ilk, son }] },
  cihazAdlari: { cihazKodu: [id] }, sinir: 2, adSiniri: 2
Bulut.ogretmen(sifre) -> Promise({ status })   feedback(ad, sinif, bolumId, metin) -> Promise("ok"|"bekliyor"|"yok")   pendingFeedback() -> sayı
Bulut.resetAll(sifre, [{ name, grade }]) -> Promise({ status })
POST /api/kayit { op: "sync", id, data, cihaz?, etiket? } | { op: "report", pw } | { op: "reset", id, pw } | { op: "resetAll", pw }
  | { op: "ogretmen", pw } | { op: "oneri", id, lv, t } | { op: "giris", id, cihaz, etiket } | { op: "cihazSil", id, pw }
  200 tamam, 400 boş öneri ya da bozuk cihaz kodu, 401 şifre, 403 cihaz-sinir / ad-sinir, 404 öğrenci yok, 429 çok deneme, 503 veritabanı ya da `TEACHER_PASSWORD` / `OGRETMEN_PASSWORD` yok
```

## Fight (Kelime Canavarı)

```
start({ level (0-9), goal, sentences: [{ tokens: harfler, punct: "", en, tr, emoji }], words: alfabe, ornek, lives, name, color }) -> durum
  // ornek: kelimenin yazılışı kutuda durur; lives Infinity olabilir; koddaki "sentence" kelime, "token" harftir
update(dt, { left, right, jump, jumpPressed, punchPressed }) -> null | "win" | "lose"   // sonuç sahnesi bitince
draw(ctx)  takeEvents() -> [{ type, data }]   state   GROUND  MONSTER_HP
LEVELS = [{ bg, ad, en, zemin: [üst, toprak] }]   // 10 seviye; bg: Arkaplan.sahneler ya da Arkaplan.dovus
_calm()  _throw()  // test
olay türleri: throw punch hit smash thud hurt jump land collect(harf) early(harf: ilk sıra hatası) wrong(harf: sonraki sıra hatası) sentence(kelime) win lose
Input.punch  Input.punchPressed   (F, X, J, btn-punch)   Input.kick  Input.kickPressed   (K, C, btn-kick; yalnız Sokak)
UI.showFightSelect([{ title, titleEn, color, goal, stars, locked }])  UI.showFightIntro({ level, goal, lives, color })  UI.setFightMode(bool, tekme)  UI.showMap(..., { fight })
handlers: onFightOpen, onFightBack, onFightStart(i), onFightIntroClose
SaveData.setFight(seviye 1-10, yıldız)   kayit.canavar = { seviye: 1-3 }   // en iyisi kalır
```

## Sokak (Sokak Kahramanı)

```
start({ lives, name, kisim, kayip, para, learned })   // son dördü isteğe bağlı: ulaşılan kısımdan (0-3) devam
update(dt, { ..., punchPressed, kickPressed }), draw, takeEvents, state: Fight ile aynı
olay türleri: say(cümle) kisim(biten 1-4) gate right hit kick down coin heart throw windup early wrong hurt punch jump land win lose
GROUND  HITS  ESYA  RENK  KISIM  YIYECEK  GORUNUS  PATRON_CAN  FIYAT   _calm() _tarif(tur) _tarifTr(tur) _adi(eşya, renkli) _cevap(rakip, tur)   // test
SaveData.setSokak(biten kısım 1-4, yıldız 0-3)   // en iyisi kalır
Hareket.VURUS[ad] = { sure, vurus, hasar, itme, kaldir?, ileri?, sicra?, cak?, dal?, tekme?, hava?, k }
Hareket.sec(tuş 'yumruk'|'tekme', n, havada, koşuyor) -> ad   Hareket.vurusPozu(ad, u 0-1)   Hareket.durusPozu(durum, anim)
Hareket.yumusat(o, poz, t)   Hareket.cizim(poz, hava) -> { ayak, el, don, kay, sx, hava }   Hareket.diz(ayak)   Hareket.dirsek(el)
UI.showMap(..., { sokak })   UI.showFightIntro({ sokak: true, lives, color })   handler: onSokakOpen
```

## Telaffuz (kapalı: `CONFIG.SPEECH_STAGE` false)

```
enabled  supported  eligible(kelime)  match(hedef, [metin]) -> bool  abort()
listen() -> Promise({ status: "ok"|"unsupported"|"denied"|"network"|"nospeech"|"error"|"aborted", heard? })
matchSentence(soru, xDegeri, [metin]) -> bool
normalize(metin) -> metin                       // "It's 7 o'clock!" -> "it is seven oclock"
fill(metin, x) -> metin                         // {x} yerine x; hemen önceki "a", sesliyle başlayan x'ten önce "an"
SaveData.setSpeech(levelId, 2|1)   SaveData.setTalk(levelId, 2|1)
```

## Sound

```
enabled  setEnabled(bool)  unlock()  canSpeak() -> bool   // ses açık ve speechSynthesis var
speak(metin, dil = "en-US", hiz = 0.9, onDone?)
// onDone okuma bitince, kesilince ya da okunamazsa (ses kapalı, speechSynthesis yok: hemen) bir kez çağrılır;
// bitiş olayı gelmezse tahmini süre + 1,5 sn sonra
speakSeq([{ text, lang, rate }], onDone?)   // art arda okur; önceki okumayı keser
output(create) -> { ctx, master } | null
jump() land() brick() stomp() crumble() correct() wrong() hurt() fall() gate() school()
grow() shrink() collect() flag() win() star(i) lose() tick() click() shoot()
starDelay(i) -> sn   // i. yıldız sesinin gecikmesi
```

## Music

```
enabled  setEnabled(bool)  play(ad | null, hiz = 1, yogunluk = 0)  stop()  duck(ms)  trackFor(temaSirasi)  tracks
renderTo(ctx, hedef, ad, yogunluk = 0, until?) -> döngü süresi (sn, 1 kat hızda)   // ortam sesi yazmaz; until sn'den sonra başlayan olay yazılmaz
has(ad) -> bool   // bu adda parça var mı
info(ad) -> { stil, bpm, dizi, kok, sure, amb } | null   // stil ve amb (ortam sahnesi) yalnız lvl* parçalarında, öbürlerinde null
durum() -> { ad, yogunluk, adim, hiz, baslatma, ortam, ortamDugum, ortamEnCok, ortamDuzey }   // test için; baslatma yalnız yeni parça başlayınca artar
ortamTo(ctx, hedef, sahne, sure) -> { dugum, olay } | null   // test: sahnenin ortam sesini çevrimdışı yazar; tanınmayan sahne null
sahneler -> [sahne adı]                                      // grades.js BGS ile aynı sıra
```

`yogunluk` 0-3 yalnız `lvl*` parçalarında etkilidir (ölçü başında, kesmeden geçilir); `menu` ve `theme*` yok sayar.
`hiz` her adımda hedefe yaklaşır (yumuşak).

## Arkaplan, Ates

```
Arkaplan.sahneler -> [sahne adı]   Arkaplan.temizle()   // önbelleği boşaltır
Arkaplan.dovus -> ["volkan", "uzay"]   Arkaplan.ciz(ctx, sahne, { time, cam, ust }) -> bool   // dünyasız çizim (Kelime Canavarı)
Ates.Shot(cx, cy, yon)  Ates.makeShooter(canavar, bekleme)  Ates.canShoot(canavar) -> bool
Ates.inRange(world, canavar) -> bool  Ates.fireFrom(world, canavar) -> Shot  Ates.update(world, dt)
Shot: x y w h dir vx life t alive fade trail  update(dt, world)  draw(ctx)  die()
```

## Efekt

```
aktif(world) -> bool              // ayar açık ve bölümde level.bg var
acik() -> bool  ayar(bool)        // cihaz ayarı, localStorage "minikKasifler.efekt"
dogru(world, x, y, seri)          // seri: art arda doğru sayısı; 0 = yalnız küçük konfeti
yanlis(world, x, y)
kutla(yildiz)  tick(dt, world)  bitir(world?)   // bölüm sonu havai fişeği, #end-fx tuvalinde
_tohum(n)  _say(world?) -> { hava, onPlan, konfeti, yazi, fisek, titreme }  _sarsinti(world?) -> { x, y }   // test için
```

## Kiyafet, Hayvan

Davranış: `docs/KIYAFET-VE-HAYVAN.md`.

```
Kiyafet.KATALOG = [{ id, yuva, en, tr, yildiz }]   // yuva: bas | yuz | boyun | sirt | ayak | hayvan; yildiz: gereken toplam yıldız
secim = { yuva: id }              // takılı olmayan yuva yazılmaz; yalnız bellekte
bul(id) -> eşya | null            tak(id) -> bool            cikar(yuva)
sec(secim)                        // bütün seçimi değiştirir, geçersizi atar; sec({}) boşaltır
secili() -> secim                 // kopya
giydir(player, secim)             // player.kiyafet yazar (hayvan hariç)
ciz(ctx, player, parca, govde, x, y, arka?)   // entities.js giy() çağırır; parca: sirtArka | ayak | sirtOn | boyun | yuz | bas; govde: insan | kus
etiketPay(player) -> px           // ad etiketinin yukarı kayması
YUVALAR = [yuva]
acik(id, yildiz) -> bool          // bu toplam yıldızla açık mı
suz(secim, yildiz) -> secim       // kopya; kilitli ve geçersiz eşyalar atılır
yeniler(once, sonra) -> [eşya]    // once < yildiz <= sonra, katalog sırasıyla

Hayvan.TURLER                     // cat dog rabbit parrot
kur(world, tur|null)              // world.hayvan yazar; null, tanınmayan tür ya da level.bg yoksa null
dogru(world)  yanlis(world)       // sevinme, üzülme
goster(world, balon|null)         // yardım; her adımda çağrılabilir, null bitirir ya da askıya alır
_durum(world) -> null | { tur, mod, poz, x, y, yon, alfa, yardim, balon, ekranDisi, aci, yerde, duvarda, iz, isin, dogru, yanlis }   // test için
   // mod: takip | git | yardim | bekle | don | kapi;  poz: dur | kos | zipla | tirman | goster | sevin | uzul
_figur(ctx, tur, { poz, pozT, t, yol, vy, yon })   // tek hayvan çizer; (0, 0) ayak ortası
```

`CONFIG` ek anahtarları (değerler `docs/HARITA-VE-FIZIK.md`): `LEVEL_TIME_2`, `LEVEL_TIME_2_FROM`, `LEVEL_TIME_2_EXTRA`, `LEVEL_TIME_2_STEP`, `LIVES_MID`, `LIVES_MID_FROM`, `LIVES_LATE`, `LIVES_LATE_FROM`, `FIRE_SPEED`, `FIRE_WARN`, `FIRE_LIFE`, `FIRE_MAX`.

## Ekran

```
width  height  rotated  apply()  setUpright(bool)  onChange(fn)  toApp(x, y) -> {x, y}  force(bool|null)   // force: test
```

## Engine, Input

```
Engine.init(canvas)  start(update, render)  stop()  resize()  toLogical(x, y) -> {x, y}|null  overlaps(a, b)
Engine.canvas  ctx  dpr  scale  step  running
Input.left  right  jump                              // basılı mı
Input.jumpPressed  pausePressed       // bu adımda basıldı mı
Input.preventKeys  endFrame()  reset()
```

`update(dt)` sabit 1/60 sn; `render(ctx)` 960x540 mantıksal koordinatta. Kutular `{ x, y, w, h }`, sol-üst.
DOM butonları: `btn-left`, `btn-right`, `btn-jump` (`btn-pause` UI'dadır).

## Entities

`Player(x, y)`, `Enemy(x, y, fast)`, `Monster(kind, x, y, opts)`, `WordBubble(cx, cy)`, `MovingPlatform(x, y, vertical)`,
`CrumbleBlock(x, y)`, `Flag(x, y)`, `School(x, baseY)`, `drawTurkishFlag(ctx, x, y, G, t)`,
`Teacher(cx, baseY)`, `placeTeachers(world)`, `drawTeacherPortrait(canvas)`, `teacherName` (2. sınıf), `hocaAdi()` (o anki sınıfın öğretmeni).  `schoolName()`.

- Varlıklar: `x, y, w, h`, `update(dt, world)`, `draw(ctx)` (kamera uygulanmış).
- `Player` olayları (Game okur, sıfırlar): `hurt`, `fellOut`, `jumped`, `brickBroken`, `stomped`, `crumbled`, `landed`, `grew`, `starsGot`; `setBig(bool, world)`.
- `World`: `breakBrick` kırılan karonun karakterini (`=` / `M`) ya da `false` döndürür; `flagPoints()`, `addPopup(x, y, metin, renk)`, `startEntering(bayraktaDur)`, `stars`, `popups`, `bonusSigns`.
- `Entities.makeAvatar(ad, tur)` avatar renklerini ve `hairStyle` döndürür.
- `world.vine` (yoksa `null`): `state`, `spec` (`lv.vine`), `events` (Game okur: `sprout`, `arrive`, `fall`). `Player.climbing`.
  Diğer: `name`, `avatar`, `kiyafet` (`{ yuva: id }`, hayvansız; yoksa `null` ya da tanımsız), `invuln`, `onGround`, `jumpFromX`, `takeHit(kaynak)`.
- `Enemy` / `Monster`: `alive`, `squashed`, `squash()`, `name`, `palette`, `friendly`, `speed`;
  ateşçide (`js/ates.js`) `shooter`, `fireCd` (sonraki ateşe sn), `fireWarn` (> 0: uyarı sürüyor).
- `WordBubble`: `text`, `word`, `state` (`idle`, `correct`, `gone`), `cooldown`, `highlight`,
  `setText(metin, kelime)`, `flashWrong()`, `markCorrect()`.
- `Teacher`: `platform { x, w }`, `touched`, `still` (kendisi günceller); `armed` (Game false yapar). `world.teachers` içindedir.
- `Flag`: `open`, `baseY`. `School`: `open`, `door` (kutu), `doorK`, `doorTarget`, `baseY`.

## World

```
World.fromLevel(level) -> world
cols rows pixelWidth pixelHeight baseRow tiles spawn camera {x,y} time level
player enemies bubbles platforms crumbles crumbleAt oneWay spikes flag school gates particles
shots       // js/ates.js: uçan ateşler (Ates.Shot); yoksa tanımsız
hayvan      // js/hayvan.js: evcil hayvanın iç durumu (dışarıdan Hayvan._durum ile oku); yoksa null ya da tanımsız
entering    // null | { phase, t, k }; phase: flag walk dance in close
_animDurum() -> { olcekX, olcekY, toz, durgun, kirpma, salla, dans, dansY }   // test için (docs/EFEKTLER.md)
selectable  // vurgulu balon | null

update(dt)  draw(ctx, renk)  respawnPlayer(konum?)   // konum { x, y } yoksa spawn
safe  safeT  groundFor           // güvenli yer kayıtları [{ t, cx, footY }] (recordSafe)
recordSafe(dt)                    // update çağırır
safePos(kayit) -> { x, y }|null   // kayıt şimdi güvenli mi (oyuncunun bugünkü boyuyla)
safeSpot(geri) -> { x, y, t }|null  // geri sn önceki güvenli yer; yoksa null
checkpoints     // [{ region, col, row, x, footY, on, k }] (fromLevel, Stages.findCheckpoints); k açılış animasyonu 0-1
checkpointHit   // bu karede açılan kontrol noktası | null (Game ses çalar, null yapar)
updateCheckpoints(dt)             // update çağırır; geçilince on, spawn ileri
checkpointSpawn(k) -> { x, y }    drawCheckpoints(ctx)
tileAt(c, r)  isFullSolid(c, r)  isOneWayTile(c, r)  isSolid(c, r)
breakBrick(c, r) -> bool          openGate(i)
touchingBubble() -> balon|null    // alttan kafa vurulan
selectableBubble() -> balon|null  // yakındaki
startEntering() -> bool           updateEntering(dt) -> bitti mi
populateMonsters(sayi, { friendly, speed })
snapCamera()  updateCamera(dt)  cameraTarget()  cameraTargetY()  maxCameraY()
```

## UI

```
init(handlers)  showScreen(ad|null)  currentScreen  showError(metin)  blurActive()
showMenu()  showLogin("student"|"admin", { grade, label, open, byNumber, count })  showLoginError(tur, metin)
showDevam({ ad, dan: "2. aşamadan", yanlis, color })
showMap(kayit, ad, sinifAdi, not?, { fight, dolap: { acik, toplam } | null, devam?: { bölüm id: "2. aşama" } }?)   // dolap yoksa "Dolabım" düğmesi gizli
showDolap({ secim, yildiz, enCok, avatar, hepsi? })   // hepsi: bütün eşyalar açık (Öğretmen)
updateDolap({ secim, yildiz, hepsi? })   // yalnız kartların durumu; kaydırma yeri korunur
drawDolap(t)                      // önizleme; Game.render her karede çağırır, t: sn
showNews({ items: [metin], color })  showReport([{ grade, label, levels, rows: [{ name, label, data, listed }] }], not, [{ date, name, grade, level, text }])
showSpeech({ index, total, word, tr, emoji, mode, busy, msg, kind, offer, options, color, micWait })
showTalk({ index, total, q, tr, mode: "mic"|"listen", busy, micWait, msg, kind: ""|"ok"|"bad", offer, options: [metin], mood: "idle"|"talk"|"happy"|"sad", color })
showReportNote(metin)  setLoginBusy(bool, "admin"|"student")  showFeedback({ color })  showFeedbackError(metin)
showTeacher({ title, unit, hint, tip: { en, ceviri, tr }|null, color })
showSettings({ sound, music, touch })  updateSettings({ sound, music, touch })  showSettingsMessage(metin)
showHUD(acik, renk)
updateHUD({ lives, maxLives, score, time|null, progress, stage, target })
   target = { key, kind: "ask"|"hint"|"flag", label, word, sub, emoji, text, say, sayLang, resim } | null
   // say varsa (yalnız "ask") kutu 🔊 gösterir, dokununca Sound.speak(say, sayLang) okur
showPause()
showLevelEnd({ title?, stars, score, timeBonus, best, words, hasNext, color, fx?, yeni?: [{ en, tr }] })   // fx: kutlama; yeni: dolapta açılan eşyalar
showGameOver({ reason: "lives"|"time", color, devam?: "2. aşamadan" })   // devam: ana düğme devam eder, "Baştan" görünür
setTouchEnabled(bool)  setPlaying(bool)
```

`handlers`: `onFeedbackSend(metin)`, `onFeedbackSkip`, `onStudentLogin(ad, sifre)`, `onStudentLoginOpen(sinif)`, `onTeacherClose`, `onNewsClose`, `onSpeechHear`, `onSpeechSlow`, `onSpeechMic`, `onSpeechFallback`, `onSpeechPick(i)`, `onTalkHear`, `onTalkMic`, `onTalkFallback`, `onTalkPick(i)`, `onTalkSay(i)`, `onAdminLoginOpen`, `onLoginBack`, `onAdminLogin`, `onReportBack`, `onReportRefresh`, `onResetAll`,
`onResetStudent(ad, sinif)`, `onClearDevices`, `onPauseExit`, `onOpenSettings`, `onCloseSettings`, `onMapBack`, `onSelectLevel`, `onPause`, `onResume`, `onRestart`,
`onDolapOpen`, `onDolapClose`, `onDolapSec(id)` (kilitli eşyada da gelir), `onRetry`, `onBastan`, `onDevam`, `onDevamBastan`, `onNext`, `onToMap`, `onSoundToggle`, `onMusicToggle`, `onTouchToggle` (kullanılmayan: `onPlay`, `onReset`).

## Game

`boot()`, `startLevel(index, devam?)` (devam: `SaveData.getDevam` kaydı; yoksa baştan başlar ve yarım kaydı siler), `pause()`, `resume()`, `closeTeacher()`, `closeNews()`, `closeFeedback()`, salt okunur `state` ve `run`.
`run.streak` (art arda doğru; `streakLife`), `run.lifeGained` (bu denemede seriyle kazanılan can).
`run.yardim` (evcil hayvanın yardımı; ilk yanlışa kadar tanımsız): `key` (`soruKey`), `bitti`, `gokte`.
`Game._test` içinde ayrıca `winLevel`, `dogruBalon() -> balon | null`, `soruKey() -> metin`, `enterStudent(ad, sinif)`, `enterOgretmen(sinif)`, `logout()`,
`showMap()`, `syncNow()`, `openDolap()`, `closeDolap()`, `dolapSec(id)` (test).
Zorunlu API listesi `js/game.js` içinde `REQUIRED`; `boot` sırasında `checkContract` denetler.
