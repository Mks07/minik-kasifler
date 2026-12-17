// Sınıf (window.Grades): 2. ve 3. sınıfın içeriğini oyuna bağlar. İki sınıf aynı oyunu, kendi kelime, öğrenci ve kayıtlarıyla oynar.
// set(g), THEMES / SENTENCES / LEVELS globallerini sınıfın verisiyle kurar (dosya yüklenince çağrılır); oyun kodu hep bu globalleri okur.
// sky.js'ten sonra yüklenir: bölümler js/levels.js'teki 16 kaynak haritayı (3 aşamalı, gökyüzülü) kullanır.
(function () {
  "use strict";

  var KAYNAK = window.LEVELS || []; // kaynak haritalar (themeId'leri kullanılmaz)

  // öğretmenin yeri: her aşamada düz bir sütun seçilir, oraya WIDEN sütun düz alan eklenir ve ortasına,
  // yerden RISE satır yukarıya 3 karoluk bulut ("-") konur. Eklenen alan sayesinde balon, tuğla, hamburger ve
  // kuleler hocadan en az 5 sütun uzakta kalır. lv yerinde değişir (kaynak haritaya dokunulmaz).
  var WIDEN = 6, RISE = 2;

  function addTeacherSpots(lv) {
    var base = lv.skyRows || 0;
    var rows = lv.map.map(function (r) { return r.split(""); });
    lv.regions = lv.regions.map(function (r) { return { start: r.start, end: r.end }; });
    lv.gateCols = lv.gateCols.slice();
    lv.teacherSpots = [];

    function empty(t) { return t === "." || t === "e" || t === "E"; }
    function groundRow(c) {
      for (var r = base; r < rows.length; r++) {
        var t = rows[r][c];
        if (t === "#") return r;
        if (!empty(t) && t !== "W" && t !== "=" && t !== "M" && t !== "-") return -1; // diken, çöken blok, kapı, P, F ...
      }
      return -1;
    }
    function skyPlank(c) {
      for (var r = 0; r < base; r++) if (rows[r][c] === "-") return r;
      return -1;
    }

    lv.regions.forEach(function (reg, ri) {
      var W = rows[0].length, moving = {}, flag = -1, r, c, q;
      for (r = 0; r < rows.length; r++) for (c = 0; c < W; c++) {
        var n = rows[r][c] === "H" ? 7 : (rows[r][c] === "V" ? 3 : 0);
        for (q = n ? -1 : 0; q <= (n ? n : -1); q++) moving[c + q] = true;
        if (rows[r][c] === "F") flag = c;
      }
      // Sütunun çevresindeki en yakın engelin uzaklığı (yürüme ve zıplama alanında)
      function room(col, h) {
        for (var d = 0; d <= 4; d++) for (var s = -1; s <= 1; s += 2) for (var y = h - 7; y < h; y++) {
          var t = (rows[y] || [])[col + s * d];
          if (t && !empty(t) && t !== "#") return d;
        }
        return 5;
      }
      var best = null;
      for (c = reg.start + (ri === 0 ? 7 : 4); c <= reg.end - 4; c++) {
        var h = groundRow(c);
        if (h < base + 5 || groundRow(c - 1) !== h || groundRow(c + 1) !== h) continue;
        if (moving[c - 1] || moving[c] || moving[c + 1]) continue;
        if (flag >= 0 && Math.abs(flag - c) < 8) continue;
        var d = room(c, h);
        if (d < 2) continue;
        var score = Math.min(d, 3) + (skyPlank(c) >= 0 ? 0.5 : 0); // gökyüzü yolunun boşluğunu genişletmemek yeğlenir
        if (!best || score > best.score) best = { c: c, h: h, score: score };
      }
      if (!best) return;

      // Seçilen sütunu WIDEN kez çoğalt. Gökyüzü yolunun boşluğuna denk gelirse yol köprüyle sürer.
      var left = reg.start, lo = -1, hi = -1, bridge = -1;
      for (c = reg.start; c <= reg.end; c++) if (skyPlank(c) >= 0) { if (lo < 0) lo = c; hi = c; }
      if (best.c > lo && best.c < hi && skyPlank(best.c) < 0) {
        for (left = best.c; skyPlank(left) < 0; left--);
        bridge = skyPlank(left);
      }
      for (r = 0; r < rows.length; r++) {
        var ch = rows[r][best.c];
        if (ch !== "#" && ch !== "-" && ch !== "=") ch = ".";
        if (r === bridge) ch = "-";
        var add = [];
        for (q = 0; q < WIDEN; q++) add.push(ch);
        // Köprü boşluğun soluna bitişik başlar
        if (r === bridge) for (q = left + 1; q <= best.c; q++) rows[r][q] = "-";
        Array.prototype.splice.apply(rows[r], [best.c + 1, 0].concat(add));
      }
      lv.regions.forEach(function (x, i) {
        if (i > ri) x.start += WIDEN;
        if (i >= ri) x.end += WIDEN;
      });
      lv.gateCols = lv.gateCols.map(function (g) { return g > best.c ? g + WIDEN : g; });
      lv.teacherSpots.forEach(function (s) { if (s.col > best.c) s.col += WIDEN; });

      var col = best.c + WIDEN / 2, row = best.h - RISE;
      for (q = -1; q <= 1; q++) rows[row][col + q] = "-";
      lv.teacherSpots.push({ col: col, row: row });
    });
    lv.map = rows.map(function (r) { return r.join(""); });
  }

  // Bölümü uzatır: her aşamaya extra[ri] sütun düz alan eklenir (addTeacherSpots'tan önce çağrılır).
  // Eklenen sütunlar bölge boyunca birkaç düz, "temiz" sütunun çoğaltılmasıyla dağıtılır: altında yalnız zemin,
  // göğe kadar boş (kule, tuğla, hamburger, diken yok), iki yanı aynı yükseklikte, hareketli platformdan ve
  // bayraktan uzak. Gökyüzü yolunun boşluğu genişletilmez: yol aralığındaki sütun ancak üstünde "-" varsa
  // çoğaltılır (tahta uzar). Balon, yıldız, canavar çoğaltılmaz. lv yerinde değişir.
  function stretchLevel(lv, extra) {
    var base = lv.skyRows || 0;
    var rows = lv.map.map(function (r) { return r.split(""); });
    var R = rows.length;
    lv.regions = lv.regions.map(function (r) { return { start: r.start, end: r.end }; });
    lv.gateCols = lv.gateCols.slice();

    var W = rows[0].length, moving = {}, flag = -1, r, c, q;
    for (r = 0; r < R; r++) for (c = 0; c < W; c++) {
      var n = rows[r][c] === "H" ? 7 : (rows[r][c] === "V" ? 3 : 0);
      for (q = n ? -2 : 0; q <= (n ? n + 1 : -1); q++) moving[c + q] = true;
      if (rows[r][c] === "F") flag = c;
    }
    function ground(col) { // göğe kadar açık düz sütunun zemin satırı, yoksa -1
      if (moving[col]) return -1;
      for (var y = base; y < R; y++) {
        var t = rows[y][col];
        if (t === "#") return y;
        if (t !== "." && t !== "e" && t !== "E") return -1;
      }
      return -1;
    }
    function skyPlank(col) {
      for (var y = 0; y < base; y++) if (rows[y][col] === "-") return y;
      return -1;
    }

    var plan = []; // { c, n }: c sütununun sağına n kopya
    lv.regions.forEach(function (reg, ri) {
      var need = extra[ri] | 0;
      if (need <= 0) return;
      var lo = -1, hi = -1;
      for (c = reg.start; c <= reg.end; c++) if (skyPlank(c) >= 0) { if (lo < 0) lo = c; hi = c; }
      var cands = [];
      for (c = reg.start + (ri === 0 ? 8 : 4); c <= reg.end - 4; c++) {
        var h = ground(c);
        if (h < base + 5 || ground(c - 1) !== h || ground(c + 1) !== h) continue;
        if (flag >= 0 && Math.abs(flag - c) < 10) continue;
        if (c > lo && c < hi && skyPlank(c) < 0) continue;
        cands.push(c);
      }
      if (!cands.length) return;
      // Bölgeye yayılmış en çok ceil(need/3) nokta; aralarında en az 8 sütun
      var want = Math.max(1, Math.ceil(need / 3)), picks = [], s;
      for (s = 0; s < want; s++) {
        var goal = reg.start + (reg.end - reg.start) * (s + 0.5) / want, best = -1;
        cands.forEach(function (x) {
          if (picks.some(function (p) { return Math.abs(p - x) < 8; })) return;
          if (best < 0 || Math.abs(x - goal) < Math.abs(best - goal)) best = x;
        });
        if (best >= 0) picks.push(best);
      }
      picks.sort(function (a, b) { return a - b; });
      picks.forEach(function (p, i) {
        plan.push({ c: p, n: Math.floor(need / picks.length) + (i < need % picks.length ? 1 : 0) });
      });
    });

    // Sağdan sola ekle: soldaki noktaların sütunu kaymaz
    plan.sort(function (a, b) { return b.c - a.c; });
    plan.forEach(function (p) {
      if (p.n <= 0) return;
      for (r = 0; r < R; r++) {
        var ch = rows[r][p.c];
        if (ch !== "#" && ch !== "-" && ch !== "=") ch = ".";
        var add = [];
        for (q = 0; q < p.n; q++) add.push(ch);
        Array.prototype.splice.apply(rows[r], [p.c + 1, 0].concat(add));
      }
      lv.regions.forEach(function (x) {
        if (x.start > p.c) x.start += p.n;
        if (x.end >= p.c) x.end += p.n;
      });
      lv.gateCols = lv.gateCols.map(function (g) { return g > p.c ? g + p.n : g; });
    });
    lv.map = rows.map(function (r) { return r.join(""); });
  }

  function lerp(a, b, k, d) { var f = Math.pow(10, d); return Math.round((a + (b - a) * k) * f) / f; }
  function bubblesIn(lv, reg) {
    var n = 0;
    lv.map.forEach(function (row) { for (var c = reg.start; c <= reg.end; c++) if (row[c] === "W") n++; });
    return n;
  }

  var BGS = ["orman", "sehir", "bulut", "deniz", "col", "kar", "gunbatimi", "gece"];
  var HARD_UNITS = 5; // tema 1..5'e birer "⭐ Zor" bölüm

  // Süre ve can bölüm numarasına (id) göre (öğretmenin kuralı); zor bölüm sonraki normal bölümünkini alır.
  function timeFor(id) {
    var CF = window.CONFIG || {}, t = CF.LEVEL_TIME_2 || 0, tf = CF.LEVEL_TIME_2_FROM;
    if (tf && id >= tf) t += (CF.LEVEL_TIME_2_EXTRA || 0) + (id - tf) * (CF.LEVEL_TIME_2_STEP || 0);
    return t;
  }
  function livesFor(id, def) {
    var CF = window.CONFIG || {}, n = def;
    if (CF.LIVES_MID && id >= (CF.LIVES_MID_FROM || 5)) n = CF.LIVES_MID;
    if (CF.LIVES_LATE && id >= (CF.LIVES_LATE_FROM || 11)) n = CF.LIVES_LATE;
    return n;
  }
  function copyLevel(src) {
    var lv = {};
    for (var key in src) if (Object.prototype.hasOwnProperty.call(src, key)) lv[key] = src[key];
    return lv;
  }

  // Tema başına 2 bölüm (her sınıfta 6 tema; TEMALAR sınıfın temaları: id 1-12; lv.bolum 1 | 2). Kaynak harita yetmezse en zor 4 haritadan uzatılarak devam eder
  // (her aşama bir önceki bölümünkinden kısa olmasın). Tema 1-5'in ardına birer zor bölüm (id 12+k) girer:
  // harita sırası 1,2,Z1,3,4,Z2,...,9,10,Z5,11,12. Zorluk, sahne ve müzik haritadaki sıraya (p) göredir;
  // normal bölümler kendi aralarında azalmadan zorlaşır, zor bölüm kendinden sonraki normal bölümden biraz zordur.
  function buildLevels(TEMALAR) {
    var out = [];
    if (!KAYNAK.length) return out;
    var prevW = null, normal = [];
    TEMALAR.forEach(function (t, ti) {
      for (var k = 0; k < 2; k++) {
        var i = ti * 2 + k;
        var src = KAYNAK[i < KAYNAK.length ? i : KAYNAK.length - 4 + ((i - KAYNAK.length) % 4)];
        if (!src) return;
        var lv = copyLevel(src);
        lv.id = i + 1;
        lv.bolum = k + 1; // önce bu gruptaki kelimeler sorulur (data/words2.js, data/words3.js; b)
        lv.themeId = t.id;
        lv.name = t.title + " " + (k + 1);
        lv.label = String(lv.id);
        if (i >= KAYNAK.length && prevW) {
          var j = i - KAYNAK.length + 1; // 1..4
          stretchLevel(lv, lv.regions.map(function (reg, ri) {
            var own = reg.end - reg.start + 1;
            return Math.max(6 * j, (prevW[ri] || 0) - own);
          }));
        }
        addTeacherSpots(lv);
        prevW = lv.regions.map(function (reg) { return reg.end - reg.start + 1; });
        normal.push(lv);
      }
    });

    // Zor bölümler: tema k'nin haritası bir sonraki temanın 2. haritası (KAYNAK[2k+1]), her aşama 8 sütun uzun
    normal.forEach(function (lv) {
      out.push(lv);
      var k = lv.id / 2;
      if (lv.id % 2 || k > HARD_UNITS) return;
      var t = TEMALAR[k - 1], src = KAYNAK[Math.min(2 * k + 1, KAYNAK.length - 1)];
      if (!t || !src || !normal[2 * k]) return;
      lv.unlockTo = null; // temanın 2. bölümü sonraki temayı açmaz; önce zor bölüm (yıldızla açılır)
      var h = copyLevel(src);
      h.id = normal.length + k;
      h.themeId = t.id;
      h.name = t.title + " ⭐ Zor";
      h.label = "Z" + k;
      h.hard = true;
      h.after = 2 * k;
      h.unlockTo = 2 * k + 1;
      stretchLevel(h, h.regions.map(function () { return 8; }));
      addTeacherSpots(h);
      out.push(h);
    });

    var CF = window.CONFIG || {}, last = out.length - 1;
    function tune(lv, p) {
      var x = last > 0 ? p / last : 0; // zorluk eğrisi: 0 (ilk) .. 1 (son)
      lv.order = p + 1;
      var rid = lv.hard ? lv.unlockTo : lv.id; // zor bölüm: sonraki normal bölümün süresi ve canı
      lv.timeLimit = timeFor(rid) || lv.timeLimit;
      lv.lives = livesFor(rid, lv.lives);
      lv.bg = BGS[p % BGS.length];
      lv.music = "lvl" + p;
      lv.fire = { share: lerp(0.15, 0.40, x, 2), cooldown: lerp(4, 2.2, x, 1) };
      lv.monsterSpeed = lerp(0.5, 1.1, x, 2);
      // Kelime Eşleştirme'de en az bir fazla balon kalsın
      var room = bubblesIn(lv, lv.regions[0]) - 1;
      lv.wordCount = Math.max(1, Math.min(Math.round(lerp(4, 8, x, 2)), room));
      lv.fillCount = Math.round(lerp(2, 4, x, 2));
      lv.buildCount = 0; // cümle kurma yok
      lv.buildDistractors = Math.round(lerp(0, 2, x, 2)); // Harfleri Topla: kelimede olmayan ek harf (en az 1'e ek)
      lv.mixed = lv.order >= 13;
      // Soru türleri (js/game.js turSec): resim ve dinle baştan, İngilizceden Türkçeye en son
      lv.turler = ["tr2en", "resim", "dinle"].concat(lv.mixed ? ["en2tr"] : []);
      // Harfleri Topla: kelime sayısı, en uzun kelime, yazılış kutuda örnek dursun mu
      lv.harfCount = p < 3 ? 2 : p < 10 ? 3 : 4;
      lv.harfMax = p < 5 ? 4 : p < 10 ? 5 : 6;
      lv.harfOrnek = p < 9;
    }
    out.forEach(function (lv, p) { if (!lv.hard) tune(lv, p); });
    out.forEach(function (lv, p) {
      if (!lv.hard) return;
      var nx = out[p + 1];
      tune(lv, p);
      var room = bubblesIn(lv, lv.regions[0]) - 1;
      lv.wordCount = Math.max(1, Math.min(nx.wordCount + 1, room));
      lv.fillCount = Math.min(4, nx.fillCount + 1);
      lv.harfCount = Math.min(4, nx.harfCount + 1);
      lv.harfMax = nx.harfMax;
      lv.buildDistractors = nx.buildDistractors;
      lv.monsterSpeed = Math.round((nx.monsterSpeed + 0.1) * 100) / 100;
      lv.fire = { share: Math.round((nx.fire.share + 0.05) * 100) / 100,
                  cooldown: Math.max(1, Math.round((nx.fire.cooldown - 0.3) * 10) / 10) };
      lv.mixed = nx.mixed;
    });
    return out;
  }

  // Bölüm açık mı? Normal bölüm: id <= unlocked. Zor bölüm: kapı bölümü (after) geçilmişse ya da
  // öğrenci zaten ondan ileride ise (eski kayıtlar kapanmaz).
  function isOpen(lv, save) {
    if (!lv) return false;
    save = save || {};
    var u = save.unlocked || 1;
    if (!lv.hard) return lv.id <= u;
    var st = save.stars || {};
    return u > lv.after || (st[lv.after] || st[String(lv.after)] || 0) >= 1;
  }

  // Sınıfın verisi: n = 2 | 3 (data/words<n>.js, sentences<n>.js, students<n>.js)
  function sinif(n) {
    var ogr = window["STUDENTS_" + n] || [];
    return {
      grade: n, label: n + ". Sınıf", teacher: true,
      openLogin: !ogr.length, // liste boşsa her ad girebilir
      byNumber: ogr.length > 0 && ogr.every(function (s) { return /^\d+$/.test(String(s)); }), // numara ile giriş
      themes: window["THEMES_" + n] || [], sentences: window["SENTENCES_" + n] || {}, levels: buildLevels(window["THEMES_" + n] || []),
      students: ogr, genders: window["STUDENT_GENDERS_" + n] || {}, enemies: window["ENEMY_NAMES_" + n] || []
    };
  }

  var DATA = { 2: sinif(2), 3: sinif(3) };
  var current = 2;

  window.Grades = {
    list: [2, 3],
    get: function (g) { return DATA[g || current] || DATA[2]; },
    set: function (g) {
      current = DATA[g] ? +g : 2;
      var d = DATA[current];
      window.THEMES = d.themes;
      window.SENTENCES = d.sentences;
      window.LEVELS = d.levels;
      return d;
    },
    isOpen: isOpen,
    get current() { return current; }
  };
  window.Grades.set(2);
})();
