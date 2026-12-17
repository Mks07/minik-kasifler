# Test çıktısını değerlendirir: perl degerlendir.pl <test|ses> sonuc.txt
# Başarısızsa nedenleri yazar ve 1 ile çıkar.
use strict;
my ($mode, $file) = @ARGV;
open(my $h, '<', $file) or die "dosya yok: $file\n";
my @l = <$h>;
close $h;
s/\r?\n$// for @l;
my $all = join("\n", @l);
$all =~ s/&gt;/>/g;
my @bad;
# ($$) prototipi sart: yoksa basarisiz regex bos liste dondurur ve denetim hep gecer
sub need($$) { my ($ok, $why) = @_; push @bad, $why unless $ok; }

need($all !~ /HATA|ISTISNA/, "HATA ya da ISTISNA satırı var");
need($all =~ /^konsol hatalari: 0\s*$/m, "konsol hatası var ya da test yarıda kaldı");

if ($mode eq 'test') {
  my $ok = () = $all =~ /^B\d+: ok /mg;
  need($ok == 17, "harita testi: $ok/17");
  my ($lives) = $all =~ /^can sabiti: (\d+)/m;
  need(defined $lives, "can sabiti satırı yok");
  $lives = -1 unless defined $lives;
  while ($all =~ /gok\[([^\]]*)\]/g) {
    my $g = $1;
    while ($g =~ /(\d+)\/(\d+)/g) { need($1 == $2 && $2 > 0, "gökyüzüne ulaşılamıyor: $g"); }
  }
  my $icerik = () = $all =~ /^icerik (?!bolumler)\w+: ok/mg;
  need($icerik == 6, "içerik testi: $icerik/6 tema");
  need($all =~ /^bulut kod: ayri=true harf=true adsiz=true on ek=true sinifsiz=true hoca=true,true,true,false,false,false\s*$/m, "öğrenci kodları (hep 2. sınıf, şifreli ad yalnız Öğretmen)");
  need($all =~ m{^dokunmatik ziplama: ilk=true ikinci=true birakinca=false/false ucuncu=true iki parmak=true/true biri kalkinca=true hepsi=false\s*$}m, "dokunmatik zıplama (takılı parmak)");
  need($all =~ m{^dur ve zipla: duran=true/false yavas=true/false kosan=false/true\s*$}m, "dur ve zıpla (koşarak zıplayan balona vurmaz)");
  need($all =~ /^birlestir: 3,3,2,700,7,3,6,7 /m && $all =~ /^bozuk veri: 41,3,1,1000000,0, /m, "kayıt birleştirme");
  need($all =~ /^sunucu: dbsiz=503 listedisi=404 baska sinif=404 iki cihaz=7\/3 silinemez=0\/3 rapor=200\/1 yanlis=401 dosyadaki sifre=401 tanimsiz=503\/sifre-tanimsiz 503 sifresiz sifirla=401 sifirla=1 eski geri gelmez=0\/1 yeni=1 liste disi kayit=gizli\/true anahtar=true cok deneme=429 buyuk=400/m, "ortak kayıt sunucusu");
  need($all =~ /^istemci: ilk=\d+ baska cihazdan=4\/5 cevrimdisi=bekliyor\/1\/5 sonra=0 sunucuda=5\/4 yanlis sifre=admin rapor=report\/true satir=4 \/ 17 sifirlandi=0 \/ 17\/1 internetsiz rapor=admin\/true/m, "ortak kayıt istemcisi");
  need($all =~ m{^cihaz sunucu: bir=200 iki=200 ayni=200 ucuncu=403/cihaz-sinir ucuncu sync=403 kodsuz sync=200 bozuk=400 listedisi=404 ikinci ad=200 ucuncu ad=403/ad-sinir/true ucuncu ad sync=403 raporda=2/Windows · Edgeb/2 adlar=2/2 sifresiz sil=401 sil=200 cihazda kalan=1/true ad acildi=200 sonra=200\s*$}m, "cihaz sınırı sunucusu");
  need($all =~ m{^cihaz istemci: dolu=student/true sutun=📱 2/2/2 silindi=true giris=map kayitli=1/true/true cihaz adlari=2 ucuncu ad=student/true ayrica=true\s*$}m, "cihaz sınırı istemcisi");
  need($all =~ /^toplu sifirlama: sifresiz=401 vazgecince=2\/9 kayit=true kirli=0 cihaz=1 ekran=report eski cihaz=1\s*$/m, "toplu sıfırlama");
  need($all =~ m{^gunluk birlestir: 900/600/0 }m, "günlük süre birleştirme");
  need($all =~ m{^yanlis kelime: kayit=1/1/1 ayni denemede=1 tekrar=1/true hedef=(\d+)/\1 balonda=true hud=true dogru=0/1 sonra=0 dusme=2/2 durum=gameOver rapor=↓2/true/2 eski=\{\}/\{\}/0/true\s*$}m, "yanlış kelime tekrarı ve düşme sayısı");
  need($all =~ m{^yanlis birlestir: cat=2/0 dog=true dusme=5/1 ters=true eskiyle=1/2 sinir=30/20 bozuk=0\s*$}m, "yanlış kelime ve düşme birleştirme");
  need($all =~ m{^hoca sunucu: hoca yanlis=401 hoca=200 ogretmen sifresiyle=401 listedisi=404 bos=400 oneri=200 raporda=1/3\s*$}m, "Adem Hoca ve öneri sunucusu");
  # Liste boşken kart yok; uydurma listede başka sınıfın satırı (sinif: [4]) gösterilmez ve "en yeni" sayılmaz
  need($all =~ m{^yenilikler: veri=\d+/true/true bos=playing harita=map/true bolumde=news/news/2 sure durdu=true tamam=playing/null/2 tekrar=playing baska=news yeni=news/1/true\s*$}m, "Yenilikler kartı (bölüme girince)");
  need($all =~ m{^hoca istemci: eski ad=false/student/true sifre satiri=true yanlis=student/true giris=map/true kilitli=0/17 yenilik=news/1 sinif=2 can=Infinity/true dusme=playing/Infinity oneri ekrani=feedback/feedback/true alti cumle=feedback/true gonderince=playing/true sunucuda=2/0 rapor sekmesi=2/Öğretmen/true\s*$}m, "Öğretmen girişi ve öneri sekmesi");
  need(index("\n$all\n", "\n" . q~devam: ilk=playing bitmeden=false/false kayit=1/1/0/true/20 sonraki yanlis=2 rozet=▶ 2. aşama sor=devamSor/devam/▶ 2. aşamadan devam et/false vazgec=map/true devam=playing/1/true/true can=true yanlis=2 puan=true sure=true canavar=0/true geride=false/false/0/2/null/false kontrol sessiz=true iki=2 oyun bitti=gameOver/▶ 3. aşamadan devam et/true rapor=0,0>1,3 e/r=3/3 surdu=2/true/true/3/true~) >= 0, "kaldığı yerden devam");
  need(index("\n$all\n", "\n" . q~devam sonu: uc=3/false/true rozet=▶ Okul dan=▶ Okuldan devam et kapi=true okul=true/true kazandi=1,3>2,3 yildiz=1 silindi=true/0 bastan=0/false/0/0 yeniden=0/false cikis=true~) >= 0, "devam: okul, bitirme, baştan başlama");
  need(index("\n$all\n", "\n" . q~devam birlestir: sonraki=true silme=true ayri=true eski={} alansiz=true bozuk={"3":{"p":3,"e":0,"r":0,"s":0,"z":86400,"t":"2026-01-01T10:00:00.000Z"}} sifirlama={}~) >= 0, "devam kaydının birleştirilmesi");
  need(index("\n$all\n", "\n" . q~devam sunucu: 200 0/2/500~) >= 0, "devam kaydı sunucuda");
  need($all =~ m{^soru turleri: ok resim=true dinle=true en2tr=true tr2en=true harf=2,2,4,3,3,4,3,3,4,3,4,4,4,4,4,4,4 grup=60/60/60 resimli bolum=1[67] .* art arda=0\s*$}m, "soru türleri ve bölümün kelime grubu");
  need($all =~ m{^dinle sorusu: okundu=true dokun=true sirayla=true ses kapaninca=tr2en/true ses yokken dinle=0\s*$}m, "dinle sorusu");
  # cift harf: apple ve egg; eş harflerin ilki ya da sonuncusu önce seçilince de 8 vuruşta biter, can ve hata değişmez
  need($all =~ m{^harf topla: kutu=true/true/Kelime 1/3 yanlis=-1/1/true ara=0/0 bitti=100/1/1 okundu=true sirada=1 sonraki=Kelime 2/3 dokun=true cift harf=apple\+egg/8/true/true/0/0 son=apple\+egg/8/true/true/0/0\s*$}m, "harfleri topla");
  # Her bölümde temanın uzunluk sınırına uyan her kelimesi sorulabilir; balonlar üst üste gelmez
  need($all =~ m{^harf sigar: ok kelime=(\d+) sorulmayan uzun=\d+ en az celdirici=([1-9]) }m && $1 > 250, "Harfleri Topla: kelime + çeldirici balonlara sığar");
  need($all =~ m{^konusma yok: ok ayar=false/false/false veri=undefined\s*$}m, "telaffuz ve konuşma aşaması kapalı olmalı");
  need($all =~ m{^kapi kapanir: once=34 canavar=34 gecis=34 geri=34 dusus=34 devam=34 yol=34 hayvan=34 sarmasik=17\s*$}m, "geçilen kapı arkadan kapanır");
  need($all =~ m{^harf yeri: true/true ust uste=0\s*$}m, "Harfleri Topla: sonraki kelimede balonlar üst üste");
  need($all =~ m{^sokak: anlatim=fightIntro/true/true basla=fight/15/13/6511 tur=ok/40 yanlis1=15/1/true/true/true yanlis2=14/2 uzak=2/3 dogru=3/1/1/0 para=4 kacan=0 saldiri=1/0 tekme butonu=true/true hareket=yumruk1,yumruk2,yumruk3 tekme1,tekme2,tekme3 yumruk1\+tekme1 havaTekme havaYumruk ucan kaldir=yumruk3>ucus/true>(?:dur|bekle)/false/2 yere=1/true/true birlikte=1/2 yeniden=fight/0/15 kaybetti=fightEnd/gameover market=market/10/18/true/true al=11/13/1 sira=1 patron=true/9 hamle=1,0,1,0,0,1 cant=true/3 devam=fight/1/18/7/15/true oyna=win/true son=fightEnd/levelend kayit=\{"k":4,"y":3\} birlestir=\{"k":4,"y":3\}\{"k":4,"y":0\}\{"k":0,"y":0\}\s*$}m, "Sokak Kahramanı");
  need($all =~ m{^sokak oyuncu: \d+ sn \(kisim sonlari \d+,\d+,\d+\), can -[0-9], }m, "Sokak Kahramanı: basit oyuncu");
  need($all =~ m{^sokak sonrasi canavar: fight/0/0 tekme butonu=false\s*$}m, "Sokak Kahramanı'ndan sonra Kelime Canavarı");
  need($all =~ m{^kelime canavari: buton=true secim=fightSelect/10/9 kilitli=map anlatim=fightIntro/fightintro/4/15 bekler=true dovus=fight/0 can=15 hedef=4/4 yumruk butonu=true sakin=0 yumruk=true/true/true/0 uzak=true kirar=0/1 yesil=2/15 uyari=0/1/15/true/0/1 sirasiz=15/14/0 kirmizi=13/1 kelime=25/1/null/5 okundu=1 kazandi=win/4 son=fightEnd/levelend/true ogrenilen=4 buton=true kayit=\{"1":3\} tekrar=fight/0/true sonraki=fight/1/5 duraklat=paused/pause devam=fight kaybetti=fightEnd/gameover/true harita=map yumruk butonu=true acik=2\s*$}m, "Kelime Canavarı dövüşü");
  need($all =~ m{^kelime canavari seviye: hedef=4,5,6,7,8,9,10,11,12,13 en uzun=4,4,4,4,5,5,5,6,6,6 ornek=5 manzara=10 sorun=yok kayit=10/true birlestir=\{"1":2,"2":3,"3":1\} sinir=\{"1":3\} eski=\{\}\s*$}m, "Kelime Canavarı seviyeleri");
  need($all =~ m{^kelime canavari hoca: fightSelect/10/Infinity/Infinity yildiz,puan=3,0,3,0\s*$}m, "Öğretmen: bütün dövüş seviyeleri açık, can sınırsız");

  need($all =~ m{^gunluk sure: dolu giris=student/true harita=map/true uyari=true bitince=login/student/true saniye=\d+ sayac=5400\s*$}m, "günlük süre sınırı");
  need($all =~ m{^okuma destegi: hedef=true/true dokunma=auto/none tik=true resim=0 bosluk=true ipucu=false/0 ses kapali=0/false yok=false/0\s*$}m, "okuma desteği");
  my $ib = () = $all =~ /^icerik bolumler: ok/mg;
  need($ib == 1, "bölümlerde yeterli soru yok");
  # LIVES_MID_FROM. bölümden LIVES_MID, LIVES_LATE_FROM. bölümden LIVES_LATE can
  my ($late, $from, $mid, $midfrom) = $all =~ /^can gec: (\d+) (\d+) orta: (\d+) (\d+)/m;
  need(defined $mid, "can gec satırı yok");
  $late = -1 unless defined $late; $from = 99 unless defined $from;
  $mid = -1 unless defined $mid; $midfrom = 99 unless defined $midfrom;
  # 17 bölüm: 12 normal (B1..B12) ve tema 1-5'in zor bölümü (BZ1..BZ5); zor bölüm k, sonraki normal bölümün (2k+1) canını alır
  my $oy = 0;
  while ($all =~ /^oyna B(Z?)(\d+): son=levelEnd yanlis=0 kafaVurulamayan=0 .*zaman durdu=true can=(\d+)\s*$/mg) {
    my $id = $1 ? 2 * $2 + 1 : $2;
    $oy++ if $3 == ($id >= $from ? $late : $id >= $midfrom ? $mid : $lives);
  }
  need($oy == 17, "baştan sona oynama: $oy/17");
  # 3. sınıf (ucuncuSinifTests): içerik, 17 bölümün oynanması, giriş, ayrı kayıt ve sunucu kodu
  my $i3 = () = $all =~ /^3\.sinif icerik (?!bolumler)\w+: ok/mg;
  need($i3 == 6, "3. sınıf içerik testi: $i3/6 tema");
  need($all =~ /^3\.sinif icerik bolumler: ok/m, "3. sınıf bölümlerinde yeterli soru yok");
  my $o3 = () = $all =~ /^3\.sinif oyna B(Z?)\d+: son=levelEnd yanlis=0 kafaVurulamayan=0 .*zaman durdu=true can=\d+\s*$/mg;
  need($o3 == 17, "3. sınıf baştan sona oynama: $o3/17");
  need($all =~ m{^3\. sinif: veri=3/3\. Sınıf/6/17/g3school ayri bolum=true ikinci=g2school liste=2,3 giris=student/🎒 3\. Sınıf Öğrenci Girişi/false listedisi=student/true liste=\d+/0/true/0/0/true/true harita=map sinif=3 tema=g3school kart=17 ad=true anahtar=true/true kod=3-/2- hoca kodu=true okul=AZİMLİ İLKOKULU hoca=Tuba Hoca/Adem Hoca cikis=menu sinif=2 tema=g2school\s*$}m, "3. sınıf girişi, kaydı ve sunucu kodu ya da data/students3.js (tekrar, büyük harf, tür, canavar adları)");
  need($all =~ m{^bolume gore can: B4=$lives/true B5=$mid/true B10=$mid/true B11=$late/true B12=$late/true BZ1=$lives/true BZ2=$mid/true BZ5=$late/true\s*$}m && "$lives $mid $late" eq "10 15 20", "5+ bölümde 15, 11+ bölümde 20 can");
  need($all =~ m{^dusunce donus: sutun=1[2-6] can=-1 geri=10\.\d yerinde=true spawn=false kirik=-1/true/true canavar=true eskisi yok=true kapi=-1/true/true\s*$}m, "çukura düşünce güvenli yerden dönüş");
  need($all =~ m{^kontrol noktasi: bolum=17/17 gok=0 zayif=0 diken=0 kenar=0 disarda=0 gecince=false/true spawn=true dusus=-1/true ileri=true asama=1/true ikinci=true/true\s*$}m, "kontrol noktası");
  need($all =~ m{^can kazanma: dort=0 yanlis=-1 sifirdan4=-1 bes=0 yazi=true tavan=(\d+)/\1 seri=0 asama=\d\s*$}m, "art arda doğru cevapla can kazanma");
  need($all =~ /^sifre: oyunda=false dosyadan=admin\/true bos=admin/m, "öğretmen şifresi");
  need($all =~ m{^durakta cikis: playing paused/pause menu/menu kullanici=\S* kayit=true hud=false duraklat=false}m, "duraklat ekranında çıkış");
  need($all =~ m{^siniflar: list=2,3 get=2,2,2,2 eski dugme=0 eski veri=0\s*$}m, "sınıflar (Grades 2 ve 3; eski sınıf düğmesi ya da verisi yok)");
  need($all =~ m{^giris basligi: 🎒 2\. Sınıf Öğrenci Girişi / 🎒 2\. Sınıf Öğrenci Girişi / Minik Kaşifler\s*$}m, "giriş başlığı");
  need($all =~ /^kayitsiz: student,student,student,student etiket=Adını yaz:/m && $all =~ /^giris: map ad=true bolum=17 kart=17\s*$/m && $all =~ m{^acilan=1 tekrar: map acilan=2 kullanici=1 anahtar=true/0\s*$}m, "giriş ya da kaydı");
  need($all =~ /^okul adi: AZİMLİ İLKOKULU\s*$/m, "okul adı");
  need($all =~ /^hepsi girer: (\d+) ogrenci=\1\s*$/m && $1 > 0, "listedeki her öğrenci girebilmeli");
  need($all =~ m{^ogrenci listesi: sayi=\d+ tekrar=0 bicim=true turu yazilmamis=0 fazla=0 canavar=true uydurma=true\s*$}m, "data/students2.js (tekrar, büyük harf, tür, canavar adları) ya da testte gerçek ad");
  need($all =~ m{^rapor: (\d+)/17 \(\1/17\) sutun esit=true telaffuz/konusma=false canavar/sokak=true\s*$}m && $all =~ /^csv: satir=\d+ sutun=50 esit=true telaffuz\/konusma=false zor=true ad=true\s*$/m && $all =~ /^silinince: 0 /m, "rapor ve CSV");
  need($all =~ /^ogretmen: ok ceviri=24 aralik=(\d+) sayi=(?:3,){16}3\s*$/m && $1 >= 5 && $all =~ /^kart acilmayan bolum: 0 baslik=Adem Hoca\s*$/m, "Adem Hoca yerleşimi ya da ipuçları");
  need($all =~ /^ogretmen karti: playing altindan=playing\/true kosarken=playing cikinca=teacher\/teacher ayak=true sure durdu=true metin=true ceviri=true clue=false ustundeyken=playing yeniden=teacher dokununca=teacher bosluk=playing can=0 puan=0/m, "Adem Hoca kartı");
  need($all =~ /^ekran: menu=true 844x390 olcek=0\.722 orta=480,270 giris=false ogretmen=false donus=true bilgisayar=false/m, "yatay ekran");
  need($all =~ /^tugla alttan: 2 \(2 beklenir\), iki karo arasi: 2 \(2\), ustten: 3 \(3\), bos ziplama: 3 /m, "tuğla kırma");
  need($all =~ /^yandan: 3 \(3\)/m && $all =~ /^yeniden kurulum: 3 \(3\)/m, "tuğla: yandan / yeniden kurulum");
  need($all =~ /^kilitliyken okul: state=playing entering=false/m, "kilitli okula girildi");
  need($all =~ /^hamburger: buyuk=true kutu=28x35 yerde=true ayak=468 \(468\) karo=\.\s*$/m, "hamburger büyütmüyor");
  need($all =~ /^kuculme: buyuk=false kutu=24x30 ayak=468/m, "küçülme");
  need($all =~ /hasar buyuk=false can=4/ && $all =~ /dusme buyuk=false can=3/, "can kaybında küçülme");
  need($all =~ /^yildiz: \+10 /m, "yıldız puanı");
  need($all =~ /^bonus sayisi: 3 /m && $all =~ /^bonus dogru: \+200 \(200\) can degisimi=0/m && $all =~ /^bonus yanlis: \+0 \(0\) can degisimi=0 kapandi=true hata=0/m && $all =~ /^sonda bonus: \+200/m, "bonus sorusu");
  need($all =~ /^bayrak yerden: 100\/levelEnd\/true \(100\) ziplayarak: [45]00\/levelEnd\/true/m, "bayrak puanı");
  need($all =~ /^kilitliyken bayrak: puan=0 giris=false/m, "kilitliyken bayrak puanı");
  need($all =~ /^avatar: cizilen=90 /m, "avatar");
  need($all =~ m{^sarmasik: tuglasiz=hidden/true vurunca=growing buyudu=grown kosarken=false asili=true birakti=true/grown tepe=arrived ayakta=true kelime=[78] hud=true hedefte=0 dogru=\+100/1 yanlis=\+0/2 can=0 hata=0 bitti=true/[67] kalan=0 asama=0/0 dusunce=fallen/true can=0 tekrar=fallen/true hasar=true yeniden=hidden/0 buyuk=arrived bolum=17/17 orta=[\d,]+\s*$}m, "sarmaşık");
  need($all =~ m{^ates: bolum=17/17 ilk bolum=([1-9]\d*) parlama=true atis=([1-9]\d*) yon=true ses=([1-9]\d*) hasar=true korumali=false/true duvar=true/true dost=0/([1-9]\d*)\s*$}m, "ateş atan canavarlar");
  # Haritadaki sıra 1,2,Z1,3,4,Z2,...; süre bölüm numarasına göre, zor bölüm sonraki normal bölümün süresini alır
  need($all =~ m{^zorluk: bolum=17 zor=5 sira=1,2,Z1,3,4,Z2,5,6,Z3,7,8,Z4,9,10,Z5,11,12 genislik=(\d+)\.\.(\d+) kelime=4\.\.8 doldurma=2\.\.4 harf=2\.\.4 uzunluk=4\.\.6 celdirici=0\.\.2 hiz=0\.5\.\.1\.1 pay=0\.15\.\.0\.4 bekleme=4\.\.2\.2 sure=5,5,5,5,5,9,9,10,11,11,12,13,13,14,15,15,16 sahne=8 parca=17 kelimeler=4,4,5,4,5,6,6,6,7,6,7,7,7,7,9,8,8 harfler=2,2,4,3,3,4,3,3,4,3,4,4,4,4,4,4,4\s*$}m && $2 > $1, "zorluk eğrisi");
  need($all =~ m{^zor bolum: eski=1110/111110 2 gecince=01 yeni=1>2>Z1>3 acilan=2,2,3 z1 sonra=100 z5=1/10>11 kayit=2,2,3,3 kart=17/5/⭐ acik=1,2,⭐\s*$}m, "zor bölümler (kilit, ilerleme, harita)");
  # Görsel efektler (js/efekt.js; efektTests): 8 sahnede hava bütçe içinde (hava <= 36, ön plan <= 10),
  # duraklatınca donar, seri yazıları sırayla, titreme yalnız seri >= 3 ve <= 2 px (kamera değişmez), konfeti <= 80,
  # yanlışta yalnız duman, ayar kapalıyken hava 0, efekt açık / kapalı aynı girdiyle 300 karede oyuncu kutusu ve hızı eşit
  need($all =~ m{^efekt: sahne=8 (?:\w+=\d+(?:\+\d+)?,){7}\w+=\d+(?:\+\d+)? butce=true duraklat=paused/true/true/true seri=-,Güzel!,Harika!,Süper!,Mükemmel! sonra=-,Güzel! titreme=00111/0 sarsinti=true kamera=true yanlis=duman7/yazi0/titreme0 konfeti=(\d+)/true oyunda en cok=\d+ ayar=true/true fizik=true efekt=true/true\s*$}m && $1 <= 80, "görsel efektler");
  # Canlandırma (World._animDurum; animTests): iniş ezilmesi, koşu tozu (<= 6), 2,5 sn kırpma, 6 sn el sallama, okulda dans
  need($all =~ m{^canlandirma: inis=true/0\.\d+ sonra=1 toz=[1-6]/true kirpma=true\@\d+\.\d salla=true\@\d+\.\d dans=true/[01]\.\d\d evre=flag>walk>dance>in>close son=levelEnd\s*$}m, "karakter canlandırması");
  # Kıyafet (js/kiyafet.js; kiyafetTests): katalog sırası ve yıldızı, yuva kuralları, varsayılan boş, 10 eşya iki gövdede 8 duruşta çizilir
  # (hata=tuval hatası/yarıda kalan çizim), çıkarınca çizim eski hâline döner, aynı tohumla 300 kare aynı
  need($all =~ m{^kiyafet: katalog=14/true yuva=true varsayilan=true/true hepsi=true ciz=10/10 govde=2 arka=true hata=0/0 etiket=true geri=true fizik=true\s*$}m, "kıyafetler");
  # Evcil hayvan (js/hayvan.js; hayvanTests): takip, durma, platform, sarmaşık, düşme, okul; yardım üç aşamada testin kendi bulduğu balonu gösterir,
  # ikinci yanlışta yok, gökyüzü / sarmaşıkta askıda, can bitince yok; hayvan varken oyuncu, can, puan, süre, hata aynı
  need($all =~ m{^hayvan: tur=4/4 takip=true durunca=true platform=true tirman=true dusunce=true okul=true/levelEnd sevinc=true uzgun=true bonus=true/true yardim=1/1/1 bitis=true ikinci=false uzak=true askida=true/true olum=true duraklat=true fizik=true kural=true\s*$}m, "evcil hayvan");
  # Dolabım (js/birlestir.js dolap, js/game.js dolap*, js/ui.js showDolap; dolapTests, dolapServerTest)
  need($all =~ m{^dolap birlestir: katalog=14/true sonraki=true ters=true bosaltma=true esit=true alansiz=true epoch=true bozuk=true saat=true\s*$}m, "Dolabım kaydı ve birleştirme");
  need($all =~ m{^dolap ekran: dugme=true kart=14 kilitli=14/0 kilit yazisi=true kilitli tik=true/true tak=true cikar=true ayni yuva=true okundu=true onizleme=true kapat=map/map\s*$}m, "Dolabım ekranı (kilit, takma, çıkarma, okuma)");
  need($all =~ m{^dolap giris: cikista=true baska=true geri=true kilitli kayit=true bolumde=true/true\s*$}m, "Dolabım seçimi öğrenciye özel değil ya da bölümde yok");
  need($all =~ m{^dolap sonu: yeni=cat tekrar=0 iki=2 canavar=0 en cok=2 sigar=true/true\s*$}m, "bölüm sonunda yeni eşya bildirimi");
  need($all =~ m{^dolap sunucu: iki cihaz=true eski istemci=true eski sunucu=true sifirla=true haritada=true oyunda=true dolapta=true hoca=14/true\s*$}m, "Dolabım seçimi ortak kayıtta");
  need($all =~ m{^dovuste hayvan: kur=0 ciz=0 run=true\s*$}m, "Kelime Canavarı dövüşünde evcil hayvan");
  # 17 bölüm hayvan ve kıyafetle: sonunda hayvan hâlâ var (hata veren hayvan kaldırılır), can sayısı hayvansız turla aynı
  my ($oyh, %tur) = (0);
  while ($all =~ m{^oyna hayvan B(Z?)(\d+): son=levelEnd yanlis=0 kafaVurulamayan=0 .*zaman durdu=true can=(\d+) hayvan=(cat|dog|rabbit|parrot)/true\s*$}mg) {
    my $id = $1 ? 2 * $2 + 1 : $2;
    if ($3 == ($id >= $from ? $late : $id >= $midfrom ? $mid : $lives)) { $oyh++; $tur{$4} = 1; }
  }
  need($oyh == 17 && keys(%tur) == 4, "evcil hayvanla baştan sona: $oyh/17");
  # Bölüm sonu kutlaması (levelEndFxTests): yıldız düşüşü yıldız sesiyle aynı an (Sound.starDelay), 12 kelimede son kart 4.1s, havai fişek, dokununca atlama; Efektler kapalıyken yok
  need($all =~ m{^bolum sonu: fx=true yildiz=3 gecikme=[\d.]+/[\d.]+ uyum=true kart=12/4\.1s fisek=true/true durum=levelEnd atla=true/0 tuval=true/false kapali=false/0/0 ayar satiri=true tikla=true/(?:true|false) geri=true\s*$}m, "bölüm sonu kutlaması ve Efektler ayarı");
  my ($m) = $all =~ /^gokyuzunde canavar\/toplam: (.*)$/m;
  need(defined $m && $m !~ /KAM/ && $m !~ /(?:^| )[1-9]\d*\//, "gökyüzünde canavar ya da kamera sorunu");
} else {
  my $p = () = $all =~ /^ok (?:menu|theme\d) /mg;
  need($p == 9, "parça: $p/9");
  my $p4 = () = $all =~ /^ok lvl\d+ /mg;
  need($p4 == 25, "bölüm parçası: $p4/25");
  # 9 genel + 25 bölüm parçası (oyun ilk 17 bölüm parçasını kullanır); hepsinin imzası farklı olmalı
  need($all =~ /^farkli parca: (\d+)\/\1\b/m && $1 >= 34, "parçalar farklı değil ya da 34'ten az");
  # Bölüm parçasının stili sahnesinden gelir (amb = sahne)
  my %stilSahne = (orman => "macera", sehir => "funk", bulut => "hava", deniz => "dalga", col => "western", kar => "kis",
    gunbatimi => "latin", gece => "gizem");
  my $uy = 0;
  while ($all =~ /^ok lvl\d+ stil=(\w+) amb=(\w+) /mg) { $uy++ if ($stilSahne{$2} // "") eq $1; }
  need($uy == 25, "bölüm parçasının stili sahnesine uymuyor: $uy/25");
  # Menü ve tema parçaları değişmemeli: süre ve imza, stilli bölüm parçalarından önceki ölçümle aynı
  my %eski = (menu => '40.0 0.07470', theme0 => '33.1 0.07567', theme1 => '34.3 0.07768', theme2 => '32.0 0.07699',
    theme3 => '35.6 0.07670', theme4 => '32.5 0.07604', theme5 => '31.5 0.07533', theme6 => '36.9 0.07665', theme7 => '38.4 0.07600');
  for my $t (sort keys %eski) {
    my ($s, $r) = split / /, $eski{$t};
    need($all =~ /^ok $t sure=\Q$s\E tepe=\S+ rms=\Q$r\E /m, "menü / tema parçası değişti: $t");
  }
  # Bölüm parçası: her ok satırı 4 yoğunluğun birbirinden farklı olduğunu da denetler; bütün düzeyler ayrıca farklı
  need($all =~ m{^farkli yogunluk: 100/100\s*$}m, "yoğunluk düzeyleri farklı değil");
  need($all =~ /^stil sayisi: (\d+) komsu ayni stil=0 dizi=0 yakin tempo=0\s*$/m && $1 >= 8, "stil çeşidi ya da komşu bölümler");
  need($all =~ m{^bolum yogunluk: lvl4\@1/0 lvl4\@1/1 lvl4\@1/2 lvl4\@1/3\s*$}m, "yoğunluk aşamaya göre değil");
  need($all =~ m{^bolum hiz: 1 1\.08 1\.15 1\.25 sure=300\s*$}m, "kademeli hız");
  need($all =~ m{^yogunluk gecisi: ad=lvl4 yogunluk=0>3 kesilmedi=true davul=true }m, "yoğunluk geçişi (kesilmeden)");
  need($all =~ m{^hiz gecisi: ara=true son=1\.25 kesilmedi=true\s*$}m, "yumuşak hız geçişi");
  # Ortam sesi: lvl* parçasıyla başlar, parça değişince değişir, duck ile kısılır; null, tema, gizli sekme, müzik / ses kapalıyken susar
  need($all =~ m{^ortam: sahne=8 uyum=17/17 basladi=true degisti=true kisik=true gece=true dugum=[4-9] durdu=true tema=null gizli=true/true muzik kapali=true ses kapali=true\s*$}m, "ortam sesi");
  need($all =~ /^ortam duzeyi: .* altinda=true\s*$/m, "ortam sesi müzikten kısık değil");
  need($all =~ /^baglam: running/m, "ses bağlamı çalışmıyor");
  my $n = 0;
  while ($all =~ /^(.+) \((>0|0)\): (\d+)\s*$/mg) {
    $n++;
    need($2 eq '0' ? $3 == 0 : $3 > 0, "müzik: $1 = $3");
  }
  need($n == 6, "müzik denetimi: $n/6 satır");
  need($all =~ /^menude: menu\@1\s*$/m && $all =~ /^bolum 11: lvl10\@1\/0\s*$/m && $all =~ /^son 30 sn: lvl10\@1\.25\/0\s*$/m && $all =~ /^duraklat: null\@/m, "duruma göre parça");
  need($all =~ /geri sayim sesi: 2 \(2\)/, "geri sayım sesi");
  need($all =~ /^ayar dugmesi: false false/m, "müzik ayar düğmesi");
}

if (@bad) {
  my %s;
  print "\nSONUÇ: KALDI\n";
  print "  - $_\n" for grep { !$s{$_}++ } @bad;
  exit 1;
}
print "\nSONUÇ: GEÇTİ\n";
