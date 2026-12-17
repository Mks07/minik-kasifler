// 3. sınıf öğrenci listesi (gizli: belgeye, rapora ve ekran görüntüsüne taşınmaz). Biçim data/students2.js ile aynıdır.
// Liste boşken giriş serbesttir: her ad girer, kayıt yalnız o cihazda kalır (sunucu listede olmayanı kaydetmez).
window.STUDENTS_3 = [];
// ad -> "kiz" | "erkek" (karakterin saç biçimi). Yazılmayan ad nötr karakter alır.
window.STUDENT_GENDERS_3 = {};
// Canavar adları: sınıf listesi (giriş yapan öğrencinin kendi adı oyunda çıkarılır)
window.ENEMY_NAMES_3 = window.STUDENTS_3.slice();
