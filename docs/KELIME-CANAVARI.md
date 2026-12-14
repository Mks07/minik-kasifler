# Kelime Canavarı (harf toplama dövüşü)

Kod: `js/fight.js` (`Fight`: sahne, kurallar, çizim), `js/game.js` (açma, seviyeler, kelime seçimi, durumlar, sesler, kayıt). İmza: `CONTRACT.md`.
Koddaki "sentence" yazılan kelime, "token" harftir.

## Giriş ve seviyeler

- Haritada "👊 Kelime Canavarı" butonu (`map-fight`, `fightAvailable`).
- `openFightSelect`: 10 seviye kartı (`screen-fightsel`, `Fight.LEVELS`). Bir seviye geçilince sonraki açılır (`fightOpen`); Öğretmen'de hepsi açık.
- Hedef: `FIGHT_GOAL` (4) kelime + her seviyede `FIGHT_GOAL_STEP` (1); 10. seviye 13 kelime (`fightGoal`).
- **Kelimeler (`dovusKelimeleri`):** yalnız küçük harfli 3-6 harf, tekrarsız. En uzun: 1-4. seviye 4, 5-7. seviye 5, 8-10. seviye 6 harf.
  Önce seviyenin teması (i % 6), sonra önceki temalar (7. seviyeden başlayarak hepsi); yetmezse önce uzunluk, en son tema sınırı gevşer.
- İlk 5 seviyede kelimenin yazılışı kutuda örnek durur (`ornek`: "elma = apple"); sonra yalnız Türkçesi ve resmi.
- Seviye seçiminden girince oyunu anlatan kart çıkar (`screen-fightintro`, durum `fightIntro`); dövüş "Başla" ile (ya da zıpla / P) başlar.
  "Tekrar" ve "Sonraki" kartı göstermez.
- Günlük süre dövüşte de sayılır (`trackPlayTime`, durum `fight`; kartta sayılmaz). Can `FIGHT_LIVES` (15), Öğretmen'de sınırsız.

## Kurallar (`js/fight.js`)

| Ne | Değer |
|---|---|
| Canavarın canı | yazılan kelime / hedef; yalnız kelimeyle azalır |
| Yeşil ✓ harf | yazılan kelimede geçer; yere düşer, `WORD_LIFE` 10 sn kalır, ortada en çok `MAX_GREEN` 3 |
| Kırmızı ✗ harf | kelimede geçmez (`wrongWords`); çarparsa 1 can, ardından `INVULN` 1,2 sn dokunulmazlık |
| Sırası gelmemiş yeşile basma | dövüşte ilk kez uyarı (`WARN_TIME` 4 sn), sonra her seferinde 1 can; harf yerinde kalır |
| Yumruk | kırmızıyı kırar, yeşile dokunmaz; canavarı `STUN` 1,5 sn sersemletir, sonra `STUN_REST` 3 sn bağışık |
| İpucu | gereken harf `HINT_AFTER` 7 sn toplanmazsa yerdeki harf yanıp söner |

- Sıradaki harf ortada yoksa en çok `NEED_EVERY` (2) başka harften sonra mutlaka atılır (`nextGreen`).
- Aynı harften ortada tek tane olur: çift harfli kelimede (apple) ikincisi ilki toplanınca gelir.
- Havadaki yeşilde yalnız sıradaki harf sayılır; oyuncunun üstüne düşerse ya da üstünde durulursa yeniden ceza yazılmaz (`d.on`).
- Yeşiller birbirinden ve oyuncudan uzağa düşer (`freeSpot`, `GREEN_GAP` 54): oyuncu aralarına basabilsin, üstlerinden zıplayabilsin.
- Kırmızı atışlar: `low` (zıplayarak kaç), `high` (baş hizası; zıplamazsan geçer; 3. seviyeden sonra), `arc` (oyuncunun yakınına düşer). İki kırmızı
  arasında en az `RED_GAP` (3,4) - seviye x `RED_GAP_STEP` (0,04) sn. Hız ve atış sıklığı seviyeyle az artar.
- Kelime bitince İngilizcesi okunur, canavar zayıflar, ortadaki bütün harfler silinir. Canavar sağ yarıda kalır, gövdesi oyuncuyu iter, can götürmez.
- Hedefe ulaşınca kazanılır (harfleri saçılır), oyuncunun canı biterse kaybedilir. 1,8 sn sonra sonuç ekranı.

## Durumlar ve sonuç (`js/game.js`)

`fightSelect` -> `fightIntro` -> `fight` <-> `paused` (`pausedFrom`) -> `fightEnd`.
- Kazanınca bölüm sonu ekranı (`showLevelEnd`, "Seviye N geçildi!", yazılan kelimeler, "Sonraki"). Yıldız: en çok 3 can kaybında 3,
  en çok 8 kayıpta 2, fazlasında 1. Puan: kelime başına 100 + kalan can x 20. Sınırsız canda giden ve kalan can 0 sayılır (`gidenCan`, `kalanCan`).
- Yıldız `SaveData.setFight` ile kayda (`canavar`) yazılır, ortak kayda gider (`docs/ORTAK-KAYIT.md`). Raporda "Kelime Canavarı" sütunu ve CSV'de iki sütun.
  Bölüm yıldızlarına ve Dolabım'a sayılmaz.
- Kaybedince `showGameOver({ reason: "fight" })`. Tekrar (`onRetry`) aynı seviyeyi yeniden başlatır.

## Girdi

Yürü ve zıpla platform oyunuyla aynıdır. Yumruk: F, X, J; dokunmatikte `btn-punch` (yalnız dövüşte, `UI.setFightMode`).
Duraklat: P, Esc ya da `btn-pause`.

## Sahne

960x540 mantıksal; zemin `GROUND` 400 (dokunmatik butonlar yerdeki harfleri örtmesin). Seviye manzarası `Arkaplan.ciz` ile çizilir: 8 bölüm
sahnesi, 9. seviyede `volkan`, 10. seviyede `uzay`; zemin renkleri `LEVELS[].zemin`. Üstte can, kelime kutusu (Türkçesi ve yazılan harfler), sağ üstte
seviye, kelime sayacı ve canavarın dilimli can çubuğu. Harf etiketleri büyüktür (`TAG_W`, `TAG_PX`). Karakterler çöp adamdır, açık manzarada seçilsin diye
koyu çevre çizgilidir. Canavar sevimli yüzlüdür. Renk körlüğü için renkten başka ✓ / ✗ işareti vardır.

## Test

`fightTests`, `fightLevelTests` (`tests/CLAUDE.md`). Sınanmayan: gerçek öğrenciyle zorluk, gerçek telefonda yumruk.
