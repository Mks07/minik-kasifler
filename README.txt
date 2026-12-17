MİNİK KAŞİFLER — Öğretmen Kılavuzu
==================================

2. ve 3. sınıf İngilizce dersi için kelime oyunu. Öğrenci koşar, zıplar, doğru kelimeyi
bulur ve okula girer. Konular MEB'in 2. ve 3. sınıf İngilizce temalarındandır:
https://tymm.meb.gov.tr/ogretim-programlari/ingilizce-dersi-temel-egitim/3 (2. sınıf)
https://tymm.meb.gov.tr/ogretim-programlari/ingilizce-dersi-temel-egitim/4 (3. sınıf)
İki sınıf aynı oyunu oynar; yalnız kelimeler, öğrenci listesi ve kayıtlar ayrıdır.
Kurulum gerektirmez.

İçindekiler: 1 Oyunu açma · 2 Girişler · 3 Oyun nasıl oynanır · 4 Tuşlar ·
5 Bölümler · 6 Ek oyunlar ve Dolabım · 7 Rapor · 8 Sınırlar ·
9 Kelime ve öğrenci değiştirme · 10 İnternette yayımlama


1) OYUNU AÇMA
-------------
- "minik-kasifler" klasöründeki index.html dosyasına çift tıklayın.
- Google Chrome ya da Microsoft Edge önerilir (sesli okuma en iyi bunlarda çalışır).
- Akıllı tahtada tam ekran için F11 tuşuna basın.
- Klasörü USB belleğe kopyalayıp başka bilgisayarda da açabilirsiniz.
  Klasördeki dosyaların yerini değiştirmeyin.
- Ses gelmezse Ayarlar'dan sesin "Açık" olduğuna ve bilgisayarın sesine bakın.
  Tarayıcılar sesi ilk tıklamadan sonra açar.


2) GİRİŞLER
-----------
Öğrenci girişi ("🎒 2. Sınıf Öğrenci Girişi" ya da "🎒 3. Sınıf Öğrenci Girişi"):
- Öğrenci adını yazar. Yalnız listedeki adlar girebilir (2. sınıf data/students2.js,
  3. sınıf data/students3.js). Aynı adlı iki öğrenci soyadının ilk harfiyle
  ayrılır ve girişte öyle yazar (ör. "ELA K"; nokta yok). Liste boş bırakılırsa
  her ad girer, ama kayıt yalnız o cihazda kalır ve rapora düşmez.
  büyük/küçük harf önemli değildir.
- Her öğrencinin yıldızları ve açılan bölümleri ayrı tutulur.
- Karakterin başının üstünde öğrencinin adı, canavarların üstünde sınıftaki öbür
  öğrencilerin adları yazar.
- Haritadaki "◀ Çıkış" ile öğrenci çıkar.

Öğretmen raporu ("🔑 Öğretmen Girişi" düğmesi):
- Kendi şifresiyle açılır ve bütün öğrencilerin ilerlemesini gösterir (bölüm 7).
- Yalnız internetteki sitede çalışır. Şifre oyun dosyalarında yazmaz:
  Vercel > Settings > Environment Variables > TEACHER_PASSWORD.

"Öğretmen" adıyla oyuna giriş (oyunu denemek için):
- Öğrenci girişinde ad yerine "Öğretmen" yazın; şifre satırı açılır. Bu şifre
  ayrıdır: Vercel'de OGRETMEN_PASSWORD.
- Can sınırsızdır, süre sınırı yoktur; bütün bölümler, dövüş seviyeleri ve
  eşyalar açıktır. İlerleme yalnız o cihazda kalır, raporda görünmez.
- Raporu açmaz. Yalnız internetteki sitede çalışır.
İki şifreyi aynı yapmayın: oyunu göstermek için birine verdiğiniz şifre raporu açmasın.


3) OYUN NASIL OYNANIR
---------------------
Her bölüm 3 aşamadır. Aşama bitince kapı açılır; öğrenci geçince kapı arkasından
kapanır ve biten aşamaya geri dönülmez.
  Aşama 1 - Kelime Eşleştirme : Sorulan kelimenin balonunu bul.
  Aşama 2 - Boşluk Doldurma   : Cümledeki boşluğa gelen kelimeyi bul.
  Aşama 3 - Harfleri Topla    : Kelimenin harflerini sırayla topla.

Seçim: Balonun ALTINDA durup zıplayın ve kafayla vurun. Üstünden atlamak ya da
yanından geçmek seçmez. Koşarak zıplayan karakter balonun içinden geçer; böylece
kaçarken yanlışlıkla can gitmez.

1. aşamadaki sorular:
  "Bul: elma"       : İngilizcesini seç (apple).
  "Resimdeki ne?"   : Resmin İngilizcesini seç.
  "Dinle ve bul"    : Okunan kelimeyi seç. Kutuya dokununca yine okunur.
                      Ses kapalıysa bu soru gelmez.
  "Find: apple"     : Türkçesini seç (9. bölümden başlayarak).

3. aşamada "elma" için öğrenci a, p, p, l, e harflerini sırayla toplar. İlk
bölümlerde kelimenin yazılışı ekranda örnek durur ("elma = apple"); sonra yalnız
Türkçesi ve resmi görünür. Puan kelime bitince verilir.

Can ve yıldız:
- Yanlış balon 1 can götürür ve doğru cevap kısa süre üstte yazar. Canavar,
  diken, ateş ve çukur da 1 can götürür.
- Canavarın üstüne zıplayıp basınca canavar gider. Sırtında mor tüp olan canavar
  ateş atar; atmadan önce turuncu parlar.
- Art arda 5 doğru cevap 1 can kazandırır (başlangıç canını aşmaz).
- Çukura düşen öğrenci yaklaşık 10 saniye önceki güvenli yerden devam eder. Her
  aşamanın ortasındaki fenerli direk de dönüş yeridir.
- 3 yıldız: hiç yanlış yok. 2 yıldız: 1 yanlış. 1 yıldız: bölümü bitirmek.
  Yıldızı yalnız yanlış balon düşürür.
- Can ya da süre biterse ceza yoktur; öğrenci biten son aşamadan devam edebilir.

Okuma desteği: Doğru cevaplar sesli okunur. Üstteki soru kutusunda 🔊 varsa kutuya
dokununca soru okunur.

Adem Hoca / Tuba Hoca: Her aşamada bir bulutun üstünde yardımcı öğretmen bekler
(2. sınıfta Adem Hoca, 3. sınıfta Tuba Hoca).
Öğrenci yanına çıkıp durursa ya da ekranda ona dokunursa ipucu ve kısa bir İngilizce
bilgi kartı açılır. Kart açıkken süre durur, can gitmez.

Bölüm sonu: Üç aşama bitince okul (AZİMLİ İLKOKULU) açılır. Öğrenci Türk bayrağına
zıplar ve okula girer. Bayrağa ne kadar yüksekten değerse o kadar puan alır.

İsteğe bağlı ödüller (hiçbiri zorunlu değildir, can götürmez):
- Tuğlalara alttan vurunca kırılır; ahşap bulutlardan gökyüzüne çıkılır. Orada
  yıldızlar ve altın balonlu bonus sorular vardır.
- Filizli yeşil tuğla: sarmaşık çıkar. Zıpla tuşunu basılı tutan tırmanır; tepede
  ek kelime soruları vardır.
- Hamburger tuğlası karakteri büyütür.

Kaldığı yerden devam: Öğrenci bir aşamayı bitirince kaydedilir. Bölümden çıkarsa,
süresi dolarsa ya da canı biterse sonra "Devam et" ya da "Baştan başla" der. Puanı
ve yanlışları sürer, canı tam olur.

Yenilikler kutusu: Oyuna yenilik eklenince öğrenci bölüme girerken kısa bir kutu
görür; "Tamam" deyince bir daha çıkmaz.

Öneri ve istek: Sorular bitince, okula girmeden önce öğrenci isterse en çok 5 cümle
yazıp öğretmene gönderir (yalnız internetteki sitede).


4) TUŞLAR
---------
Klavye:
  Yürü      : sol / sağ ok ya da A, D
  Zıpla     : Boşluk, yukarı ok ya da W (uzun basınca daha yükseğe)
  Yumruk    : F, X ya da J (yalnız dövüş oyunlarında)
  Tekme     : K ya da C (yalnız Sokak Kahramanı)
  Duraklat  : P ya da Esc
Tablet, telefon, akıllı tahta:
  ◀ ▶ yürür, ▲ zıplar, 👊 vurur, 🦶 tekme atar (Sokak Kahramanı), ❚❚ duraklatır.
  Ayarlar > "Dokunmatik butonları göster" ile gizlenebilir.
Telefonda oyun hep yatay görünür; telefonu yan çevirin.
Ayarlar'da ayrıca Ses, Müzik ve Efektler açılıp kapatılır.


5) BÖLÜMLER
-----------
6 tema, 17 bölüm vardır. Her temada 2 bölüm, ilk 5 temada ayrıca bir "⭐ Zor" bölüm:
   1-2, Z1   Okulumuz (School Life): okuldaki kişiler ve yerler; günler
   3-4, Z2   Sınıfımız (Classroom Life): eşyalar; renkler ve sayılar
   5-6, Z3   Ben (Personal Life): vücut, hediyeler; kıyafetler, hava
   7-8, Z4   Ailem (Family Life): aile; kişileri anlatma
   9-10, Z5  Evimiz ve Hayvanlar (Homes and Houses): ev; hayvanlar
   11-12     Yiyecekler (Life in the City and the World)
- En az 1 yıldız alınca sonraki bölüm açılır. Zor bölüm temanın 2. bölümünden
  sonra gelir ve geçilmeden sonraki tema açılmaz.
- Her bölüm önce kendi kelimelerini sorar; zor bölüm temanın hepsini sorar. Önceki
  bölümlerde yanlış yapılan kelimeler 🔁 işaretiyle yeniden gelir.
- Zorluk azar azar artar: kelime sayısı 4'ten 8'e, boşluk 2'den 4'e, harfleri
  toplanan kelime 2'den 4'e çıkar; canavarlar hızlanır.
- Süre (üç aşama birlikte): 1-4. bölüm 5 dakika, 5. bölüm 9 dakika, sonra her
  bölümde 1 dakika fazla (12. bölüm 16 dakika).
- Can: 1-4. bölüm 10, 5-10. bölüm 15, 11-12. bölüm 20.
- Zor bölümün süresi ve canı, kendinden sonraki bölümünkidir.
- Her bölümün manzarası, havası ve müziği farklıdır.


6) EK OYUNLAR VE DOLABIM
------------------------
Üçü de haritadaki düğmelerle açılır.

👊 Kelime Canavarı (10 seviye):
- Üstte Türkçesi yazan kelimenin harfleri sırayla toplanır. Yeşil ✓ harfler
  kelimededir; kırmızı ✗ harfler değildir, çarparsa can götürür.
- Sırayı bozan ilk seferde uyarılır, sonra can kaybeder. 👊 kırmızı harfi kırar,
  canavarı kısa süre sersemletir.
- 1. seviye 4 kelimedir, her seviyede 1 artar (10. seviye 13). İlk 5 seviyede
  kelimenin yazılışı örnek durur. 15 can vardır.

🥋 Sokak Kahramanı (4 yer):
  Sokak  : "Find the one with a hat!" Doğru kişiyi kıyafetinden bul.
  Park   : "He is tall. He has got big ears." Görünüşünden bul.
  Market : "Can I have some milk, please?" Doğru yiyeceği al, can kazan.
  Patron : "I can jump!" derse korun, "I can't jump!" derse vur.
- 15 can vardır. Can biterse bulunduğu yerden devam eder.
- 👊 yumruk ve 🦶 tekme düğmeleri: art arda basınca seri vurur; rakipler de vurur, tekme yere düşürür.

🎒 Dolabım:
- Toplam yıldız arttıkça kıyafet ve evcil hayvan açılır. Yıldız harcanmaz.
     2 kasket        16 köpek       35 pelerin
     4 atkı          19 şapka       40 papağan
     7 kedi          23 taç         46 sihirbaz şapkası
    10 gözlük        27 tavşan      51 altın pelerin
    13 sırt çantası  31 bot
  51 yıldız, 17 bölümün hepsinde 3 yıldız demektir.
- Kıyafet yalnız süstür. Evcil hayvan bölümde bir kez, ilk yanlıştan sonra doğru
  balonu gösterir.


7) RAPOR
--------
"🔑 Öğretmen Girişi" ile açılır; hangi cihazdan bakarsanız bakın herkesi gösterir.
- Sütunlar: bitirdiği bölüm, yıldız, puan, deneme, yanlış, çukura düşme, zorlandığı
  kelimeler, Kelime Canavarı, Sokak Kahramanı, son oynama, cihaz ve her bölümün yıldızı.
- "Zorlandığı kelimeler": en çok yanlış yaptığı 5 kelime. 🔁 henüz doğru bilinmedi demektir.
- "⬇ Excel (CSV)": raporu Excel dosyası olarak indirir.
- "Sıfırla": o öğrencinin ilerlemesini siler. "Bütün ilerlemeleri sıfırla": herkesi
  bütün cihazlarda sıfırlar, geri alınamaz; önce Excel dosyasını indirin.
- "Cihazları sil": öğrencinin cihaz hakkını yeniler, ilerlemesini silmez.
- "💬 Öneriler" sekmesi öğrencilerin yazdıklarını gösterir. Orada zor bölümler
  13-17 numarasıyla geçer (13 = Z1 ... 17 = Z5).


8) SINIRLAR
-----------
- Günlük süre: Her öğrenci günde en çok 1,5 saat oynar (cihazları toplanır; dövüşler
  de sayılır). 5 dakika kala uyarı çıkar, süre dolunca o gün yeniden giremez.
- Cihaz (internetteki sitede): Bir ad en çok 2 cihazdan, bir cihaz en çok 2 adla
  girebilir. Takılan öğrenci için raporda "Cihazları sil"e basın; cihazda 2 ad
  dolduysa o cihazı kullanan öbür öğrencinin satırındakine basın. Başka tarayıcı
  açmak ya da tarayıcı verilerini silmek yeni cihaz sayılır. Ortak okul
  bilgisayarında bu sınır 3. öğrenciyi durdurur.
- İnternet kesilirse oyun cihaza kaydeder, sonra gönderir. index.html çift
  tıklanarak açılırsa kayıt yalnız o bilgisayarda kalır.


9) KELİME VE ÖĞRENCİ DEĞİŞTİRME
-------------------------------
Dosyaları Not Defteri ile açın ve "UTF-8" olarak kaydedin (yoksa ç, ğ, ı, ö, ş, ü bozulur).

Öğrenci (2. sınıf data/students2.js, 3. sınıf data/students3.js): Adı büyük harfle listeye ekleyin, türünü ("kiz" /
"erkek") de yazın. Aynı adı iki kez yazmayın. Oynamaya başlamış öğrencinin adını
değiştirmeyin: ilerlemesi o ada bağlıdır.

Kelime (2. sınıf data/words2.js, 3. sınıf data/words3.js): İlgili temaya satır ekleyin. Örnek:
      { b: 1, en: "apple", tr: "elma", emoji: "🍎" },
- b: kelimenin önce sorulacağı bölüm (temanın 1. ya da 2. bölümü).
- en en çok 12, tr en çok 14 harf; küçük harfle (gün adları hariç).
- Aynı temada aynı kelime iki kez olmasın. Satır sonundaki virgülü unutmayın.
- emoji isteğe bağlıdır. Resmi tek başına anlaşılmıyorsa  resimYok: true  ekleyin.
- Harfleri Topla ve Kelime Canavarı 3-6 harfli kelimeleri kullanır.
- Tema id'lerini ve sıralarını DEĞİŞTİRMEYİN.

Cümle (data/sentences2.js, data/sentences3.js): Örnek:
      { s: "Flowers grow in the ___.", a: "garden", tr: "Çiçekler bahçede büyür." },
- Boşluk ___ (üç alt çizgi). a, o temanın kelimesiyle harfi harfine aynı olmalı.
- Boşluğa o temanın başka hiçbir kelimesi uymamalı.

Değişiklikten sonra tarayıcıda F5'e basın. Oyun açılmazsa büyük olasılıkla bir virgül
ya da tırnak eksiktir.


10) İNTERNETTE YAYIMLAMA
------------------------
Bu oyunun kendi deposu, sitesi ve veritabanı olur; başka oyununkini kullanmayın.

 1. GitHub: github.com > New repository. Ad: minik-kasifler. "Private" seçin
    (klasörde öğrenci adları vardır). Oyun klasöründeki her şeyi bu depoya yükleyin.
 2. Vercel: vercel.com > Add New > Project > bu depoyu seçin. Framework: "Other".
    Ayarlara dokunmadan Deploy'a basın.
 3. Veritabanı: Vercel projesinde Storage > Upstash (Redis) > ücretsiz planla YENİ
    bir veritabanı açın ve bu projeye bağlayın. Bağlantı bilgileri kendiliğinden gelir.
 4. Şifreler: Settings > Environment Variables. İkisini de "Production" ve
    "Sensitive" olarak ekleyin:
       TEACHER_PASSWORD    rapor şifresi
       OGRETMEN_PASSWORD   "Öğretmen" adıyla oyuna giriş şifresi
    En çok 40 karakter, zor tahmin edilir ve birbirinden farklı olsun. Büyük/küçük
    harf fark etmez. Şifreleri dosyalara yazmayın.
 5. Yeniden yayımlama: Deployments > en üstteki satır > ⋯ > Redeploy. Veritabanı ve
    şifreler ancak bundan sonra çalışır.
 6. Deneme: Siteyi açın. Önce "Öğretmen" adıyla bir bölüm oynayın. Sonra bir öğrenci
    adıyla girip bir aşama bitirin ve rapordan bakın: öğrencinin satırı dolu olmalı.

Sonraki değişiklikler: dosyayı depoda güncelleyince site birkaç dakikada yenilenir.
Oyun dosyalarını ve api klasörünü hep birlikte gönderin.

Gizlilik: Oyun öğrenci listesini tarayıcıya yükler; site adresini bilen biri adları
görebilir. Adresi yalnız sınıfınızla paylaşın, gerekmiyorsa listeye soyadı yazmayın. Veritabanına
ad değil kod yazılır.

Hata olursa:
  "Sunucu ayarı eksik ..." : 3. ve 4. adımı denetleyin, sonra Redeploy yapın.
  "Çok fazla yanlış deneme": 10 dakika bekleyin.
