# Ortak kayıt (veritabanı)

İlerleme bütün cihazlardan internetteki tek kayda toplanır. Kod: `js/birlestir.js`, `js/bulut.js`, `api/kayit.js`.
Kayıt biçimi: `docs/ICERIK-VE-KAYIT.md`.

## Akış

```
oyun -> SaveData (cihaz, her zaman önce) -> Bulut.sync -> POST /api/kayit -> Upstash Redis
öğretmen girişi -> Bulut.report -> bütün kayıtlar -> cihazdakiyle birleşip raporda görünür
```

- Eşitleme: öğrenci girişinde, her deneme bitiminde, her aşama ve dövüş bitiminde, seçim yapılan dolap kapanınca (`syncNow`). Gönderilemeyen kayıt
  `minikKasifler.bulut.bekleyen` içinde bekler; sayfa açılınca ya da internet gelince `flush` gönderir.
- `file://` ile açılınca kapalıdır. Veritabanı bağlı değilse sunucu 503 döner, oyun yalnız cihazda kaydeder.
- Projede ağ isteği yalnız `js/bulut.js` içindedir.

## Öneriler

- `Bulut.feedback` öneriyi önce `minikKasifler.bulut.oneriler` kuyruğuna yazar (en çok 20), sonra `op: "oneri"` ile gönderir;
  gönderilemeyen `flush` ile yeniden denenir. 400 ve 404 kuyruktan atılır.
- Sunucu yalnız listedeki öğrencinin ya da Öğretmen'in kodunu kabul eder; metni 600 karaktere kırpar. Ad yazılmaz, kod yazılır.
- `op: "report"` cevabında `oneriler` gelir; raporda kod ada öğrenci listesinden çevrilir (`feedbackRows`).
- Sıfırlama önerileri silmez.

## Cihaz sınırı (ad başına 2 cihaz, cihaz başına 2 ad)

İki kural birlikte çalışır (`deviceAccess`):

| Kural | Sabit | Redis | 403 `error` | Uyarı |
|---|---|---|---|---|
| Bir ad en çok 2 cihaz | `MAX_DEVICES` | `mk:cihaz` (kod -> cihaz listesi) | `cihaz-sinir` | `DEVICE_MSG` |
| Bir cihaz en çok 2 ad | `MAX_NAMES` | `mk:cihaz-ad` (cihaz -> öğrenci kodları) | `ad-sinir` | `NAMES_MSG` |

- Önce iki kural da denetlenir, ancak ikisi de geçerse iki listeye yazılır; reddedilen giriş hiçbir listede yer kaplamaz.
  Bilinen ad-cihaz çifti her zaman girer.
- Cihaz = tarayıcının rastgele kodu (`SaveData.deviceId`, `minikKasifler.cihaz`); tarayıcı verisi silinirse ya da başka
  tarayıcı açılırsa yeni cihaz sayılır (ad kuralı için bu, öğrencinin kendi hakkını harcar).
- Giriş (`onStudentLogin`): `Bulut.login` -> `op: "giris"`. 403'te giriş ekranında hangi kuralın dolduğu yazar.
  Sunucuya ulaşılamazsa (0, 5xx) giriş olur: okulda bağlantı kesik olabilir.
- `op: "sync"` cihaz kodu taşır ve aynı denetimi yapar: reddedilen ilerleme sunucuya gitmez, `Bulut.sync` "cihaz" döner,
  bekleyen listeden çıkar (yalnız o cihazda kalır). Kodsuz sync (eski sürümün bekleyen kaydı) denetlenmez.
- Etiket (`Bulut.deviceLabel`): user agent'tan "Windows · Edge" gibi kısa ad; sunucu harf, rakam ve `. / · ( ) -` dışını atar, 40 karakter.
- Rapor: `cihazlar`, `cihazAdlari` (yalnız listedeki öğrencilerin kodları), `sinir`, `adSiniri` gelir. "Cihaz" sütunu `📱 n/2`,
  cihaz adları, aynı cihazdan giren öbür öğrenci ("ayrıca: ...") ve "Cihazları sil" butonu.
- "Cihazları sil" (`op: "cihazSil"`, öğretmen şifresi, `clearDevices`): adın cihaz listesini boşaltır ve adı bütün cihazların
  ad listesinden çıkarır; boşalan cihaz kaydı silinir. İlerleme silinmez. Sıfırlama ve toplu sıfırlama cihazlara dokunmaz.
  Ad kuralına takılan öğrenciyi açmak için o cihazı kullanan öbür öğrencilerden birinin cihazları silinir.
- Sınır güvenlik değildir: elle yazılmış istekle aşılabilir (PIN yok, aşağıya bak). Amaç ad paylaşmayı ve başkasının
  adıyla girmeyi zorlaştırmak.
- Aynı anda iki yeni cihazdan giriş sınırı bir kez aşabilir (oku-yaz atomik değil); önemsenmedi.

## Günlük süre

Kayıttaki `gun` alanı cihaz başına saniye tutar; birleştirmede aynı gün cihazların büyüğü, farklı günde sonraki gün kalır.

## Birleştirme kuralları (`Birlestir.merge`)

- Yıldız, puan, açılan bölüm: büyük olan. Tarih: sonraki olan.
- Kelime Canavarı (`canavar`): seviye başına büyük yıldız; `sanitize` yalnız 1-10. seviyeyi ve 1-3 yıldızı tutar.
- Sokak Kahramanı (`sokak`): kısım ve yıldızın ayrı ayrı büyüğü; `sanitize` kısmı 0-4, yıldızı 0-3 ile sınırlar.
- `sanitize` bölüm anahtarını 1-40 ile sınırlar, tanımadığı alanı atar. `say` ve `konus` (kapalı aşamalar) birleştirilir ama boştur.
- Açılan bölüm büyük olan kaldığı için `unlocked` hiç yanlışlıkla büyütülmemelidir (zor bölümün id'si 13-17'dir; `unlockTo`,
  `docs/OYUN-AKISI.md`): bir kez büyüyen değer bütün cihazlarda kalır.
- Deneme, başarı, yanlış, bölüm başına düşme (`falls`): cihaz başına sayaç (`dev`); aynı kayıt iki kez gelse de şişmez, cihazlar toplanır.
- Yanlış kelimeler (`yanlis`, `mergeWords`): kelimelerin birleşimi; aynı kelimede toplam yanlışın büyüğü, tekrar durumu (`k`) ve
  bölüm sonraki tarihli (`t`) kayıttan. Sonra 30 kelime sınırı uygulanır. Alanı olmayan eski kayıt öbürünün listesini bozmaz.
- Yarım kalan bölüm (`devam`, `mergeDevam`): bölüm başına sonraki `t` kalır. Silme de kayıttır (`p: 0`); yoksa öteki cihazdaki eski yarım kayıt
  biten bölüme geri gelirdi. Tarih `nextDolapT` ile üretilir.
- Dolap seçimi (`dolap`, `mergeDolap`): son yapılan seçim (`t`) **bütün** alınır, iki cihazın yuvaları karışmaz. Hepsini çıkarmak da bir seçimdir
  ve kazanır; hiç seçim yapmamış kayıt (`t: null`) hep kaybeder. Tarih eşitse çok eşyalı olan, o da eşitse JSON metni büyük olan alınır:
  sonuç geliş sırasına bağlı değildir.
  - Yeni seçimin tarihi (`nextDolapT`) önceki tarihten en az 1 ms büyüktür: saati geri kalan cihazda yapılan seçim de geçerli olur.
    2100 ve sonrası bozuk sayılır. Saati ileri olan cihazın seçimi, o seçimi görmüş bir cihazda yeniden seçim yapılana kadar üstün kalır.
  - Eski istemci (açık kalmış sekme) `dolap`'sız kayıt gönderir: sunucudaki seçim korunur. Eski sunucu alanı düşürür: seçim cihazda kalır,
    sunucu yenilenince sonraki eşitlemede gider. Yeni eşyayı tanımayan taraf yalnız onu atar, tarihi bırakır; eşit tarihte çok eşyalı kayıt
    kazandığı için seçim geri gelir.
- Sıfırlama `epoch` artırır; büyük epoch küçüğü geçersiz kılar (eski cihaz kaydı geri gelmez).
  Epoch'u yalnız öğretmen artırabilir (`limitEpoch`).

## Güvenlik ve gizlilik

- Öğrencinin kodu `idFor`: "2-" (3. sınıfta "3-") + adın özeti. Öğretmen'in kodu her sınıfta "2-"dir. Ad veritabanına yazılmaz. Özet gizli değildir: adı bilen kodu hesaplar.
- Sunucu yalnız `data/students2.js` ve `data/students3.js` içindeki öğrencileri kabul eder. 3. sınıf listesi boşken giriş serbesttir
  ama kayıt yalnız o cihazda kalır (sunucu listede olmayanı 404 ile geri çevirir, giriş yine olur).
- Toplu sıfırlama (`resetAll`): listedeki herkesin epoch'u artar, liste dışı kayıtlar silinir. Raporda iki onay ister.
- PIN yoktur: başkasının adıyla girilebilir, sahte ilerleme eklenebilir; ama var olan ilerleme silinemez.
- Rapor ve sıfırlama öğretmen şifresi ister; IP başına 10 dakikada 10 yanlış deneme.
- Şifreler yalnız Vercel ortam değişkenindedir; depoda ve sitede bulunmaz. İki ayrı şifre vardır ve **aynı olmamalıdır**:

  | Değişken | Ne açar | Nerede yazılır | İstek |
  |---|---|---|---|
  | `TEACHER_PASSWORD` | rapor, sıfırlama, cihaz silme | "Öğretmen Girişi" düğmesi | `report`, `reset`, `resetAll`, `cihazSil` |
  | `OGRETMEN_PASSWORD` | oyunu sınırsız canla deneme | öğrenci girişine ad yerine "Öğretmen" | `ogretmen` |

- Tanımlı olmayan şifrenin işlemleri 503 (`sifre-tanimsiz`) döner, öğrenci eşitlemesi sürer. Yanlış deneme sayacı ortaktır. İkisi de internetsiz çalışmaz.
- Öğretmen'in ilerlemesi eşitlenmez (listede değildir, 404); yalnız önerisi sunucuya gider.

## Kurulum (Vercel)

Bu oyun kendi GitHub deposunu, Vercel projesini ve Upstash veritabanını kullanır; türetildiği oyununkiler paylaşılmaz. Adım adım anlatım: `README.txt`.

1. Proje > Storage > Upstash Redis (Marketplace) > ücretsiz plan > projeye bağla. Ortam değişkenleri kendiliğinden gelir
   (`..._REST_API_URL` ve `..._REST_API_TOKEN`, ya da `..._REDIS_REST_URL` ve `..._REDIS_REST_TOKEN`).
2. Settings > Environment Variables > `TEACHER_PASSWORD` ve `OGRETMEN_PASSWORD` (Production, Sensitive; en çok 40 karakter, uzun,
   tahmin edilemez ve birbirinden farklı).
3. Yeniden yayınla (push ya da Redeploy).

Site ve sunucu **birlikte** yayımlanır: `api/kayit.js` kayıt biçimini `js/birlestir.js`'ten `require` eder. Kayda yeni alan
eklenince eski sunucu onu `sanitize` ile düşürür; yalnız site güncellenirse alan veritabanına hiç yazılmaz.

Redis anahtarları: `mk:kayit` (hash: kod -> JSON), `mk:cihaz` (hash: kod -> JSON cihaz listesi), `mk:cihaz-ad` (hash: cihaz kodu -> JSON öğrenci kodları),
`mk:yanlis:<ip>` (yanlış şifre sayacı, 10 dk), `mk:oneri` (liste: en yeni 500 öneri, JSON `{ id, lv, t, d }`), `mk:oneri-ip:<ip>` (saatte en çok 30 öneri).
Yayımlanan dosyalar `.vercelignore` ile süzülür: belgeler ve testler siteye gitmez.

## Test

`tests/sunucu.js` gerçek `api/kayit.js`'i bellekte sahte Redis ile çalıştırır (`cloudTests`).
Gerçek Vercel ve Upstash sınanmaz; yayından sonra elle denenir.
