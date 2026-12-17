# Oyun akışı

Kural kodu `js/game.js`, gösterim `js/ui.js`. Fizik ve harita: `docs/HARITA-VE-FIZIK.md`.

## Durumlar

`boot`, `menu`, `login`, `report`, `map`, `settings`, `playing`, `paused`, `teacher`, `news`, `feedback`, `levelEnd`, `gameOver`,
`devamSor` (yarım kalan bölüm sorusu), `dolap` (Dolabım), `fightSelect`, `fightIntro`, `fight`, `fightEnd` (Kelime Canavarı ve Sokak Kahramanı).
Duraklatınca `pausedFrom` nereye dönüleceğini tutar. Okula giriş ayrı durum değildir: `playing` sürerken `world.entering` doludur.

```
menu -> login -> map (öğrenci, Öğretmen) | report (öğretmen raporu)      menu <-> settings
map <-> dolap      map -> fightSelect / fightIntro -> fight -> fightEnd
map -> devamSor -> startLevel     // yarım kalan bölüm
map -> startLevel -> playing <-> paused      playing <-> teacher (ipucu kartı)
startLevel -> news (görülmemiş yenilik varsa) -> playing
playing -> feedback (öneri, yalnız sitede) -> playing (okul açık)
playing -> levelEnd | gameOver -> tekrar / sonraki / map
```

- Girişsiz harita açılmaz (`showMap` menüye döner). Haritadaki ve duraklat ekranındaki Çıkış `logout` yapar
  (ana menü; yarıda kalan bölüm deneme sayılmaz).
- Ayarlar kapanınca her zaman menüye dönülür.
- Kilitli bölüm `onSelectLevel` içinde de reddedilir.

## Harita ve kilit

- Bölüm açık mı: `Grades.isOpen(level, kayit)`; `js/game.js` (`isOpen`) ve `js/ui.js` (`levelOpen`: harita kartı, rapor hücresi)
  bunu çağırır. Normal bölüm `id <= unlocked` ise açıktır.
- En az 1 yıldız sonraki bölümü açar: `winLevel` `SaveData.setLevelResult(id, yıldız, puan, level.unlockTo)` çağırır.
  `unlockTo` yoksa `id + 1`, `null` ise `unlocked` artmaz, sayıysa en az o bölüm açılır.
- **Zor bölümler (tema 1-5):** her temanın 2. bölümünden sonra haritada bir "⭐ Zor" bölüm gelir
  (sıra 1, 2, Z1, 3, 4, Z2, ..., 9, 10, Z5, 11, 12; 17 kart). Zorunludur: temanın 2. bölümü (`unlockTo: null`) sonraki
  temayı açmaz; yıldızla zor bölümü açar (`stars[after] >= 1`). Zor bölüm geçilince `unlockTo` (sonraki temanın 1. bölümü) açılır.
  Kayıtta zaten ilerde olan öğrencide (`unlocked > after`) zor bölüm açıktır.
  Alanlar (`id` 13-17, `label` "Z1".."Z5", `after`, `unlockTo`) ve zorluk: `docs/HARITA-VE-FIZIK.md`.
- Harita kartında zor bölümün numarası yerine ⭐ rozet ve altın çerçeve vardır (`.level-card.hard`).
- Bölüm kartlarının üstünde "👊 Kelime Canavarı" (`docs/KELIME-CANAVARI.md`), "🥋 Sokak Kahramanı" (`docs/SOKAK-KAHRAMANI.md`) ve
  "🎒 Dolabım 5/14" (`docs/KIYAFET-VE-HAYVAN.md`) düğmeleri vardır (`#map-fight-row`); her biri ayrı gizlenebilir.
- Bölüm sonundaki "Sonraki" haritadaki sıradaki bölümü açar (`levels[run.index + 1]`); kilitliyse düğme gizlenir (`hasNext`),
  `onNext` de kilidi yeniden denetler.
- Bölümün kendi id'si kayıtta (`stars`, `best`, `falls`), yanlış kelimede (`yanlis.lv`) ve öneride (`Bulut.feedback`)
  kullanılır; zor bölüm orada 13-17 olarak görünür.

## Kaldığı yerden devam

- Aşama bitince (`phaseDone`, üçüncüden sonra `openFlag`; `devamYaz`) bölümün yarım kaydı yazılır ve eşitlenir: kayıtta `devam`
  (`docs/ICERIK-VE-KAYIT.md`). Haritaya dönmek, çıkış, sekmeyi kapatmak, günlük sürenin dolması ve oyunun bitmesi kaydı silmez.
  Aşama içindeki ilerleme saklanmaz: öğrenci o aşamanın başından sürdürür.
- Kaydı siler: bölümü bitirmek (`winLevel`) ve bölümü baştan başlatmak (`startLevel` ikinci değişkensiz; duraklattaki "Yeniden başla" da).
- Haritada kartın İngilizce adının yerinde "▶ 2. aşama", "▶ 3. aşama" ya da (üç aşama bitmişse) "▶ Okul" yazar. Karta basınca ya da
  bölüm sonundan "Sonraki" ile gelince `openDevam` sorar: Devam et / Baştan başla / Harita (P ya da Esc de harita).
- Oyun bittiyse ve kayıt varsa ana düğme "▶ 2. aşamadan devam et", yanında "↻ Baştan" olur.
- Devam (`devamKur`): biten aşamaların kapıları geride, oyuncu son kapının sağında (kapı arkasından kapanır), can tam. Puan ve
  **yanlış sayısı taşınır** (yarıda bırakmak yıldızı kurtarmaz; `markWrong` sayıyı hemen yazar). Süre, aşama bittiğinde kalan süredir ama
  en az kalan aşama başına bölüm süresinin 1/3'üdür. Geride kalan yıldızlar, bonus soruları ve sarmaşık kapalıdır; yakındaki canavarlar
  kaldırılır. Üç aşama bitmişse okul açık başlar.
- Oyun bitince yazılan yanlışlar (`run.raporlu`, kayıtta `r`) sonraki `recordAttempt`'te yeniden sayılmaz.

## Giriş

- **Öğrenci** ("🎒 2. Sınıf Öğrenci Girişi" ya da "🎒 3. Sınıf Öğrenci Girişi"; düğme `loginGrade`'i seçer, girişte `Grades.set`, çıkışta 2): `findStudent`, adı `normName` ile karşılaştırır (tr-TR büyük harf, `İ` yerine `I`, boşluk
  sadeleştirme) ve listedeki özgün yazımı döndürür. Listede olmayan giremez. Ardından `SaveData.setUser`, `SaveData.markLogin`.
- İnternetteki sitede öğrenci girişi önce cihaz sınırını sorar (`Bulut.login`: ad başına 2 cihaz, cihaz başına 2 ad; `docs/ORTAK-KAYIT.md`),
  sonra `enterStudent`. Dosyadan açılınca sorulmaz.
- **Öğretmen, oyunu deneme:** öğrenci girişine ad yerine "Öğretmen" yazılınca (`Birlestir.isOgretmen`; "ogretmen" de olur) şifre satırı açılır
  (`student-pass-row`). `ogretmenLogin` şifreyi sunucuya sorar (`OGRETMEN_PASSWORD`); internetsiz giriş yoktur. `enterOgretmen`: can sınırsız
  (`Infinity`, göstergede `❤️ × ∞`, haritada "Sınırsız can"), süre sınırı ve günlük süre yok; bütün bölümler, dövüş seviyeleri ve eşyalar açık.
  `loadSave` `unlocked` değerini yalnız bellekte 18 yapar. Kayıt yalnız o cihazda kalır, eşitlenmez, raporda görünmez.
- **Öğretmen raporu** ("Öğretmen Girişi" düğmesi): ayrı şifre (`TEACHER_PASSWORD`). Şifreyi yalnız sunucu denetler (büyük/küçük harf ve i/İ
  fark etmez); oyun dosyalarında şifre yoktur. `file://` ya da bağlantı yokken rapor açılmaz, nedeni giriş ekranında yazar.

## Yenilikler kutusu

Öğrenci bir bölüme girince (`startLevel` sonunda `openNews`), görmediği yenilik varsa 🆕 Yenilikler kartı açılır (`UI.showNews`, durum `news`).
- Kart açıkken oyun ve bölüm süresi durur; günlük süre sayılmaz. Tamam, Boşluk, P ya da Esc (0,5 sn sonra) kapatır (`closeNews`).
- İçerik `data/yenilikler.js` (`YENILIKLER`): öğrencinin görmediği en yeni 4 yenilik, en yeni üstte. Liste boşken kart hiç açılmaz.
- Kapatınca en yeni id öğrencinin anahtarına yazılır (`minikKasifler.yenilik.2.` + ad; cihazda kalır, eşitlenmez).
  Daha yeni bir yenilik eklenene kadar o öğrenciye açılmaz; başka cihazda ya da başka öğrencide yine çıkar. Öğretmen girişinde de açılır.
- Girişsiz oyunda açılmaz (`newsKey` boş). Bölüm haritasında kutu yoktur.
- Öğrencinin gördüğü her değişiklikten sonra yeni satır eklenip eklenmeyeceği kullanıcıya sorulur (`CLAUDE.md`).

## Günlük süre sınırı

- Öğrenci günde en çok `DAILY_LIMIT` (5400) saniye oynar. `trackPlayTime` yalnız oyun sürerken sayar (`playing`, `teacher`, `feedback`, `fight`);
  10 saniyede bir `SaveData.addPlayTime` ile kayda (`gun`) yazar. Gün cihazın yerel tarihidir (`today`).
- Cihazlar eşitlemede toplanır (`docs/ORTAK-KAYIT.md`). Haritada kalan süre yazar; `DAILY_WARN` (300) saniye kala bildirim çıkar.
- Süre doluysa giriş reddedilir; oyun sırasında dolarsa `timeUp`: kayıt yazılır, çıkış yapılır, öğrenci girişi hata
  metniyle açılır. Yarıda kalan bölüm deneme sayılmaz.

## Bölüm kurulumu (`startLevel`)

Tema bul, `World.fromLevel`, `checkWorld`, balonları `level.regions` ile `phaseBubbles`'a ayır (hepsi `gone`),
`run` oluştur, `populateMonsters`, `assignEnemyNames`, oyuncu adı ve avatarı, kıyafet ve evcil hayvan, `setupPhase(0)`.

`run` alanları: `index`, `level`, `theme`, `color`, `world`, `phases`, `phase`, `phaseBubbles`, `assign`;
aşama 1 `targets`, `qIndex`, `dir`; aşama 2 `fillQs`, `fIndex`; aşama 3 `sentences`, `sIndex`, `built`;
`learned`, `lives`, `score`, `errors`, `timeLimit`, `timeLeft`, `hintTimer`, `hintText`, `noticeTimer`, `noticeText`,
`allFound`, `resolved`, `wrongLock`, `falls` (çukura düşme), `geride` (önceden bitmiş aşama), `raporlu`, `devamVar` (kaldığı yerden devam),
`wrongWords` (bu denemede yanlış yapılan `en`), `yardim` (hayvanın yardımı).

## Üç aşama (`setupPhase`, `handleBubble`)

| Aşama | Kaynak | Soru sayısı | Balonlar |
|---|---|---|---|
| 1 Kelime Eşleştirme | temanın kelimeleri | `wordCount` | hedefler + bölgedeki **kalan bütün balonlar** çeldirici |
| 2 Boşluk Doldurma | `SENTENCES[tema].fill` | `fillCount` | cevaplar + aynı temadan çeldiriciler, hepsi `en` |
| 3 Harfleri Topla | temanın 3-6 harfli kelimeleri | `harfCount` kelime | kelimenin harfleri + `buildDistractors` + 1 yanlış harf |

- Temanın 1. bölümü önce `b: 1`, 2. bölümü önce `b: 2` kelimelerini sorar (`grupta`, `grupOne`; `level.bolum`). Zor bölümde grup ayrımı yoktur.
- **Soru türleri (aşama 1, `level.turler`; `turSec`):** her sorunun türü `run.dir`'dir.

  | Tür | Hedef kutusu | Balonlar | Koşul (`turUygun`) |
  |---|---|---|---|
  | `tr2en` | Türkçe kelime | İngilizce | - |
  | `en2tr` | İngilizce kelime | Türkçe | haritadaki 13. sıradan (bölüm 9) başlayarak |
  | `resim` | "Resimdeki ne?" ve büyük emoji | İngilizce | emoji var, `resimYok` değil, kalan balonlarda aynı emojili başka kelime yok |
  | `dinle` | "Dinle ve bul", kelime yazmaz | İngilizce | `Sound.canSpeak()` |

  En az sorulmuş uygun tür seçilir; başka seçenek varsa tür art arda gelmez. Varsa hedeflerin en az ikisi resimlidir (`resimOne`).
  Gün adlarının resmi yoktur: 2. bölümde resim sorusu ancak grubun dışından kelime gelirse çıkar.
  Dinle sorusu oyun sürerken okunur (`updateDinle`; kart açıkken değil), kutuya dokununca yinelenir; doğru cevaptan hemen sonra geliyorsa
  cevap ve yeni soru art arda okunur. Ses kapanırsa soru `tr2en`'e döner. Kutu cevabı ya da Türkçesini yazmamalıdır.
- **Boşluk Doldurma:** cevabı temanın `en` değerleriyle birebir eşleşmeyen soru elenir.
- **Harfleri Topla (`harfSorulari`):** kelimenin harfleri sırayla toplanır. Yalnız küçük harfli 3-6 harf (`HARF_KELIME`); önce `harfMax`'ı
  aşmayanlar, aralarında önce 1. aşamada sorulanlar, sonra aynı grubun kelimeleri. Çeldiriciler `HARFLER`'den, kelimede olmayan harflerdir
  (seyrek j, q, v, x, z yok). `run.sentences` içinde `{ harf: true, tokens: harfler, en, tr, word }` olarak durur ("sentence" adı koddan kalma).
  - Yinelenen harfin hangi balonu seçilse olur. Her doğru harf okunur; puan, seri ve `noteWord` kelime bitince **bir kez** sayılır.
    Yanlış harf öbür yanlışlar gibidir (can, `errors`), ipucu "Sıradaki harf: x".
  - HUD: "Harfleri topla:", "a p _ _ _", sayaç "Kelime 1/3", altında Türkçesi. İlk 9 sırada (`harfOrnek`) yazılışı da örnek durur ("elma = apple").
    Kutuya dokununca kelime İngilizce okunur.
  - Harfler yakın durur: `fillBubbles(..., near)` art arda gelen en yakın balonları seçer (`nearWindow`), sonra `compactSentence` onları bölgenin
    uygun sütunlarına (`sentenceSpots`: düz zemin, 6 satır boşluk; kapı, bayrak, diken, hareketli platform, öğretmen, sarmaşıktan 3 karo uzak)
    yarım karo arayla yan yana taşır. Yer yetmezse balonlar haritadaki yerinde kalır: 8. ve 11. bölümde harfler geniş alana yayılabilir.
- Aşama 2 ya da 3'te uygun soru kalmazsa aşama atlanır (`phaseDone`).
- **Yanlış kelimeleri tekrar** (`reviewTargets`, `noteWord`): yanlış yapılan kelime `SaveData.wrongWord` ile kayda yazılır. Sonraki bir
  bölümün aşama 1'inde, tekrar bekleyen kelimeler hedeflerin 1-2 tanesinin yerine geçer: hedef sayısı değişmez, 3'ten az hedefte tekrar yok,
  6 ve üstünde en çok 2. Kelime, kaydedildiği bölümün temasından alınır; o bölümün kendisinde ve bu temanın bir kelimesiyle `en` ya da `tr`
  çakışırsa sorulmaz. HUD'da alt satırda "🔁 Tekrar". Doğru bilinince `SaveData.rightWord` tekrar listesinden düşürür; aynı denemede yanlış
  yapılmışsa düşürmez.
- Çukura düşmeler `run.falls` içinde sayılır, bitince ya da kaybedince `recordAttempt` bölüm başına kayda yazar.
- `fillBubbles` altında zemin olan balonlara öncelik verir, artan balonları gizler.

**Aşama bitince (`phaseDone`):** `openGate(k)`; dönüş yeri kapının 2 sütun sağı; ses, 3 sn bildirim, `setupPhase(k + 1)`. Oyuncu geçince kapı
arkasından kapanır, biten aşamaya dönülmez (`docs/HARITA-VE-FIZIK.md`). Bu yüzden kapının açık olması "aşama bitti" demek değildir: `run.phase`'e bak.
Son aşamada `openFlag` -> `unlockSchool` (`allFound`, `flag.open`), ardından öneri sekmesi (aşağıda).

### Kapalı aşamalar

Telaffuz ve konuşma aşamalarının kodu (`js/telaffuz.js`, `startSpeech`, `speechOn`, `talkOn`) ve ekranları (`#screen-speech`, `#screen-talk`)
durur ama kapalıdır: `CONFIG.SPEECH_STAGE` `false`, `KONUSMA_2` verisi yoktur, bölümlerde `speechCount` ve `talkCount` yazılmaz. `openFlag`
doğrudan okulu açar. Açılmak istenirse üçü birden gerekir (soru içeriği, bölüm sayıları, ayar) ve `konusma yok` testi değişir.

## Balon seçimi

- Kafa vurma (`touchingBubble`): oyuncu yükseliyor (`vy < 0`), zıplama balonun altından başlamış
  (`jumpFromX`, 4 px pay), gövde ortası balon ortasının altında. Yandan değmek ya da üstüne düşmek seçmez.
- Dur ve zıpla: zıplamadaki yatay hız (`jumpFromVx`) `BUBBLE_MAX_VX`'ten büyükse balon seçilmez, oyuncu içinden geçer
  (`world.fastBubble`). Oyun bölümde en çok 2 kez "🐢 Kelimeye vurmak için altında dur, sonra zıpla!" der (`run.fastHints`); bonus balonlar da bu kurala uyar.
- Yakındaki balon yalnızca vurgulanır (`world.selectable`); seçim hep kafa vurarak olur.

| Sonuç | Etki |
|---|---|
| Doğru (`markRight`) | `POINTS_CORRECT` puan (aşama 3'te kelime bitince), sesli okuma, seri +1 (`streakLife`) |
| Yanlış (`markWrong`) | can -1, `errors` +1, 2 sn doğru cevap ipucu, `WRONG_COOLDOWN` bekleme (`wrongLock`), seri 0 |

**Evcil hayvanın yardımı (hayvan takılıysa):** bölümde bir kez, ilk yanlıştan sonra hayvan o sorunun doğru balonunu gösterir; soru
değişince biter. Can, puan ve yıldız hesabı değişmez. Ayrıntı: `docs/KIYAFET-VE-HAYVAN.md`, "Yardım".

## Can, puan, yıldız

- Can: `level.lives` (yoksa `LIVES`), Öğretmen'de sınırsız (`lives0`); değerler `docs/HARITA-VE-FIZIK.md`. Dövüşlerde `FIGHT_LIVES`.
- Can kaybı: yanlış balon; canavar, diken ya da canavar ateşi (`takeHit`, sonra `INVULN`); çukur (`fellOut`, sonra
  `respawnPlayer(world.safeSpot(RESPAWN_BACK))`).
- Çukura düşen oyuncu yaklaşık `RESPAWN_BACK` oyun saniyesi önceki güvenli yerden devam eder (`docs/HARITA-VE-FIZIK.md`, "Düşünce dönüş").
  Uygun yer yoksa başlangıçtan, son geçilen kontrol noktasından ya da son kapının sağından (hangisi en ilerideyse).
- Can kazanma (`streakLife`): bölüm içinde art arda `STREAK_LIFE` doğru cevap (`markRight`; Harfleri Topla'da kelime) +1 can verir; can
  `lives0(level)` değerini aşmaz. Her ödülde seri sıfırlanır, can doluysa can verilmez ama seri yine sıfırlanır. Yanlış balon seriyi sıfırlar;
  canavar, diken, çukur sıfırlamaz. Gökyüzü bonusu ve sarmaşık seriye girmez; dövüşlerde yoktur. Kazanınca `Sound.grow` ve "+1 ❤️" yazısı.
- Süre bölümün tamamı içindir (üç aşama birlikte): `level.timeLimit`. Öğretmen'de süre yoktur.
- Can ya da süre biterse `gameOver`; puan ve yıldız kaydedilmez, deneme kaydedilir.
- Canavar ezmek ve tuğla kırmak puan vermez. Can her azaldığında büyümüş karakter küçülür (`shrinkPlayer`).
- Gökyüzü yıldızı `POINTS_STAR`, bonus sorusu `POINTS_BONUS`; `run.bonusPoints` içinde toplanır.
- `winLevel`: süre bonusu = yukarı yuvarlanan kalan saniye x `POINTS_PER_SECOND` (yalnız süreli bölümde).
- Yıldız: 0 yanlış 3; 1 yanlış 2; fazlası 1. Yıldızı **yalnız yanlış balon** düşürür.

## Gökyüzü bonusu (isteğe bağlı)

`setupBonus` her bölgede bir soru kurar: tabelada Türkçe kelime, 3 altın balonda İngilizce seçenek. Doğru: puan ve
sesli okuma. Yanlış: yalnız o bonus kapanır; can ve `errors` değişmez. Hiç çıkılmasa da bölüm biter; aşamalar bittikten
sonra da seçilebilir. Bonus balonları (`b.bonus`) `phaseBubbles` içine girmez. Sarmaşık bonusu: `docs/SARMASIK.md`.

## Adem Hoca ve Tuba Hoca (yardımcı öğretmen)

2. sınıfta Adem Hoca (uzun boylu, tombul, kır saçlı erkek), 3. sınıfta Tuba Hoca (uzun boylu, yuvarlak yüzlü, hafif balık etli,
omuz hizasında kestane saçlı kadın); ikisi de beyaz önlüklüdür. Çizim, ad etiketi ve kart başlığı `Grades.current`'a göre seçilir
(`drawTeacher` / `drawTuba`, `Birlestir.hocaAdi(sinif)`). Yer, kart ve kurallar iki sınıfta aynıdır.
Her aşama bölgesinde, yerden 2 satır yukarıdaki kendi bulutunda bekler (`js/teacher.js`; yer: `docs/HARITA-VE-FIZIK.md`). Ad
yalnız karakterin adıdır; şifreli giriş "Öğretmen" adıyladır (yukarıda "Giriş").
- Oyuncu buluta çıkıp 0,3 sn durunca `openTeacher` kartı açar: ipucu (ilk harf, harf sayısı) ve temanın bilgisi
  (`tips`, sırayla): İngilizce cümle (sesli okunur), hemen altında Türkçesi (`ceviri`), sonra açıklama (`tr`). Yere inip yeniden çıkınca yine açılır.
- Altından geçmek, önünden zıplamak ya da bulutta koşmak kartı açmaz. Ekranda üstüne dokunmak her zaman açar (`tapTeacher`).
- Kart açıkken oyun ve süre durur; can, puan, yıldız değişmez. Anladım, Boşluk, P ya da Esc kapatır; 1 sn dokunulmazlık verir.
- Görünüşü: kısa gri saçlı, güler yüzlü, hafif toplu, önü açık beyaz önlüklü; boyu öğrencinin yaklaşık iki katı.

## Öneri ve istek

`openFeedback`: bölümde bir kez, `unlockSchool` içinde; yalnız `Bulut.enabled` ve giriş varken (öneri sunucuya gider).
Durum `feedback`: oyun ve süre durur, müzik sürer. Gönder (`sendFeedback`): en az 3 harf, en çok 5 cümle (`. ! ? …` ile
sayılır), 500 karakter; `Bulut.feedback` ile gider, oyuncunun üstünde teşekkür yazısı çıkar. Geç: `closeFeedback`.
Öğretmen raporunda "Öneriler" sekmesinde görünür.

## Okula giriş

`allFound` iken oyuncu bayrak kutusuna ya da okul kapısına değince `startEntering`. Bayrağa değdiyse önce `flagPoints` puanı
verilir (`run.flagPoints`) ve `flag` evresinde 0,8 sn direkte durulur. `updateEntering` evreleri:
`walk` (kapıya yürür; 5 sn'de varamazsa kapıya konur), `dance` (kısa sevinç dansı, `ANIM.DANCE_T`),
`in` (0,8 sn küçülüp kaybolur), `close` (0,7 sn kapı kapanır),
sonra `winLevel`. Bu sırada süre, hasar ve girdi durur; duraklatma çalışır. `showTouchButtons(false)` butonları gizler;
sahne bitince ve `startLevel`'da geri açılır.

## Ekranlar ve HUD

- Ekran adları `SCREEN_IDS` (`js/ui.js`) içindedir. `UI.showScreen(null)` hepsini kapatır.
- `pushHUD` oyun sürerken her adımda `UI.updateHUD` çağırır. Hedef şeridi önceliği: okula gir > ipucu > bildirim > soru.
- Can göstergesi: en çok 5 canda kalpler, fazlasında `❤️ × sayı`, sınırsızda `❤️ × ∞`.
- `target.key` değişmedikçe şerit yeniden çizilmez (`hudCache`). Metin 26 karakteri geçince `long`, 46'yı geçince `xlong`.
- Süre yalnız süreli bölümde görünür; son 10 saniyede uyarı rengi.
- **Hedefi dinleme**: soru kutusu (`kind: "ask"`) 🔊 gösterir; dokununca `say` okunur (`renderTarget`).
  Bul sorusunda ve sarmaşıkta Türkçe kelime (`tr-TR`), Find'da ve dinle sorusunda İngilizce kelime, Boşluk Doldurma'da boşluklu İngilizce
  cümle (boşluk "..."), Harfleri Topla'da İngilizce kelime. İpucu ve bildirimde okuma yok. Yalnız bu kutu dokunma alır
  (`#hud` `pointer-events: none`); klavye girdisi etkilenmez. Ses kapalıysa ya da speechSynthesis yoksa 🔊 görünmez.
- Bölüm sonu listesinde `learned` sesli okuma butonuyla gösterilir. Kutlama ve "Efektler" ayarı: `docs/EFEKTLER.md`.
  Bu bölümle dolapta eşya açıldıysa puanın altında "🎁 Yeni: ..." satırı çıkar (`docs/KIYAFET-VE-HAYVAN.md`, "Açılma").

## Girdi

| İş | Klavye | Dokunmatik |
|---|---|---|
| Yürü | oklar, A / D | `btn-left`, `btn-right` |
| Zıpla (uzun basınca yüksek) | Boşluk, yukarı ok, W | `btn-jump` |
| Yumruk (yalnız dövüşlerde) | F, X, J | `btn-punch` |
| Tekme (yalnız Sokak Kahramanı) | K, C | `btn-kick` |
| Duraklat | P, Esc (devam için de; dolabı da kapatır) | `btn-pause` |

- Form alanında ve Ctrl/Alt/Meta ile basışlar yok sayılır. Çoklu dokunma ve butondan butona kaydırma desteklenir.
- `btn-pause` dokunmatik butonlar kapalıyken de görünür. Tercih anahtarı: `minikKasifler.touchButtons`.
- Pencere odağı gidince ya da sekme gizlenince `Input.reset`; sekme gizlenirse oyun duraklar.
- Takılı parmak (iOS Safari pointerup göndermeyebilir): ekranda başka parmak yokken (`isPrimary`) gelen dokunuş ve
  parmaksız `touchend` eski dokunma kayıtlarını siler (`dropStale`). `btn-jump` / `btn-punch` / `btn-kick` her `pointerdown`'da
  `jumpPressed` / `punchPressed` / `kickPressed` verir; birleşik durum takılı kalsa bile zıplama ölmez.

## Ses

Efektler, müzik ve ayarlar: `docs/SES-VE-MUZIK.md`. Tarayıcı sesi ilk etkileşimde açar (`unlock`).
Okuma yerel sesi yeğler, hız 0,9. Ses kapalıysa hiçbiri çalmaz; tercih o cihazdaki bütün öğrenciler için ortaktır.
