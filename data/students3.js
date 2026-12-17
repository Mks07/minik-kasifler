// 3. sınıf öğrenci listesi (gizli: belgeye, rapora ve ekran görüntüsüne taşınmaz). Biçim data/students2.js ile aynıdır.
// Aynı adlı öğrenciler soyadının ilk harfiyle ayrılır (noktasız: girişte yazması kolay olsun).
window.STUDENTS_3 = ["ARAS A", "ARAS Ö", "ARAS CAN", "DOĞAN", "ENES TAHA K", "ENES TAHA Ö", "EREN DENİZ", "EYLÜL",
  "EYMEN AREN", "FURKAN YAŞAM", "HABİL", "İBRAHİM EYMEN", "İLKİM HAFSA", "İSA", "MİRHAT", "OĞUZ KAAN", "RÜYA", "ŞERVAN",
  "YAMAÇ EYMEN", "YASİN", "YİĞİT", "ZEYNEP"];
// ad -> "kiz" | "erkek" (karakterin saç biçimi). Yazılmayan ad nötr karakter alır.
window.STUDENT_GENDERS_3 = {
  "ARAS A": "erkek", "ARAS Ö": "erkek", "ARAS CAN": "erkek", "DOĞAN": "erkek", "ENES TAHA K": "erkek", "ENES TAHA Ö": "erkek",
  "EREN DENİZ": "erkek", "EYLÜL": "kiz", "EYMEN AREN": "erkek", "FURKAN YAŞAM": "erkek", "HABİL": "erkek",
  "İBRAHİM EYMEN": "erkek", "İLKİM HAFSA": "kiz", "İSA": "erkek", "MİRHAT": "erkek", "OĞUZ KAAN": "erkek", "RÜYA": "kiz",
  "ŞERVAN": "erkek", "YAMAÇ EYMEN": "erkek", "YASİN": "erkek", "YİĞİT": "erkek", "ZEYNEP": "kiz"
};
// Canavar adları: sınıf listesi (giriş yapan öğrencinin kendi adı oyunda çıkarılır)
window.ENEMY_NAMES_3 = window.STUDENTS_3.slice();
