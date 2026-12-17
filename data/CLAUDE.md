# data/ - içerik kuralları

Biçim ve müfredat ayrıntısı: `docs/ICERIK-VE-KAYIT.md`.

## Gizli dosyalar: students2.js, students3.js

Gerçek öğrenci adları içerir (`STUDENTS_2`, `STUDENT_GENDERS_2`, `ENEMY_NAMES_2`; 3. sınıfta `_3`). `STUDENTS_3` boşken 3. sınıf girişi serbesttir. İş gerektirmedikçe okuma; içeriğini ekrana, belgeye ya da
kayda yazma. Oyun ve sunucu listeyi buradan okuduğu için dosya depoya girer: depo **özel (private)** olmalıdır.
- Adlar büyük harfle yazılır. İki öğrencinin adı aynı yazılmaz (tek öğrenci sayılır); ikinci ad ya da harf ekle.
- Yeni öğrenciyi türüyle (`"kiz"` / `"erkek"`) birlikte ekle. Oynamaya başlamış öğrencinin ad yazımını değiştirme: kaydı o ada bağlıdır.

## words2.js

- 6 tema, sabit id ve sıra: g2school, g2class, g2personal, g2family, g2home, g2food. Temada 22-30 kelime.
- Kelime MEB'in 2. sınıf temasının listesinden ya da dil kalıbındandır; kaynak dosyanın başında yazar.
- `b`: kelimenin önce sorulacağı bölüm (1 / 2). Her grupta bölümün sorduğundan (en çok 8) fazla kelime olsun.
- `en` en çok 12, `tr` en çok 14 karakter; `en` ile `tr` aynı olamaz; tema içinde tekrar yok (`uniqueWords` tekrarı sessizce atar).
  `en` küçük harf (gün adları ve özel ad hariç).
- `emoji` isteğe bağlı. Resim sorusunda tek başına sorulur: anlaşılmıyorsa ya da temadaki başka kelimeyle karışıyorsa `resimYok: true` ekle.
  Ülke bayrağı emojisi kullanma: Windows'ta harf olarak görünür.
- Harfleri Topla ve Kelime Canavarı yalnız küçük harfli 3-6 harflik kelimeleri kullanır: her temada bunlardan bolca bulunsun.
- `tips`: temada 4; `en` (İngilizce cümle), `ceviri` (Türkçesi), `tr` (kısa açıklama) üçü de zorunlu (`teacherTests` denetler).

## words3.js, sentences3.js (3. sınıf)

- Kurallar words2.js ve sentences2.js ile aynıdır; tema id'leri ve sırası: g3school, g3class, g3personal, g3family, g3home, g3food.
- Kelime MEB'in 3. sınıf temasının "İçerik Çerçevesi" listesindendir (adres dosyanın başında). Millî bayramlar ve "Turkish" dersi alınmaz.
- İki temada aynı `en` farklı anlamla olabilir (g3home `water` sulamak, g3food `water` su); tema içinde olamaz.

## sentences2.js

- Anahtar tema id'sidir. Temada 8 `fill`, kısa ve 2. sınıf düzeyinde. `build` yoktur.
- `s` içinde tam bir `___`; `a` aynı temadaki bir `en` ile birebir aynı olmalı, yoksa soru **sessizce elenir**.
  Aynı temanın başka hiçbir kelimesi boşlukta doğru sayılamamalı: balonlarda o kelimeler çeldirici olur.
- Cevapların yarısı `b: 1`, yarısı `b: 2` kelimelerinden olsun: bölüm önce kendi grubunu sorar.

## Her yerde

- Türkiye ile ilgili kelime ve cümle konmaz (öğretmen isteği).
- Örnek cümlelerde sınıftaki adlar kullanılmaz; Lucy, Tom gibi adlar kullanılır.

## yenilikler.js

En yeni satır üstte, `id` bir öncekinden büyük, metin öğrencinin anlayacağı tek kısa cümle. Eklemeden önce kullanıcıya sorulur (kök `CLAUDE.md`).

## Değişiklikten sonra

`bash tests/calistir.sh test`. Test uyumsuz soruyu bildirir; tek doğru cevap elle denetlenir.
Uzun kelime ya da cümlede `shot-N-uzunkelime` ve `shot-N-bosluk` görüntüsüne telefon boyutunda bak.
