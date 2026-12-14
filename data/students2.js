// 2. sınıf öğrenci listesi (gizli: belgeye, rapora ve ekran görüntüsüne taşınmaz).
window.STUDENTS_2 = ["ALİ ASAF", "BATU", "BERKAN", "DEFNE GECE", "ENSAR", "ESLEM SU", "EYLÜL", "EYMEN", "KIVANÇ", "MİRAÇ EYMEN",
  "NARİN YAŞAM", "NİSA", "NUR SİMA", "RABİA", "SAMET", "SİYABEND", "TAHİR BUĞRA", "UMUT KAAN"];
// ad -> "kiz" | "erkek" (karakterin saç biçimi). Yazılmayan ad nötr karakter alır; öğretmen söyleyince doldurulur.
window.STUDENT_GENDERS_2 = {
  "DEFNE GECE": "kiz", "ESLEM SU": "kiz", "EYLÜL": "kiz", "NARİN YAŞAM": "kiz", "NİSA": "kiz", "NUR SİMA": "kiz", "RABİA": "kiz",
  "ALİ ASAF": "erkek", "BATU": "erkek", "BERKAN": "erkek", "ENSAR": "erkek", "EYMEN": "erkek", "KIVANÇ": "erkek", "MİRAÇ EYMEN": "erkek",
  "SAMET": "erkek", "SİYABEND": "erkek", "TAHİR BUĞRA": "erkek", "UMUT KAAN": "erkek"
};
// Canavar adları: sınıf listesi (giriş yapan öğrencinin kendi adı oyunda çıkarılır)
window.ENEMY_NAMES_2 = window.STUDENTS_2.slice();
