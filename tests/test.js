(function () {
  var T = CONFIG.TILE, out = [], I = window.Input, DT = 1 / 60;
  function log(s) { out.push(s); }
  var errs = window.__errs;

  function clean(w) { w.enemies = []; w.bubbles = []; w.shots = []; }
  function surface(w, c, r) { return w.isFullSolid(c, r) || w.isOneWayTile(c, r); }

  // Gerçek Player.update ile zıplama/yürüme benzetimi üzerinden erişim
  function explore(lv, opts) {
    var w = World.fromLevel(lv);
    var bubbles = w.bubbles.slice();
    clean(w);
    var r, c, k;
    if (opts.noBricks) for (r = 0; r < w.rows; r++) for (c = 0; c < w.cols; c++) if (w.tiles[r][c] === "=" || (w.tiles[r][c] === "M" && !opts.keepBurger)) w.tiles[r][c] = ".";
    w.platforms.forEach(function (p) {
      var pc = Math.round(p.x0 / T), pr = Math.round(p.y0 / T), n = p.vertical ? 3 : 7;
      for (var q = 0; q < n; q++) for (var v = 0; v <= (p.vertical ? 3 : 0); v++)
        if (w.tiles[pr - v][pc + q] === ".") w.tiles[pr - v][pc + q] = "-";
    });
    Object.keys(w.crumbleAt).forEach(function (key) { var a = key.split(","); w.tiles[+a[1]][+a[0]] = "-"; });
    w.platforms = []; w.crumbles = []; w.oneWay = []; w.crumbleAt = {};
    for (k = 0; k < (opts.open || 0); k++) w.openGate(k);
    (opts.acik || []).forEach(function (g) { w.openGate(g); });
    var ate = false, hitY = false;
    w.breakBrick = function (bc, br) { if (w.tileAt(bc, br) === "M") ate = true; if (w.tileAt(bc, br) === "Y") hitY = true; return false; };
    var spike = {};
    w.spikes.forEach(function (s) { spike[s.col + "," + s.row] = 1; });
    w.spikes = [];
    var p = w.player, seen = {}, queue = [];
    if (opts.big) p.setBig(true, w);
    function push(cc, rr) { if (cc < 0 || cc >= w.cols) return; var key = cc + "," + rr; if (!seen[key] && !spike[cc + "," + (rr - 1)]) { seen[key] = 1; queue.push([cc, rr]); } }
    function land() {
      var rr = Math.round((p.y + p.h) / T);
      var m = Math.floor((p.x + p.w / 2) / T), a = Math.floor(p.x / T), b = Math.floor((p.x + p.w - 0.01) / T);
      if (surface(w, m, rr)) push(m, rr); else if (surface(w, a, rr)) push(a, rr); else if (surface(w, b, rr)) push(b, rr);
    }
    var sc = Math.floor((w.spawn.x + 12) / T);
    for (r = 0; r < w.rows; r++) if (r * T >= w.spawn.y + CONFIG.PLAYER_H - 1 && surface(w, sc, r)) { push(sc, r); break; }
    var acts = [];
    [-1, 1].forEach(function (d) {
      [0, 1].forEach(function (run) {
        acts.push([d, run, 0, 99]);
        [99, 8, 14, 22, 30].forEach(function (n) { acts.push([d, run, 1, n]); });
      });
      acts.push([d, 0, 2, 99]); // önce dik, sonra yana
    });
    while (queue.length) {
      var s = queue.pop();
      for (k = 0; k < acts.length; k++) {
        var a = acts[k], d = a[0];
        p.x = s[0] * T + (T - p.w) / 2; p.y = s[1] * T - p.h; p.vx = a[1] ? d * CONFIG.RUN_SPEED : 0; p.vy = 0;
        p.onGround = true; p.ground = "tile"; p.coyote = 0; p.jumpBuffer = 0; p.canCut = false; p._outReported = false; p.fellOut = false;
        I.reset();
        for (var f = 0; f < 110; f++) {
          var dir = a[2] === 2 ? (f > 12 ? d : 0) : (f < a[3] ? d : 0);
          I.left = dir < 0; I.right = dir > 0;
          I.jump = a[2] > 0; I.jumpPressed = a[2] > 0 && f === 0;
          p.update(DT, w);
          if (p.fellOut) break;
          if (p.onGround && f > 0) {
            land();
            if (a[2] > 0 || f > 14) break;
          }
        }
      }
    }
    I.reset();
    return { seen: seen, w: w, bubbles: bubbles, ate: ate, hitY: hitY };
  }
  function maxCol(seen) { var m = 0; Object.keys(seen).forEach(function (k) { m = Math.max(m, +k.split(",")[0]); }); return m; }

  function staticTests() {
    LEVELS.forEach(function (lv, i) {
      var L = "B" + lv.id + ": ", bad = [];
      var W = lv.map[0].length;
      var off = lv.vine ? lv.vine.extra : 0; // sarmaşık satırları
      if (lv.map.length !== 27 + off) bad.push("satir " + lv.map.length);
      if (lv.map.some(function (r) { return r.length !== W; })) bad.push("uzunluk");
      var j = lv.map.join("");
      var cnt = function (ch) { return j.split(ch).length - 1; };
      if (cnt("P") !== 1 || cnt("F") !== 1) bad.push("P/F");
      var fr, fc;
      lv.map.forEach(function (r, y) { var k = r.indexOf("F"); if (k >= 0) { fr = y; fc = k; } });
      for (var c = fc; c < fc + 13; c++) {
        if (lv.map[fr + 1][c] !== "#") bad.push("okul zemini " + c);
        for (var y = 12 + off; y <= fr; y++) if (c > fc && lv.map[y][c] !== ".") bad.push("okul alani dolu " + c + "," + y + lv.map[y][c]);
      }
      var g = lv.gateCols;
      var e0 = explore(lv, { noBricks: true, open: 0 });
      var e1 = explore(lv, { noBricks: true, open: 1 });
      var e2 = explore(lv, { noBricks: true, open: 2 });
      var eb = explore(lv, { noBricks: false, open: 2 });
      var eg = explore(lv, { noBricks: false, open: 0 });
      if (maxCol(e0.seen) > g[0] || maxCol(eg.seen) > g[0]) bad.push("kapi1 asildi " + maxCol(e0.seen));
      if (maxCol(e1.seen) > g[1]) bad.push("kapi2 asildi");
      if (maxCol(e0.seen) < g[0] - 1) bad.push("kapi1e varilamiyor " + maxCol(e0.seen) + "/" + g[0]);
      if (maxCol(e1.seen) < g[1] - 1) bad.push("kapi2ye varilamiyor " + maxCol(e1.seen) + "/" + g[1]);
      if (maxCol(e2.seen) < fc + 8) bad.push("okula varilamiyor (tuglasiz) " + maxCol(e2.seen) + "/" + fc);
      var ebig = explore(lv, { noBricks: true, open: 2, big: true });
      if (maxCol(ebig.seen) < fc + 8) bad.push("buyukken okula varilamiyor " + maxCol(ebig.seen) + "/" + fc);
      // hamburger: tek ve alttan vurulabilir
      var burgers = 0, reach = false, bcol = 0;
      lv.map.forEach(function (row, y) {
        for (var x = 0; x < row.length; x++) if (row[x] === "M") {
          burgers++;
          if (lv.map[y + 4][x] !== "=") bad.push("hamburger tuglanin ustunde degil");
          bcol = x;
          for (var d = 2; d <= 4; d++) if (eg.seen[x + "," + (y + d)]) reach = true;
        }
      });
      if (burgers !== 1) bad.push("hamburger sayisi " + burgers);
      if (!eg.ate) bad.push("hamburgere vurulamiyor");
      if (!explore(lv, { noBricks: true, keepBurger: true, open: 0 }).ate) bad.push("tuglalar kirilinca hamburgere vurulamiyor");
      if (!reach) bad.push("hamburgere ilk asamada erisilemiyor");
      // bonus balonlari ve yildizlar
      lv.regions.forEach(function (reg, ri) {
        var nb = 0;
        lv.map.forEach(function (row) { for (var x = reg.start; x <= reg.end; x++) if (row[x] === "B") nb++; });
        if (nb !== 3) bad.push("bonus balonu bolge " + (ri + 1) + ": " + nb);
      });
      if (cnt("*") < 6) bad.push("yildiz az " + cnt("*"));
      if (lv.timeLimit !== sureLv(lv)) bad.push("sure " + lv.timeLimit);
      if (maxCol(eb.seen) < fc + 8) bad.push("okula varilamiyor (tuglali) " + maxCol(eb.seen) + "/" + fc);
      // sarmaşık alanına zıplayarak çıkılamaz
      [e2, eb].forEach(function (e) { for (var y = 0; y < off; y++) for (var x = 0; x < W; x++) if (e.seen[x + "," + y] && lv.map[y][x] === "-") bad.push("sarmasiksiz cikiliyor " + x + "," + y); });
      // balonlar
      var miss = [];
      e2.bubbles.forEach(function (b) {
        var bc = Math.floor(b.cx / T), br = Math.floor(b.cy / T), ok = false;
        for (var d = 2; d <= 4; d++) if (e2.seen[bc + "," + (br + d)]) ok = true;
        if (!ok) miss.push(bc + "," + br);
      });
      if (miss.length) bad.push("balon erisilemez: " + miss.join(" "));
      // balonların zeminden yüksekliği (satır farkı)
      var hs = { 2: 0, 3: 0, 4: 0 };
      e2.bubbles.forEach(function (b) {
        var bc = Math.floor(b.cx / T), br = Math.floor(b.cy / T);
        for (var d = 1; d <= 5; d++) { var t = (lv.map[br + d] || "")[bc]; if (t === "#" || t === "S" || t === "C") { hs[d] = (hs[d] || 0) + 1; break; } }
      });
      // gökyüzü
      var sky = lv.regions.map(function (reg) {
        var tot = 0, hit = 0, top = 99;
        for (var y = off; y < off + 12; y++) for (var x = reg.start; x <= reg.end; x++) if (lv.map[y][x] === "-") {
          tot++;
          if (e2.seen[x + "," + y]) { hit++; top = Math.min(top, y); }
        }
        return hit + "/" + tot + " ust" + top;
      });
      log(L + (bad.length ? "HATA " + bad.join(" | ") : "ok") + " W=" + cnt("W") + " yukseklik[4:" + hs[4] + " 3:" + hs[3] + " 2:" + hs[2] + "] tugla=" + cnt("=") + " tas=" + cnt("S") + " gok[" + sky.join("; ") + "] sutun=" + W + " hamburger=" + bcol + "/" + lv.regions[0].end);
    });
  }

  // words2.js / sentences2.js / grades.js uyumu: oyun uyumsuz soruyu sessizce elediği için burada yakalanır
  function contentTests(onek) {
    var yaz = function (s) { log((onek || "") + s); }; // 3. sınıf: "3.sinif " önekiyle
    var usable = {};
    THEMES.forEach(function (t) {
      var S = (window.SENTENCES || {})[t.id], bad = [], en = {}, tr = {}, ans = {};
      if (!S) { yaz("HATA icerik " + t.id + ": sentences2.js'te tema yok"); return; }
      var gr = { 1: 0, 2: 0 }, hk = { 1: 0, 2: 0 }, resim = { 1: 0, 2: 0 };
      t.words.forEach(function (w) {
        if (w.b !== 1 && w.b !== 2) bad.push("b yok: " + w.en);
        gr[w.b]++;
        if (/^[a-z]{3,6}$/.test(w.en)) hk[w.b]++;
        if (w.emoji && !w.resimYok) {
          resim[w.b]++;
          // Aynı bölümde aynı resim iki kelimeye düşerse resim sorusu sorulamaz
          if (t.words.some(function (x) { return x !== w && x.emoji === w.emoji && !x.resimYok; })) bad.push("ayni resim: " + w.en);
        }
        if (/[\u{1F1E6}-\u{1F1FF}]/u.test(w.emoji || "")) bad.push("bayrak emojisi: " + w.en);
        if (en[w.en] || tr[w.tr]) bad.push("tekrar kelime " + w.en);
        en[w.en] = tr[w.tr] = 1;
        if (w.en.length > 12) bad.push("en uzun: " + w.en);
        if (w.tr.length > 14) bad.push("tr uzun: " + w.tr);
        if (w.en.toLowerCase() === w.tr.toLowerCase()) bad.push("en=tr: " + w.en);
      });
      if (t.words.length < 20 || t.words.length > 30) bad.push("kelime sayisi: " + t.words.length);
      if (gr[1] < 9 || gr[2] < 9) bad.push("grup az: " + gr[1] + "/" + gr[2]);
      // Harf kelimesi ve resim bir grupta az olabilir (gün adlarının resmi yok); bölümün yetip yetmediğine aşağıda bakılır
      if (resim[1] + resim[2] < 5) bad.push("resim az: " + resim[1] + "/" + resim[2]);
      if (!t.tips || t.tips.length < 3 || t.tips.some(function (x) { return !x.en || !x.ceviri || !x.tr; })) bad.push("tips");
      if (S.build) bad.push("build var");
      if (S.fill.length < 6) bad.push("fill az: " + S.fill.length);
      S.fill.forEach(function (f) {
        if (f.s.split("___").length !== 2) bad.push("bosluk isareti: " + f.s);
        if (!en[f.a]) bad.push("cevap temada yok: " + f.a);
        if (ans[f.a]) bad.push("cevap tekrar: " + f.a);
        ans[f.a] = 1;
        if (!f.tr) bad.push("ceviri yok: " + f.s);
      });
      usable[t.id] = { fill: S.fill.length, harf: hk };
      yaz((bad.length ? "HATA icerik " + t.id + ": " + bad.join(" | ") : "icerik " + t.id + ": ok " + t.words.length + " (" + gr[1] + "+" + gr[2] + ") fill=" + S.fill.length + " harf=" + hk[1] + "+" + hk[2] + " resim=" + resim[1] + "+" + resim[2]));
    });
    Object.keys(window.SENTENCES || {}).forEach(function (k) {
      if (!THEMES.some(function (t) { return t.id === k; })) yaz("HATA icerik: sentences2.js'te fazla tema " + k);
    });
    var lb = [];
    LEVELS.forEach(function (lv) {
      var u = usable[lv.themeId];
      if (!u) { lb.push("B" + lv.id + " temasi yok: " + lv.themeId); return; }
      var n = lv.regions.map(function (reg) {
        var k = 0;
        lv.map.forEach(function (r) { for (var c = reg.start; c <= reg.end; c++) if (r[c] === "W") k++; });
        return k;
      });
      if (n[0] < lv.wordCount) lb.push("B" + lv.id + " balon az");
      if (u.fill < lv.fillCount || n[1] < lv.fillCount) lb.push("B" + lv.id + " bosluk sorusu az");
      // En uzun harf kelimesi + en az bir çeldirici (çeldirici sayısı balona göre kısılır: harfCeldirici)
      if (n[2] < lv.harfMax + 1) lb.push("B" + lv.id + " harf balonu az " + n[2]);
      var uy = THEMES.filter(function (t) { return t.id === lv.themeId; })[0].words.filter(function (w) { return /^[a-z]{3,6}$/.test(w.en) && w.en.length <= lv.harfMax; });
      if (uy.length < lv.harfCount) lb.push("B" + lv.id + " harf kelimesi az " + uy.length);
      if (lv.bolum && uy.filter(function (w) { return w.b === lv.bolum; }).length < 2) lb.push("B" + lv.id + " grubun harf kelimesi az");
    });
    yaz((lb.length ? "HATA icerik bolumler: " + lb.join(" | ") : "icerik bolumler: ok"));
    yaz("can sabiti: " + CONFIG.LIVES);
    yaz("can gec: " + CONFIG.LIVES_LATE + " " + CONFIG.LIVES_LATE_FROM + " orta: " + CONFIG.LIVES_MID + " " + CONFIG.LIVES_MID_FROM);
  }

  function brickTests() {
    function mk(rows) { return World.fromLevel({ map: rows }); }
    var rows = [];
    for (var i = 0; i < 15; i++) rows.push("....................");
    rows[14] = rows[13] = "####################";
    rows[10] = ".....===............";
    rows[12] = "..P.................";
    function bricks(w) { return w.tiles.map(function (r) { return r.join(""); }).join("").split("=").length - 1; }
    function jumpAt(x, y) {
      var w = mk(rows), p = w.player, minY = 1e9; p.x = x; p.y = y;
      for (var f = 0; f < 5; f++) { I.endFrame(); w.update(DT); }
      var y0 = p.y;
      I.jump = true; I.jumpPressed = true; w.update(DT); I.endFrame();
      for (f = 0; f < 60; f++) { w.update(DT); minY = Math.min(minY, p.y); }
      I.reset();
      return { n: bricks(w), parts: p.brickBroken, rise: y0 - minY };
    }
    var a = jumpAt(6 * T + 6, 12 * T), b = jumpAt(6 * T - 12, 12 * T), c = jumpAt(6 * T + 6, 10 * T - 30), d = jumpAt(12 * T, 12 * T);
    log("tugla alttan: " + a.n + " (2 beklenir), iki karo arasi: " + b.n + " (2), ustten: " + c.n + " (3), bos ziplama: " + d.n + " yukselme " + d.rise.toFixed(1));
    var w = mk(rows), p = w.player; p.x = 4 * T - 40; p.y = 10 * T + 3; p.vy = 0;
    I.right = true; for (var f = 0; f < 12; f++) w.update(DT); I.reset();
    log("yandan: " + bricks(w) + " (3)");
    w = mk(rows); log("yeniden kurulum: " + bricks(w) + " (3)");
  }

  // Dur ve zıpla: koşarak başlayan zıplama balona vurmaz, içinden geçer (fastBubble)
  function bubbleSpeedTests() {
    var I = Input, rows = [], o = [];
    for (var i = 0; i < 15; i++) rows.push("....................");
    rows[14] = rows[13] = "####################";
    rows[9] = "..........W.........";
    rows[12] = "..P.................";
    function tryJump(vx) {
      var w = World.fromLevel({ map: rows }), p = w.player, b = w.bubbles[0], hit = 0, pass = 0;
      b.setText("cat");
      p.x = b.cx - p.w / 2; p.y = 13 * T - p.h;
      I.reset();
      for (var f = 0; f < 5; f++) { w.update(DT); I.endFrame(); }
      p.vx = vx; I.right = vx > 0;
      I.jump = true; I.jumpPressed = true;
      for (f = 0; f < 40; f++) {
        w.update(DT); I.endFrame();
        if (w.touchingBubble()) hit++;
        if (w.fastBubble) pass++;
      }
      I.reset();
      return (hit > 0) + "/" + (pass > 0);
    }
    o.push("duran=" + tryJump(0));
    o.push("yavas=" + tryJump(80));
    o.push("kosan=" + tryJump(CONFIG.RUN_SPEED));
    log("dur ve zipla: " + o.join(" "));
  }

  // Dokunmatik zıplama: iOS'ta pointerup gelmeyen parmak butonu takılı bırakmamalı
  function touchTests() {
    var I = Input, b = document.getElementById("btn-jump"), o = [];
    function pe(type, id, primary) {
      b.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: "touch", isPrimary: primary !== false, bubbles: true, cancelable: true }));
    }
    I.reset();
    pe("pointerdown", 11); o.push("ilk=" + I.jumpPressed); I.endFrame();
    // pointerup gelmedi (iOS): parmak kalktı ama kayıt kaldı
    pe("pointerdown", 12); o.push("ikinci=" + I.jumpPressed); I.endFrame();
    pe("pointerup", 12);
    o.push("birakinca=" + I.jump + "/" + b.classList.contains("pressed"));
    pe("pointerdown", 13);
    window.dispatchEvent(new Event("touchend")); // touches yok: sayılmaz
    o.push("ucuncu=" + I.jumpPressed); I.endFrame();
    // İki parmak: ikinci parmak (isPrimary=false) ilkini silmez
    pe("pointerdown", 14, false); o.push("iki parmak=" + I.jumpPressed + "/" + I.jump); I.endFrame();
    pe("pointerup", 13); o.push("biri kalkinca=" + I.jump); pe("pointerup", 14);
    o.push("hepsi=" + I.jump);
    I.reset();
    log("dokunmatik ziplama: " + o.join(" "));
  }

  // Hamburger, büyüme/küçülme, yıldız, bonus, bayrak puanı, avatar
  function featureTests() {
    var rows = [];
    for (var i = 0; i < 15; i++) rows.push("....................");
    rows[14] = rows[13] = "####################";
    rows[9] = ".....M..............";
    rows[12] = "..P.................";
    var w = World.fromLevel({ map: rows }), p = w.player, f;
    p.x = 5 * T + 6; for (f = 0; f < 5; f++) w.update(DT);
    I.jump = true; I.jumpPressed = true; for (f = 0; f < 60; f++) { w.update(DT); I.endFrame(); } I.reset();
    for (f = 0; f < 30; f++) w.update(DT);
    log("hamburger: buyuk=" + p.big + " kutu=" + p.w + "x" + p.h + " yerde=" + p.onGround + " ayak=" + (p.y + p.h) + " (468) karo=" + w.tiles[9][5]);
    p.setBig(false, w); for (f = 0; f < 5; f++) w.update(DT);
    log("kuculme: buyuk=" + p.big + " kutu=" + p.w + "x" + p.h + " ayak=" + (p.y + p.h) + " (468)");

    Game.startLevel(2);
    var run = Game.run; w = run.world; p = w.player; w.enemies = []; w.shots = []; run.lives = 5;
    p.setBig(true, w); p.hurt = true; step(1);
    log("can kaybinda kuculme: hasar buyuk=" + p.big + " can=" + run.lives);
    p.setBig(true, w); p.y = w.pixelHeight + 200; step(2);
    log("can kaybinda kuculme: dusme buyuk=" + p.big + " can=" + run.lives);

    var s0 = run.score, st = w.stars[0];
    p.x = st.x; p.y = st.y; p.vy = 0; step(1);
    log("yildiz: +" + (run.score - s0) + " (10)");

    function jumpBonus(q, right) {
      var b = q.bubbles.filter(function (x) { return (x.word.en === q.word.en) === right; })[0];
      p.x = b.cx - p.w / 2; p.y = (Math.floor(b.cy / T) + 4) * T - p.h; p.vx = p.vy = 0; p.onGround = false; p.invuln = 9;
      step(4);
      I.jump = true; I.jumpPressed = true; step(30); I.reset(); step(20);
    }
    log("bonus sayisi: " + run.bonus.length + " (3) tabela=" + w.bonusSigns.length);
    w.stars.forEach(function (x) { x.taken = true; });
    var l0 = run.lives; s0 = run.score; jumpBonus(run.bonus[0], true);
    log("bonus dogru: +" + (run.score - s0) + " (200) can degisimi=" + (run.lives - l0));
    s0 = run.score; jumpBonus(run.bonus[1], false);
    log("bonus yanlis: +" + (run.score - s0) + " (0) can degisimi=" + (run.lives - l0) + " kapandi=" + run.bonus[1].done + " hata=" + run.errors);
    // Bütün aşamalar bittikten sonra da bonus seçilebilir, normal balon seçilemez
    run.allFound = true; s0 = run.score; jumpBonus(run.bonus[2], true);
    log("sonda bonus: +" + (run.score - s0) + " (200)");

    function flagRun(jump) {
      Game.startLevel(0);
      var r = Game.run, w = r.world, p = w.player;
      w.enemies = []; w.shots = []; r.allFound = true; w.flag.open = true;
      p.x = w.flag.x - (jump ? 92 : 60); p.y = w.flag.baseY - p.h; p.vx = jump ? 220 : 0; p.onGround = true;
      for (var f = 0; f < 120 && !w.entering; f++) { I.right = true; if (jump) { I.jump = true; I.jumpPressed = f === 0; } step(1); }
      I.reset();
      var pts = r.flagPoints;
      for (f = 0; f < 600 && Game.state === "playing"; f++) step(1);
      return pts + "/" + Game.state + "/" + (r.score >= pts);
    }
    log("bayrak yerden: " + flagRun(false) + " (100) ziplayarak: " + flagRun(true) + " (400-500)");
    Game.startLevel(0);
    w = Game.run.world; w.enemies = []; w.shots = []; w.player.x = w.flag.x; w.player.y = w.flag.baseY - 60; step(20);
    log("kilitliyken bayrak: puan=" + Game.run.flagPoints + " giris=" + !!w.entering);

    var cv = document.createElement("canvas").getContext("2d"), kinds = { kiz: {}, erkek: {}, "": {} }, n = 0;
    Object.keys(kinds).forEach(function (g) {
      for (var k = 0; k < 30; k++) {
        var a = Entities.makeAvatar("Deneme" + k, g); kinds[g][a.hairStyle] = 1;
        var pl = new Entities.Player(50, 50); pl.avatar = a; pl.draw(cv); n++;
      }
    });
    log("avatar: cizilen=" + n + " kiz=" + Object.keys(kinds.kiz).sort().join(",") + " erkek=" + Object.keys(kinds.erkek).join(",") + " notr=" + Object.keys(kinds[""]).join(","));
    // Gerçek liste yalnız sayıyla denetlenir (tests/sunucu.js uydurma); testler uydurma adlarla sürer
    var G = window.__srv.gercek;
    log("ogrenci listesi: sayi=" + G.sayi + " tekrar=" + G.tekrar + " bicim=" + G.bicim + " turu yazilmamis=" + G.tursuz + " fazla=" + G.fazla + " canavar=" + G.canavar + " uydurma=" + (STUDENTS_2.length === G.sayi && STUDENTS_2.every(function (s) { return /^ÖĞRENCİ /.test(s); })));
  }

  // Sarmaşık (js/vine.js): tuğla, tırmanma, kelimeler, düşünce kapanma
  function vineTests() {
    var o = [], w, p, r, v, f, x;
    function fresh() {
      Grades.set(2); Game.startLevel(0);
      r = Game.run; w = r.world; p = w.player; v = w.vine; w.enemies = []; w.shots = [];
    }
    function under() { p.x = v.x - p.w / 2; p.y = v.groundY - p.h; p.vx = p.vy = 0; I.reset(); step(5); }
    function onStep() { under(); p.y = v.spec.step * T - p.h; step(5); }
    function hit() { I.jump = true; I.jumpPressed = true; step(20); I.reset(); step(40); }
    function climb(n) { I.jump = true; for (f = 0; f < n && v.state !== "arrived"; f++) step(1); I.reset(); step(10); return f; }
    fresh(); under();
    climb(60); o.push("tuglasiz=" + v.state + "/" + (p.y > v.groundY - 200));
    fresh(); onStep(); hit(); o.push("vurunca=" + v.state);
    step(200); o.push("buyudu=" + v.state);
    under(); I.right = true; I.jump = true; step(20); o.push("kosarken=" + !!p.climbing); I.reset();
    under(); I.jump = true; step(60); I.reset(); step(30);
    var y0 = p.y; step(60); o.push("asili=" + (!!p.climbing && p.y === y0));
    I.left = true; step(40); I.reset(); step(60); o.push("birakti=" + !p.climbing + "/" + v.state);
    under(); climb(600); o.push("tepe=" + v.state + " ayakta=" + (p.onGround && p.y + p.h === v.topY));
    step(200);
    o.push("kelime=" + r.vine.words.length + " hud=" + /Sarmaşık/.test(document.getElementById("hud-stage").textContent) + " hedefte=" + r.vine.words.filter(function (a) { return r.targets.indexOf(a) >= 0; }).length);
    function bump(b) {
      p.x = b.cx - p.w / 2; p.y = (Math.floor(b.cy / T) + 4) * T - p.h; p.vx = p.vy = 0; p.onGround = false; I.reset(); step(4);
      I.jump = true; I.jumpPressed = true; step(30); I.reset(); step(30);
    }
    function bubble(right) {
      var t = r.vine.words[r.vine.i].en;
      return r.vine.bubbles.filter(function (b) { return b.state === "idle" && (b.word.en === t) === right; })[0];
    }
    w.stars.forEach(function (s) { s.taken = true; });
    var s0 = r.score, l0 = r.lives;
    bump(bubble(true)); o.push("dogru=+" + (r.score - s0) + "/" + r.vine.i);
    s0 = r.score; bump(bubble(false)); o.push("yanlis=+" + (r.score - s0) + "/" + r.vine.i + " can=" + (r.lives - l0) + " hata=" + r.errors);
    for (x = 0; x < 12 && !r.vine.over; x++) { step(100); bump(bubble(true)); }
    o.push("bitti=" + r.vine.over + "/" + r.vine.right + " kalan=" + r.vine.bubbles.filter(function (b) { return b.state === "idle"; }).length + " asama=" + r.phase + "/" + r.qIndex);
    // Düşme
    fresh(); onStep(); hit(); step(200); under(); climb(600); step(60);
    p.x = v.x + 2.9 * T + 18; step(200);
    o.push("dusunce=" + v.state + "/" + r.vine.over + " can=" + (r.lives - (r.level.lives || CONFIG.LIVES)));
    step(150); under(); climb(400); o.push("tekrar=" + v.state + "/" + (p.y > v.groundY - 200));
    fresh(); onStep(); hit(); step(200); under(); I.jump = true; step(60); p.takeHit(null); o.push("hasar=" + !p.climbing); I.reset(); step(60);
    fresh(); o.push("yeniden=" + v.state + "/" + r.vine.i);
    p.setBig(true, w); onStep(); hit(); step(200); under(); climb(600); o.push("buyuk=" + v.state);
    // Her bölümde: yer, basamaktan vurma, gerçek tırmanma, tepede her platforma erişim
    (function () {
      var n = 0, bad = [], mid = [];
      LEVELS.forEach(function (lv, i) {
        Game.startLevel(i);
        r = Game.run; w = r.world; p = w.player; v = w.vine; w.enemies = []; w.shots = [];
        if (!v) { bad.push(lv.id + " yok"); return; }
        var s = lv.vine, B = "B" + lv.id + " ";
        mid.push(Math.round(100 * (s.col - lv.regions[0].start) / (lv.regions[0].end - lv.regions[0].start)));
        if (lv.map[s.row][s.col] !== "Y" || lv.map.join("").split("Y").length !== 2) bad.push(B + "Y");
        if (lv.map[s.row][s.col - 1] !== "=" || lv.map[s.row][s.col + 1] !== "=") bad.push(B + "yaninda tugla yok");
        if (s.ground - s.row < 6) bad.push(B + "alcak");
        var ee = explore(lv, { noBricks: true, open: 0 });
        if (!ee.seen[s.col + "," + s.step]) bad.push(B + "basamaga cikilamiyor");
        if (!ee.hitY) bad.push(B + "Yye vurulamiyor");
        lv.map.forEach(function (row, y) { for (var x2 = 0; x2 < row.length; x2++) if (y < s.extra && ee.seen[x2 + "," + y] && row[x2] === "-") bad.push(B + "sarmasiksiz " + x2); });
        // tırmanma
        p.x = v.x - p.w / 2; p.y = s.step * T - p.h; p.vx = p.vy = 0; I.reset(); step(5);
        hit(); step(250);
        p.x = v.x - p.w / 2; p.y = v.groundY - p.h; step(5); climb(900);
        if (v.state !== "arrived" || !p.onGround) bad.push(B + "tepeye cikilamadi " + v.state);
        if (r.vine.words.length < 6) bad.push(B + "kelime " + r.vine.words.length);
        // tepede gezinme: sarmaşığın tepesinden başlayarak
        var lt = {}; for (var k2 in lv) lt[k2] = lv[k2];
        lt.map = lv.map.map(function (row, y) { row = row.replace("P", "."); return y === s.top - 1 ? row.slice(0, s.col) + "P" + row.slice(s.col + 1) : row; });
        var et = explore(lt, { noBricks: true, open: 0 });
        s.bubbles.forEach(function (b) { if (!et.seen[b.col + "," + (b.row + 4)]) bad.push(B + "tepe platformu " + b.col); });
        if (!bad.length) n++;
      });
      if (bad.length) log("HATA sarmasik: " + bad.join(" | "));
      o.push("bolum=" + n + "/" + LEVELS.length + " orta=" + mid.join(","));
    })();
    log("sarmasik: " + o.join(" "));
  }

  function groundUnder(w, b) {
    var c = Math.floor(b.cx / T), r = Math.floor(b.cy / T);
    for (var d = 1; d < 6; d++) if (w.isSolid(c, r + d)) return (r + d) * T;
    return null;
  }
  function step(n) { for (var i = 0; i < n; i++) { if (Game.state === "teacher" && !window.__keepCard) Game.closeTeacher(); if (Game.state === "news") Game.closeNews(); window.__u(DT); I.endFrame(); } }
  // secim: kıyafet ve hayvan takılı oynanır (oynaHayvan); her balondan sonra ve okul sahnesinde çizilir
  function playLevel(i, secim, onek) {
    if (secim) Kiyafet.sec(secim);
    var gun = SaveData.load().gun; // giriş yapmış öğrenci günlük süreyi doldurup çıkışa düşmesin: oynanan süre sonda geri alınır
    Game.startLevel(i);
    var run = Game.run, w = run.world, fails = 0, guard = 0, jumpFail = 0;
    var hv = w.hayvan;
    w.enemies = []; w.shots = [];
    while (!run.allFound && guard++ < 60 && Game.state === "playing") {
      var want;
      if (run.phase === 0) want = run.assign.filter(function (a) { return a.word.en === run.targets[run.qIndex].en; })[0];
      else if (run.phase === 1) want = run.assign.filter(function (a) { return a.word.en === run.fillQs[run.fIndex].a; })[0];
      else want = run.assign.filter(function (a) { return a.token === run.sentences[run.sIndex].tokens[run.built] && run.resolved.indexOf(a.bubble) < 0; })[0]; // harfler yinelenebilir
      step(260); run.timeLeft = run.timeLimit; var b = want.bubble, gy = groundUnder(w, b), p = w.player, before = run.resolved.length, ph = run.phase, si = run.sIndex;
      if (gy == null) { log("  zemin yok B" + (i+1) + " sutun " + b.cx / T); fails++; break; }
      p.x = b.cx - p.w / 2; p.y = gy - p.h; p.vx = p.vy = 0; p.invuln = 5; p.jumpFromX = null; run.timeLeft = run.timeLimit; step(3);
      I.jump = true; I.jumpPressed = true; var L0 = run.lives, c0 = Math.floor(b.cx / T); step(22); I.reset(); p.x = w.spawn.x; p.y = w.spawn.y; p.vx = p.vy = 0; p.jumpFromX = null; step(15); if (run.lives < L0) log("  can kaybi B" + (i + 1) + " asama " + ph + " sutun " + c0 + " dusme=" + (gy / T) + " karo=" + w.tileAt(c0, gy / T) + " cokenblok=" + !!w.crumbleAt[c0 + "," + (gy / T)] + " y=" + p.y.toFixed(0) + " sure=" + run.timeLeft.toFixed(0) + " state=" + Game.state);
      if (secim) window.__r(Engine.ctx);
      if (run.resolved.length === before && run.phase === ph && run.sIndex === si && !run.allFound) {
        jumpFail++;
      }
    }
    var errors = run.errors, flagState = Game.state;
    // okul öncesi: kapıya değmek tek başına bitirmemeli kontrolü ayrı
    var p2 = w.player; p2.x = w.flag.x - T * 4; p2.y = w.flag.baseY - p2.h; p2.vx = p2.vy = 0; p2.invuln = 0;
    var entered = -1, t0 = run.timeLeft, t1, f;
    for (f = 0; f < 600 && Game.state === "playing"; f++) {
      I.right = !w.entering;
      step(1);
      if (secim && f % 20 === 0) window.__r(Engine.ctx);
      if (w.entering && entered < 0) { entered = f; t0 = run.timeLeft; }
    }
    I.reset();
    var gd = SaveData.load(); gd.gun = gun; SaveData.save(gd);
    log((onek || "") + "oyna" + (secim ? " hayvan" : "") + " B" + LEVELS[i].label + ": son=" + Game.state + " yanlis=" + errors + " kafaVurulamayan=" + jumpFail + " giris@" + entered + " sure=" + (f - entered) + " kare, zaman durdu=" + (run.timeLeft === t0) + " can=" + run.lives +
      (secim ? " hayvan=" + (w.hayvan ? w.hayvan.tur + "/" + (w.hayvan === hv && hv.tur === secim.hayvan && giyili(w.player, secim)) : "yok") : ""));
  }
  function lockedTest() {
    Game.startLevel(0);
    var w = Game.run.world, p = w.player;
    w.enemies = []; w.shots = [];
    p.x = w.school.door.x + 10; p.y = w.school.baseY - p.h; step(60);
    log("kilitliyken okul: state=" + Game.state + " entering=" + !!w.entering);
    var gy = [];
    LEVELS.forEach(function (lv, i) {
      Game.startLevel(i);
      var w = Game.run.world, up = w.enemies.filter(function (e) { return e.y < w.baseRow * T; }).length;
      gy.push(up + "/" + w.enemies.length + (w.camera.y !== w.maxCameraY() ? " KAM" : ""));
    });
    log("gokyuzunde canavar/toplam: " + gy.join(" "));
  }

  // Giriş kuralları, kayıt, öğretmen şifresi, rapor
  function gradeTests() {
    function $(id) { return document.getElementById(id); }
    function login(name) {
      $("menu-student2").click();
      $("student-name").value = name;
      $("student-form").dispatchEvent(new Event("submit", { cancelable: true }));
      return UI.currentScreen;
    }
    function admin(pw) {
      $("menu-admin").click();
      $("admin-pass").value = pw;
      $("admin-form").dispatchEvent(new Event("submit", { cancelable: true }));
      return UI.currentScreen;
    }
    function report() { Game._test.showReport(); }
    log("sifre: oyunda=" + ("ADMIN_PASSWORD" in window) + " dosyadan=" + admin("deneme") + "/" + /internetteki sitede/.test($("admin-error").textContent) + " bos=" + admin(""));
    // 2. ve 3. sınıf: eski oyunun (4., 5. sınıf) düğmesi, sekmesi ve verisi yok
    log("siniflar: list=" + Grades.list.join() + " get=" + [5, 4, 2, undefined].map(function (g) { return Grades.get(g).grade; }).join() +
      " eski dugme=" + ["menu-student5", "menu-student4", "report-tab5", "report-tab4"].filter($).length + " eski veri=" + ["THEMES_4", "SENTENCES_4", "STUDENTS", "STUDENTS_4", "KONUSMA_4", "KONUSMA_2", "AVATARS_5"].filter(function (k) { return k in window; }).length);
    $("menu-student2").click();
    log("giris basligi: " + $("student-title").textContent + " / " + $("menu-student2").textContent + " / " + document.title);
    SaveData.listUsers(2).forEach(function (n) { SaveData.removeUser(n, 2); });
    log("kayitsiz: " + ["7", "qqwwzz yok", "12", ""].map(login).join(",") + " etiket=" + $("student-label").textContent);
    log("giris: " + login("  " + STUDENTS_2[0].toLocaleLowerCase("tr-TR").replace(" ", "  ") + " ") + " ad=" + (SaveData.getUser() === STUDENTS_2[0]) + " bolum=" + LEVELS.length + " kart=" + document.querySelectorAll(".level-card").length);
    var u0 = SaveData.load().unlocked;
    SaveData.setLevelResult(1, 2, 50);
    $("map-back").click();
    log("acilan=" + u0 + " tekrar: " + login(STUDENTS_2[0]) + " acilan=" + SaveData.load().unlocked + " kullanici=" + SaveData.listUsers(2).length +
      " anahtar=" + (localStorage.getItem("minikKasifler.v1.sinif2.ogrenci." + STUDENTS_2[0]) !== null) + "/" + Object.keys(localStorage).filter(function (k) { return k.indexOf("minikKasifler.") !== 0; }).length);
    $("map-back").click();
    // Duraklat > Çıkış: ana menüye döner, öğrenci çıkış yapmış olur, kayıt değişmez
    login(STUDENTS_2[0]); Game.startLevel(0); step(5);
    var b4 = JSON.stringify(SaveData.loadUser(STUDENTS_2[0], 2)), eng = Game.state;
    Game.pause(); var ps = Game.state + "/" + UI.currentScreen;
    $("pause-exit").click();
    log("durakta cikis: " + eng + " " + ps + " " + Game.state + "/" + UI.currentScreen + " kullanici=" + SaveData.getUser() + " kayit=" + (JSON.stringify(SaveData.loadUser(STUDENTS_2[0], 2)) === b4) + " hud=" + !$("hud").classList.contains("hidden") + " duraklat=" + !$("btn-pause").classList.contains("hidden"));
    log("okul adi: " + Entities.schoolName());
    log("hepsi girer: " + STUDENTS_2.filter(function (s) { var r = login(s) === "map"; $("map-back").click(); return r; }).length + " ogrenci=" + STUDENTS_2.length);
    report();
    $("report-tab2").click();
    var hd = [].map.call(document.querySelectorAll("#report-table thead th"), function (e) { return e.textContent; }).join("|");
    var sut = document.querySelectorAll("#report-table thead th").length, hucre = document.querySelector("#report-table tbody tr").children.length;
    log("rapor: " + document.querySelectorAll("#report-table tbody tr").length + "/" + document.querySelectorAll(".lv-head").length + " (" + STUDENTS_2.length + "/" + LEVELS.length + ") sutun esit=" + (sut === hucre) +
      " telaffuz/konusma=" + /Telaffuz|Konuşma/.test(hd) + " canavar/sokak=" + (/Kelime Canavarı/.test(hd) && /Sokak Kahramanı/.test(hd)));
    // CSV: indirilen metin; başlık ve satır aynı sayıda sütun, telaffuz / konuşma yok
    var csv = "", B0 = window.Blob, cu = URL.createObjectURL, ck = HTMLAnchorElement.prototype.click, dosya = "";
    window.Blob = function (p) { csv = p.join(""); }; URL.createObjectURL = function () { return "#"; };
    HTMLAnchorElement.prototype.click = function () { dosya = this.download; };
    try { $("report-csv").click(); } finally { window.Blob = B0; URL.createObjectURL = cu; HTMLAnchorElement.prototype.click = ck; }
    var st = csv.replace(/^﻿/, "").trim().split(/\r?\n/).filter(function (x) { return !/^sep=/.test(x); }), kac = st.map(function (x) { return x.split(";").length; });
    log("csv: satir=" + st.length + " sutun=" + kac[0] + " esit=" + kac.every(function (k) { return k === kac[0]; }) + " telaffuz/konusma=" + /Telaffuz|Konuşma/.test(st[0]) + " zor=" + /BZ1.*BZ5/.test(st[0]) + " ad=" + /^minik-kasifler-rapor-/.test(dosya));
    $("report-back").click();
    STUDENTS_2.forEach(function (x) { SaveData.removeUser(x, 2); });
    log("silinince: " + SaveData.listUsers(2).length + " (0)");
  }

  // Adem Hoca: her bölümün her aşamasında var (teacherSpots), yere basıyor, değince kart açılıyor, can ve puan değişmiyor
  function teacherTests() {
    function txt(id) { return document.getElementById(id).textContent; }
    var bad = [], n = [], clues = 0, minGap = 99;
    THEMES.forEach(function (t) {
      if (!t.tips || t.tips.length < 3) bad.push("bilgi az " + t.id);
      // Her İngilizce bilgi cümlesinin Türkçe çevirisi ve açıklaması olur
      (t.tips || []).forEach(function (x) {
        if (!x.en || !x.tr || !x.ceviri || x.ceviri === x.en) bad.push("ceviri yok " + x.en); else clues++;
      });
    });
    LEVELS.forEach(function (lv, i) {
      Game.startLevel(i);
      var w = Game.run.world, e = explore(lv, { noBricks: true, open: 2 });
      n.push(w.teachers.length);
      if ((lv.teacherSpots || []).length !== 3 || lv.teacherSpots.some(function (s, k) { return s.col < lv.regions[k].start || s.col > lv.regions[k].end; })) bad.push("B" + lv.id + " teacherSpots");
      // Bulut dışında hiçbir şey engellenmemeli: balon, tuğla, hamburger, kule uzak; kapılar aşılamaz; balon ve hamburger erişilir
      var e0 = explore(lv, { noBricks: true, open: 0 }), e1 = explore(lv, { noBricks: true, open: 1 }), eg = explore(lv, { noBricks: false, open: 0 });
      var fc = Math.floor(w.flag.x / T), BL = "B" + lv.id + " ";
      if (Math.max(maxCol(e0.seen), maxCol(eg.seen)) > lv.gateCols[0] || maxCol(e1.seen) > lv.gateCols[1]) bad.push(BL + "kapi asildi");
      if (maxCol(e.seen) < fc + 8 || maxCol(explore(lv, { noBricks: true, open: 2, big: true }).seen) < fc + 8) bad.push(BL + "okula varilamiyor");
      // uzatılmış haritalar (17-20) da: kapılara ve tuğlalarla okula varılır
      if (maxCol(e0.seen) < lv.gateCols[0] - 1 || maxCol(e1.seen) < lv.gateCols[1] - 1) bad.push(BL + "kapiya varilamiyor");
      if (maxCol(explore(lv, { noBricks: false, open: 2 }).seen) < fc + 8) bad.push(BL + "okula varilamiyor (tuglali)");
      e.bubbles.forEach(function (b) {
        var bc = Math.floor(b.cx / T), br = Math.floor(b.cy / T), ok = false;
        for (var d = 2; d <= 4; d++) if (e.seen[bc + "," + (br + d)]) ok = true;
        if (!ok) bad.push(BL + "balon erisilemez " + bc);
      });
      var burger = false;
      lv.map.forEach(function (row, y) {
        for (var x = 0; x < row.length; x++) {
          if (row[x] === "M") for (var d = 2; d <= 4; d++) if (eg.seen[x + "," + (y + d)]) burger = true;
          if (row[x] === "-" && y >= lv.vine.extra && y < lv.skyRows && !e.seen[x + "," + y]) bad.push(BL + "gokyuzu erisilemez " + x + "," + y);
        }
      });
      if (!burger) bad.push(BL + "hamburgere erisilemiyor");
      if (!eg.ate || !explore(lv, { noBricks: true, keepBurger: true, open: 0 }).ate) bad.push(BL + "hamburgere vurulamiyor");
      w.teachers.forEach(function (t) {
        var r = t.baseY / T, near = 99;
        for (var y = r - 5; y < r + 2; y++) for (var x = t.col - 8; x <= t.col + 8; x++) {
          var ch = (lv.map[y] || "")[x];
          if (ch && "W=MYSC^HVBG".indexOf(ch) >= 0) near = Math.min(near, Math.abs(x - t.col));
        }
        minGap = Math.min(minGap, near);
        if (near < 5) bad.push(BL + "ogretmen engele yakin " + near);
        for (var q = -2; q <= 2; q++) if (lv.map[r + 2][t.col + q] !== "#" || lv.map[r + 1][t.col + q] !== ".") bad.push(BL + "bulutun alti kapali");
      });
      w.teachers.forEach(function (t) {
        var c = Math.floor((t.x + t.w / 2) / T), r = t.baseY / T;
        if (!w.isOneWayTile(c, r)) bad.push("B" + lv.id + " ogretmen havada");
        if (!e.seen[c + "," + r]) bad.push("B" + lv.id + " ogretmene erisilemiyor " + c);
      });
    });
    log((bad.length ? "HATA ogretmen: " + bad.join(" | ") : "ogretmen: ok ceviri=" + clues + " aralik=" + minGap) + " sayi=" + n.join(","));

    Game.startLevel(0);
    var run = Game.run, w = run.world, p = w.player, t = w.teachers[0], o = [];
    w.enemies = []; w.shots = [];
    window.__keepCard = true;
    step(30); o.push(Game.state);
    var gy = t.baseY + 2 * T, f, L = run.lives, S0 = run.score;
    function place(x, y) { p.x = x; p.y = y - p.h; p.vx = p.vy = 0; p.onGround = false; p.invuln = 0; step(8); }
    // Altından koşarak geçmek ve önünden zıplamak kartı açmaz
    place(t.platform.x - 60, gy);
    I.right = true; for (f = 0; f < 70 && Game.state === "playing"; f++) step(1); I.reset();
    o.push("altindan=" + Game.state + "/" + (p.x > t.platform.x + t.platform.w));
    place(t.platform.x - 110, gy); step(10);
    I.right = true; I.jump = true; I.jumpPressed = true;
    for (f = 0; f < 110 && Game.state === "playing"; f++) step(1);
    I.reset();
    o.push("kosarken=" + Game.state);
    // Alttan zıplayıp buluta çıkmak, durunca kart
    place(t.platform.x + 12, gy); step(20);
    I.jump = true; I.jumpPressed = true; step(40); I.reset();
    for (f = 0; f < 90 && Game.state === "playing"; f++) step(1);
    o.push("cikinca=" + Game.state + "/" + UI.currentScreen + " ayak=" + (p.y + p.h === t.baseY));
    var tl = run.timeLeft;
    step(120); o.push("sure durdu=" + (tl === run.timeLeft));
    o.push("metin=" + !!(txt("teacher-hint") && txt("teacher-tip")));
    // English clue yok; İngilizce bilgi cümlesinin hemen altında çevirisi
    var tip = run.theme.tips[run.tipIndex % run.theme.tips.length], cv = document.getElementById("teacher-tip-ceviri");
    o.push("ceviri=" + (txt("teacher-tip-ceviri") === tip.ceviri && cv.previousElementSibling.id === "teacher-tip") + " clue=" + !!document.getElementById("teacher-clue"));
    Game.closeTeacher(); step(90); o.push("ustundeyken=" + Game.state);
    place(t.platform.x - 80, gy); step(10); place(t.platform.x + 20, t.baseY); step(40); o.push("yeniden=" + Game.state);
    Game.closeTeacher();
    place(t.platform.x - 60, gy); step(30);
    var cv = document.getElementById("game"), rc = cv.getBoundingClientRect(), k = rc.width / 960;
    cv.dispatchEvent(new PointerEvent("pointerdown", { clientX: rc.left + (t.x + 17 - w.camera.x) * k, clientY: rc.top + (t.y + 50 - w.camera.y) * k }));
    o.push("dokununca=" + Game.state);
    step(40); I.jumpPressed = true; step(1); I.reset(); o.push("bosluk=" + Game.state);
    o.push("can=" + (run.lives - L) + " puan=" + (run.score - S0));
    window.__keepCard = false;
    log("ogretmen karti: " + o.join(" "));

    var empty = 0;
    LEVELS.forEach(function (lv, i) {
      Game.startLevel(i);
      var ts = Game.run.world.teachers[0];
      if (!ts) { empty++; return; }
      Game.run.world.enemies = []; Game.run.world.shots = [];
      window.__keepCard = true;
      Game.run.world.player.x = ts.x + 5; Game.run.world.player.y = ts.baseY - 30; step(60);
      if (Game.state !== "teacher" || /undefined|null/.test(txt("screen-teacher"))) empty++;
      window.__keepCard = false;
    });
    log("kart acilmayan bolum: " + empty + " baslik=" + txt("teacher-title"));
  }

  // Ortak kayıt: gerçek api/kayit.js, bellekte sahte Redis ile. Bütün sözler (promise) sayfa kapanmadan çözülür.
  function cloudTests() {
    var B = Birlestir, srv = window.__srv, o = [];
    function call(body, ip) {
      return new Promise(function (ok) {
        var res = { setHeader: function () { }, end: function (t) { ok({ status: res.statusCode, body: JSON.parse(t) }); } };
        srv.handler({ method: "POST", headers: { "x-real-ip": ip || "1" }, body: body }, res);
      });
    }
    var st = STUDENTS_2[0], id5 = B.idFor(st, 2), n4 = STUDENTS_2[6], id4 = B.idFor(n4, 2), ids = {};
    STUDENTS_2.concat([B.OGRETMEN_NAME]).forEach(function (s) { ids[B.idFor(s, 2)] = 1; });
    log("bulut kod: ayri=" + (Object.keys(ids).length === STUDENTS_2.length + 1) + " harf=" + (B.idFor(st.toLocaleLowerCase("tr-TR"), 2) === id5) + " adsiz=" + (id5.indexOf(st) < 0) +
      " on ek=" + Object.keys(ids).every(function (k) { return /^2-/.test(k); }) + " sinifsiz=" + (B.idFor(st) === id5 && B.idFor(st, 4) === id5) +
      " hoca=" + [B.OGRETMEN_NAME, "OGRETMEN", " öğretmen ", "Müzeyyen Hoca", "Adem Hoca", "Öğret"].map(B.isOgretmen).join());
    var old = B.sanitize({ unlocked: 3, stars: { 1: 3, 2: 2 }, best: { 1: 500 }, plays: 4, wins: 2, mistakes: 1, tries: { 1: 4 } }, "cihaz1");
    var two = B.sanitize({ unlocked: 2, stars: { 1: 2 }, best: { 1: 700 }, plays: 3, wins: 1, mistakes: 5, tries: { 1: 3 } }, "cihaz2");
    var m = B.merge(B.merge(old, two), two);
    log("birlestir: " + [m.unlocked, m.stars[1], m.stars[2], m.best[1], m.plays, m.wins, m.mistakes, m.tries[1]].join(",") + " (3,3,2,700,7,3,6,7)");
    var bad = B.sanitize({ unlocked: 9999, stars: { 1: 99, __proto__x: 5, "999": 1 }, best: { 1: 1e12 }, dev: { "<b>": { plays: 1 } }, lastPlayed: "<script>" });
    log("bozuk veri: " + [bad.unlocked, bad.stars[1], Object.keys(bad.stars).length, bad.best[1], bad.plays, bad.lastPlayed].join(",") + " (41,3,1,1000000,0,)");
    var P = srv.password, p = Promise.resolve();
    function then(fn) { p = p.then(fn); }
    then(function () { srv.off = true; return call({ op: "report", pw: P }); });
    then(function (r) { o.push("dbsiz=" + r.status); srv.off = false; return call({ op: "sync", id: "2-yok", data: {} }); });
    then(function (r) { o.push("listedisi=" + r.status); return call({ op: "sync", id: id5.replace(/^2-/, "4-"), data: {} }); });
    then(function (r) { o.push("baska sinif=" + r.status); return call({ op: "sync", id: id5, data: old }); });
    then(function () { return call({ op: "sync", id: id5, data: two }); });
    then(function (r) { o.push("iki cihaz=" + r.body.data.plays + "/" + r.body.data.stars[1]); return call({ op: "sync", id: id5, data: { epoch: 50, unlocked: 1 } }); });
    then(function (r) { o.push("silinemez=" + r.body.data.epoch + "/" + r.body.data.stars[1]); return call({ op: "report", pw: P.toUpperCase() }); });
    then(function (r) { o.push("rapor=" + r.status + "/" + Object.keys(r.body.records).length); return call({ op: "report", pw: "yanlis" }, "2"); });
    then(function (r) { o.push("yanlis=" + r.status); return call({ op: "report", pw: "EskiSifre" }, "2"); });
    then(function (r) { o.push("dosyadaki sifre=" + r.status); srv.setPassword(""); return call({ op: "report", pw: "" }, "2"); });
    then(function (r) { o.push("tanimsiz=" + r.status + "/" + r.body.error); return call({ op: "resetAll", pw: "EskiSifre" }, "2"); });
    then(function (r) { o.push(r.status); srv.setPassword(P); return call({ op: "reset", id: id5, pw: "" }, "2"); });
    then(function (r) { o.push("sifresiz sifirla=" + r.status); return call({ op: "reset", id: id5, pw: P }); });
    then(function (r) { o.push("sifirla=" + r.body.data.epoch); return call({ op: "sync", id: id5, data: old }); });
    then(function (r) { o.push("eski geri gelmez=" + r.body.data.plays + "/" + r.body.data.epoch); return call({ op: "sync", id: id5, data: { epoch: 1, unlocked: 2, stars: { 1: 1 } } }); });
    then(function (r) { o.push("yeni=" + r.body.data.stars[1]); });
    then(function () {
      srv.redis(["HSET", "mk:kayit", "2-baska", "{}"]);
      return call({ op: "report", pw: P });
    });
    then(function (r) {
      var all = srv.redis(["HGETALL", "mk:kayit"]);
      o.push("liste disi kayit=" + (r.body.records["2-baska"] ? "raporda" : "gizli") + "/" + (all.indexOf("2-baska") >= 0 && all.indexOf(id5) >= 0) +
        " anahtar=" + srv.anahtarlar().every(function (k) { return k.indexOf("mk:") === 0; }));
    });
    for (var k = 0; k < 10; k++) then(function () { return call({ op: "report", pw: "x" }, "3"); });
    then(function () { return call({ op: "report", pw: P }, "3"); });
    then(function (r) { o.push("cok deneme=" + r.status); return call({ op: "sync", id: id5, data: { x: new Array(30000).join("a") } }); });
    then(function (r) { o.push("buyuk=" + r.status); log("sunucu: " + o.join(" ")); o = []; });

    // İstemci: aynı öğrenci iki cihaz, internet kesintisi, öğretmen
    then(function () {
      SaveData.resetUser(n4, 2);
      Bulut._force(true);
      window.fetch = function (u, opt) {
        if (u !== "/api/kayit") return srv.fetch(u, opt);
        if (srv.offline) return Promise.reject(new Error("internet yok"));
        return call(JSON.parse(opt.body), "9").then(function (r) { return { ok: r.status === 200, status: r.status, json: function () { return Promise.resolve(r.body); } }; });
      };
      return call({ op: "sync", id: id4, data: { unlocked: 4, stars: { 1: 3, 2: 3, 3: 1 }, dev: { baska: { plays: 3, wins: 3 } } } });
    });
    then(function () {
      document.getElementById("menu-student2").click();
      document.getElementById("student-name").value = n4;
      document.getElementById("student-form").dispatchEvent(new Event("submit", { cancelable: true }));
      o.push("ilk=" + SaveData.load().unlocked);
      return wait(200); // giriş cihaz sorusu + eşitleme: söz zinciri uzun
    });
    then(function () {
      o.push("baska cihazdan=" + SaveData.load().unlocked + "/" + document.querySelectorAll(".level-card:not(.locked)").length);
      srv.offline = true;
      SaveData.setLevelResult(4, 2, 300); SaveData.recordAttempt(4, true, 1);
      return Bulut.sync(n4, 2);
    });
    then(function (r) { o.push("cevrimdisi=" + r + "/" + Bulut.pending().length + "/" + SaveData.load().unlocked); srv.offline = false; Bulut.flush(); return wait(200); });
    then(function () { o.push("sonra=" + Bulut.pending().length); return call({ op: "report", pw: P }); });
    then(function (r) {
      o.push("sunucuda=" + r.body.records[id4].unlocked + "/" + r.body.records[id4].plays);
      document.getElementById("map-back").click();
      document.getElementById("menu-admin").click();
      document.getElementById("admin-pass").value = "yanlis";
      document.getElementById("admin-form").dispatchEvent(new Event("submit", { cancelable: true }));
      return wait(200);
    });
    then(function () {
      o.push("yanlis sifre=" + UI.currentScreen);
      document.getElementById("admin-pass").value = P;
      document.getElementById("admin-form").dispatchEvent(new Event("submit", { cancelable: true }));
      return wait(200);
    });
    then(function () {
      document.getElementById("report-tab2").click();
      o.push("rapor=" + UI.currentScreen + "/" + /internetten/.test(document.getElementById("report-cloud").textContent));
      o.push("satir=" + document.querySelectorAll("#report-table tbody tr")[6].children[1].textContent);
      window.confirm = function () { return true; };
      document.querySelectorAll("[data-reset]")[6].click();
      return wait(200);
    });
    then(function () {
      o.push("sifirlandi=" + document.querySelectorAll("#report-table tbody tr")[6].children[1].textContent + "/" + SaveData.loadUser(n4, 2).epoch);
      document.getElementById("report-back").click();
      srv.offline = true;
      document.getElementById("menu-admin").click();
      document.getElementById("admin-pass").value = P;
      document.getElementById("admin-form").dispatchEvent(new Event("submit", { cancelable: true }));
      return wait(200);
    });
    then(function () {
      o.push("internetsiz rapor=" + UI.currentScreen + "/" + /ulaşılamadı/.test(document.getElementById("admin-error").textContent));
      document.getElementById("report-back").click();
      log("istemci: " + o.join(" ")); o = [];
      srv.offline = false;
      return call({ op: "resetAll", pw: "yanlis" }, "5");
    });
    then(function (r) {
      o.push("sifresiz=" + r.status);
      srv.redis(["HSET", "mk:kayit", "2-eskiad", "{}"]);
      return call({ op: "sync", id: id4, data: { epoch: 1, unlocked: 6, stars: { 1: 3 } } });
    });
    then(function () {
      SaveData.mergeUser(st, 5, { unlocked: 9, epoch: 1, stars: { 1: 2 } });
      document.getElementById("menu-admin").click();
      document.getElementById("admin-pass").value = P;
      document.getElementById("admin-form").dispatchEvent(new Event("submit", { cancelable: true }));
      return wait(200);
    });
    then(function () {
      var asked = 0;
      window.confirm = function () { return ++asked < 2; };
      document.getElementById("report-reset-all").click();
      o.push("vazgecince=" + asked + "/" + SaveData.loadUser(st, 2).unlocked);
      window.confirm = function () { return true; };
      document.getElementById("report-reset-all").click();
      return wait(80);
    });
    then(function () {
      var flat = srv.redis(["HGETALL", "mk:kayit"]), n = 0, dirty = 0;
      for (var q = 0; q < flat.length; q += 2) { n++; var d = B.sanitize(JSON.parse(flat[q + 1])); if (d.unlocked > 1 || d.epoch < 1) dirty++; }
      o.push("kayit=" + (n === STUDENTS_2.length + STUDENTS_3.length) + " kirli=" + dirty + " cihaz=" + SaveData.loadUser(st, 2).unlocked + " ekran=" + UI.currentScreen);
      return call({ op: "sync", id: id5, data: { epoch: 1, unlocked: 9, stars: { 1: 3 } } });
    });
    then(function (r) {
      o.push("eski cihaz=" + r.body.data.unlocked);
      document.getElementById("report-back").click();
      log("toplu sifirlama: " + o.join(" "));
      SaveData.resetUser(st, 2);
      Bulut._force(false);
      SaveData.removeUser(n4, 2);
    });
    return p;
  }
  // Cihaz sınırı: bir ad en çok 2 cihazdan girer; öğretmen cihazları silebilir
  function deviceTests() {
    var B = Birlestir, srv = window.__srv, o = [], p = Promise.resolve(), P = srv.password;
    function then(fn) { p = p.then(fn); }
    function call(body, ip) {
      return new Promise(function (ok) {
        var res = { setHeader: function () { }, end: function (t) { ok({ status: res.statusCode, body: JSON.parse(t) }); } };
        srv.handler({ method: "POST", headers: { "x-real-ip": ip || "d1" }, body: body }, res);
      });
    }
    function submit(form) { document.getElementById(form).dispatchEvent(new Event("submit", { cancelable: true })); }
    var id = B.idFor(STUDENTS_2[2], 2), n4 = STUDENTS_2[8], id4 = B.idFor(n4, 2); // sunucu adımları 2-4, istemci 8-9
    then(function () { return call({ op: "giris", id: id, cihaz: "aaaaaa1", etiket: "Windows · Edge<b>" }); });
    then(function (r) { o.push("bir=" + r.status); return call({ op: "giris", id: id, cihaz: "bbbbbb2" }); });
    then(function (r) { o.push("iki=" + r.status); return call({ op: "giris", id: id, cihaz: "aaaaaa1" }); });
    then(function (r) { o.push("ayni=" + r.status); return call({ op: "giris", id: id, cihaz: "cccccc3" }); });
    then(function (r) { o.push("ucuncu=" + r.status + "/" + r.body.error); return call({ op: "sync", id: id, cihaz: "cccccc3", data: { unlocked: 5 } }); });
    then(function (r) { o.push("ucuncu sync=" + r.status); return call({ op: "sync", id: id, data: {} }); });
    then(function (r) { o.push("kodsuz sync=" + r.status); return call({ op: "giris", id: id, cihaz: "<x>" }); });
    then(function (r) { o.push("bozuk=" + r.status); return call({ op: "giris", id: "2-yok", cihaz: "aaaaaa1" }); });
    // Cihaz başına 2 ad: aaaaaa1'de id var, id2 girer, id3 giremez (ve id3'ün cihaz listesine de yazılmaz)
    var id2 = B.idFor(STUDENTS_2[3], 2), id3 = B.idFor(STUDENTS_2[4], 2);
    then(function (r) { o.push("listedisi=" + r.status); return call({ op: "giris", id: id2, cihaz: "aaaaaa1" }); });
    then(function (r) { o.push("ikinci ad=" + r.status); return call({ op: "giris", id: id3, cihaz: "aaaaaa1" }); });
    then(function (r) {
      o.push("ucuncu ad=" + r.status + "/" + r.body.error + "/" + (srv.redis(["HGET", "mk:cihaz", id3]) === null));
      return call({ op: "sync", id: id3, cihaz: "aaaaaa1", data: {} });
    });
    then(function (r) { o.push("ucuncu ad sync=" + r.status); return call({ op: "report", pw: P }); });
    then(function (r) {
      var l = r.body.cihazlar[id] || [];
      o.push("raporda=" + l.length + "/" + l[0].e + "/" + r.body.sinir + " adlar=" + (r.body.cihazAdlari.aaaaaa1 || []).length + "/" + r.body.adSiniri);
      return call({ op: "cihazSil", id: id, pw: "yanlis" }, "d2");
    });
    then(function (r) { o.push("sifresiz sil=" + r.status); return call({ op: "cihazSil", id: id, pw: P }); });
    then(function (r) {
      o.push("sil=" + r.status + " cihazda kalan=" + JSON.parse(srv.redis(["HGET", "mk:cihaz-ad", "aaaaaa1"])).length + "/" + (srv.redis(["HGET", "mk:cihaz-ad", "bbbbbb2"]) === null));
      return call({ op: "giris", id: id3, cihaz: "aaaaaa1" });
    });
    then(function (r) { o.push("ad acildi=" + r.status); return call({ op: "giris", id: id, cihaz: "cccccc3" }); });
    then(function (r) { o.push("sonra=" + r.status); log("cihaz sunucu: " + o.join(" ")); o = []; });

    // İstemci: 2 cihazı dolu ad girişte reddedilir; öğretmen silince girer
    then(function () {
      Bulut._force(true);
      window.fetch = function (u, opt) {
        if (u !== "/api/kayit") return srv.fetch(u, opt);
        return call(JSON.parse(opt.body), "d9").then(function (x) { return { ok: x.status === 200, status: x.status, json: function () { return Promise.resolve(x.body); } }; });
      };
      srv.redis(["HSET", "mk:cihaz", id4, JSON.stringify([{ c: "baska11", e: "iPhone · Safari" }, { c: "baska22", e: "Android telefon · Chrome" }])]);
      document.getElementById("menu-student2").click();
      document.getElementById("student-name").value = n4;
      submit("student-form");
      return wait(200);
    });
    then(function () {
      o.push("dolu=" + UI.currentScreen + "/" + /2 farklı cihaz/.test(document.getElementById("student-error").textContent));
      document.getElementById("student-back").click();
      document.getElementById("menu-admin").click();
      document.getElementById("admin-pass").value = P;
      submit("admin-form");
      return wait(200);
    });
    then(function () {
      document.getElementById("report-tab2").click();
      var b = [].filter.call(document.querySelectorAll("[data-devclear]"), function (x) { return x.getAttribute("data-devclear") === n4; })[0];
      var cell = b && b.closest("td");
      o.push("sutun=" + (cell ? cell.querySelector(".dev-count").textContent + "/" + cell.querySelectorAll(".dev-name").length : "yok"));
      window.confirm = function () { return true; };
      if (b) b.click();
      return wait(200);
    });
    then(function () {
      o.push("silindi=" + (srv.redis(["HGET", "mk:cihaz", id4]) === null));
      document.getElementById("report-back").click();
      document.getElementById("menu-student2").click();
      document.getElementById("student-name").value = n4;
      submit("student-form");
      return wait(200);
    });
    then(function () {
      var l = JSON.parse(srv.redis(["HGET", "mk:cihaz", id4]) || "[]");
      o.push("giris=" + UI.currentScreen + " kayitli=" + l.length + "/" + (l[0] && l[0].c === SaveData.deviceId()) + "/" + !!(l[0] && l[0].e));
      document.getElementById("map-back").click();
      // Bu cihazda artık 2 ad var (cloudTests'teki öğrenci ve n4): üçüncü ad giremez
      o.push("cihaz adlari=" + JSON.parse(srv.redis(["HGET", "mk:cihaz-ad", SaveData.deviceId()]) || "[]").length);
      document.getElementById("menu-student2").click();
      document.getElementById("student-name").value = STUDENTS_2[9];
      submit("student-form");
      return wait(200);
    });
    then(function () {
      o.push("ucuncu ad=" + UI.currentScreen + "/" + /2 farklı adla/.test(document.getElementById("student-error").textContent));
      document.getElementById("student-back").click();
      document.getElementById("menu-admin").click();
      document.getElementById("admin-pass").value = P;
      submit("admin-form");
      return wait(200);
    });
    then(function () {
      document.getElementById("report-tab2").click();
      var b = [].filter.call(document.querySelectorAll("[data-devclear]"), function (x) { return x.getAttribute("data-devclear") === n4; })[0];
      var other = b && b.closest("td").querySelector(".dev-others");
      o.push("ayrica=" + !!(other && /^ayrıca: \S/.test(other.textContent)));
      document.getElementById("report-back").click();
      log("cihaz istemci: " + o.join(" "));
      srv.redis(["HDEL", "mk:cihaz-ad", SaveData.deviceId()]);
      SaveData.removeUser(n4, 2);
      Bulut._force(false);
    });
    return p;
  }
  // Öğretmen girişi (sınırsız can), öneri sekmesi, günlük süre sınırı
  function hocaTests() {
    var B = Birlestir, srv = window.__srv, o = [], p = Promise.resolve();
    function then(fn) { p = p.then(fn); }
    function call(body, ip) {
      return new Promise(function (ok) {
        var res = { setHeader: function () { }, end: function (t) { ok({ status: res.statusCode, body: JSON.parse(t) }); } };
        srv.handler({ method: "POST", headers: { "x-real-ip": ip || "h1" }, body: body }, res);
      });
    }
    function submit(form) { document.getElementById(form).dispatchEvent(new Event("submit", { cancelable: true })); }
    var day = Game._test.today(), st = STUDENTS_2[1];
    // Günlük süre birleştirme: aynı gün cihazlar toplanır, eski gün düşer
    var a = B.sanitize({ gun: { tarih: day, dev: { c1: 600 } } }), b = B.sanitize({ gun: { tarih: day, dev: { c2: 300, c1: 100 } } });
    var c = B.sanitize({ gun: { tarih: "2000-01-01", dev: { c3: 5000 } } });
    log("gunluk birlestir: " + B.playedOn(B.merge(a, b), day) + "/" + B.playedOn(B.merge(c, a), day) + "/" + B.playedOn(B.sanitize({ gun: { tarih: "<x>", dev: { c1: 9 } } }), day) + " (900/600/0)");

    then(function () { return call({ op: "ogretmen", pw: "yanlis" }); });
    then(function (r) { o.push("hoca yanlis=" + r.status); return call({ op: "ogretmen", pw: srv.ogretmen.toUpperCase() }); });
    then(function (r) { o.push("hoca=" + r.status); return call({ op: "ogretmen", pw: srv.password }, "h2"); });
    then(function (r) { o.push("ogretmen sifresiyle=" + r.status); return call({ op: "oneri", id: "2-yok", t: "merhaba" }); });
    then(function (r) { o.push("listedisi=" + r.status); return call({ op: "oneri", id: B.idFor(st, 2), t: "   " }); });
    then(function (r) { o.push("bos=" + r.status); return call({ op: "oneri", id: B.idFor(st, 2), lv: 3, t: "Daha çok bölüm olsun." }); });
    then(function (r) { o.push("oneri=" + r.status); return call({ op: "report", pw: srv.password }); });
    then(function (r) {
      o.push("raporda=" + r.body.oneriler.length + "/" + r.body.oneriler[0].lv);
      log("hoca sunucu: " + o.join(" ")); o = [];
      // İstemci
      Bulut._force(true);
      window.fetch = function (u, opt) {
        if (u !== "/api/kayit") return srv.fetch(u, opt);
        return call(JSON.parse(opt.body), "h9").then(function (x) { return { ok: x.status === 200, status: x.status, json: function () { return Promise.resolve(x.body); } }; });
      };
      // İpucu veren öğretmenin adı giriş adı değildir: şifre satırı açılmaz, listede olmadığı için reddedilir
      document.getElementById("menu-student2").click();
      var n = document.getElementById("student-name");
      n.value = "adem hoca"; n.dispatchEvent(new Event("input"));
      var rowE = !document.getElementById("student-pass-row").classList.contains("hidden");
      submit("student-form");
      o.push("eski ad=" + rowE + "/" + UI.currentScreen + "/" + /kayıtlı bir/.test(document.getElementById("student-error").textContent));
      document.getElementById("student-back").click();
      document.getElementById("menu-student2").click();
      n.value = "ogretmen"; n.dispatchEvent(new Event("input"));
      o.push("sifre satiri=" + !document.getElementById("student-pass-row").classList.contains("hidden"));
      document.getElementById("student-pass").value = "yanlis";
      submit("student-form");
      return wait(200);
    });
    then(function () {
      o.push("yanlis=" + UI.currentScreen + "/" + /yanlış/.test(document.getElementById("student-error").textContent));
      document.getElementById("student-pass").value = srv.ogretmen;
      submit("student-form");
      return wait(200);
    });
    then(function () {
      o.push("giris=" + UI.currentScreen + "/" + /Sınırsız can/.test(document.getElementById("map-user").textContent));
      o.push("kilitli=" + document.querySelectorAll(".level-card.locked").length + "/" + document.querySelectorAll(".level-card").length);
      localStorage.removeItem("minikKasifler.yenilik.2." + Birlestir.OGRETMEN_NAME);
      var yn = window.YENILIKLER;
      window.YENILIKLER = [{ id: 1, tarih: "2026-01-01", metin: "deneme" }];
      Game.startLevel(0);
      o.push("yenilik=" + Game.state + "/" + document.querySelectorAll("#news-list li").length);
      Game.closeNews();
      window.YENILIKLER = yn;
      var run = Game.run;
      o.push("sinif=" + Grades.current + " can=" + run.lives + "/" + /∞/.test(document.getElementById("hud-lives").textContent));
      run.world.enemies = []; run.world.shots = [];
      for (var k = 0; k < 40; k++) { run.world.player.y = run.world.pixelHeight + 200; step(2); }
      o.push("dusme=" + Game.state + "/" + run.lives);
      Game._test.openFlag();
      o.push("oneri ekrani=" + Game.state + "/" + UI.currentScreen + "/" + /Musa Kaan ŞAHİN/.test(document.getElementById("screen-feedback").textContent));
      document.getElementById("feedback-text").value = "Bir. İki. Üç. Dört. Beş. Altı.";
      submit("feedback-form");
      o.push("alti cumle=" + Game.state + "/" + !document.getElementById("feedback-error").classList.contains("hidden"));
      document.getElementById("feedback-text").value = "Müzik daha hızlı olsun. Daha çok canavar olsun!";
      submit("feedback-form");
      o.push("gonderince=" + Game.state + "/" + run.allFound);
      return wait(200);
    });
    then(function () {
      o.push("sunucuda=" + srv.redis(["LRANGE", "mk:oneri", 0, 9]).length + "/" + Bulut.pendingFeedback());
      Game.pause(); document.getElementById("pause-exit").click();
      document.getElementById("menu-admin").click();
      document.getElementById("admin-pass").value = srv.password;
      submit("admin-form");
      return wait(200);
    });
    then(function () {
      document.getElementById("report-tabfb").click();
      var rows = document.querySelectorAll("#report-table tbody tr");
      o.push("rapor sekmesi=" + rows.length + "/" + rows[0].children[1].textContent + "/" + /canavar/.test(rows[0].textContent));
      document.getElementById("report-tab2").click();
      document.getElementById("report-back").click();
      log("hoca istemci: " + o.join(" ")); o = [];
      // Günlük süre: dolmuşsa giriş yok; azsa bölüm içinde çıkış
      Bulut._force(false);
      var d = SaveData.loadUser(st, 2); d.gun = { tarih: day, dev: { x1: CONFIG.DAILY_LIMIT } };
      SaveData.setUser(st, 2); SaveData.save(d); SaveData.setUser(null);
      document.getElementById("menu-student2").click();
      document.getElementById("student-name").value = st;
      submit("student-form");
      o.push("dolu giris=" + UI.currentScreen + "/" + /1,5 saat/.test(document.getElementById("student-error").textContent));
      d.gun = { tarih: day, dev: { x1: CONFIG.DAILY_LIMIT - 130 } };
      SaveData.setUser(st, 2); SaveData.save(d); SaveData.setUser(null);
      submit("student-form");
      o.push("harita=" + UI.currentScreen + "/" + /kalan: 3 dk/.test(document.getElementById("map-user").textContent));
      Game.startLevel(0); Game.run.world.enemies = []; Game.run.world.shots = [];
      step(60);
      o.push("uyari=" + /bitiyor/.test(Game.run.noticeText));
      for (var t = 0; t < 200 && Game.state === "playing"; t++) { Game.run.lives = 99; step(60); }
      o.push("bitince=" + Game.state + "/" + UI.currentScreen + "/" + /1,5 saat/.test(document.getElementById("student-error").textContent) + " saniye=" + t + " sayac=" + SaveData.playedToday(day, st, 2));
      SaveData.resetUser(st, 2);
      document.getElementById("student-back").click();
      log("gunluk sure: " + o.join(" "));
    });
    return p;
  }

  // Kelime Canavarı: kelimenin harfleri sırayla toplanır
  function fightTests() {
    var o = [], I = window.Input, t = Game._test, AD = "DENEME DOVUS", $ = function (id) { return document.getElementById(id); };
    function hidden(id) { return $(id).classList.contains("hidden"); }
    function drop(token) {
      var F = Fight.state;
      F.drops.push({ token: token, x: F.p.x, y: F.p.y - 16, w: 60, h: 32, life: 10, gone: false });
      step(1);
    }
    function shoot(good, token) {
      var F = Fight.state;
      F.shots.push({ text: token || "z", token: token || null, good: !!good, x: F.p.x, y: F.p.y - 40, vx: 0, vy: 0, g: 0, w: 60, h: 30, kind: "low", spin: 0 });
      step(1);
    }
    function cards() { return [].slice.call(document.querySelectorAll("#fightsel-grid .level-card")); }
    function bitir() { // kalan kelimeleri yazar
      var F = Fight.state, guard = 0;
      while (!F.over && guard++ < 300) drop(F.sentences[F.sIndex].tokens[F.built]);
      step(140);
    }
    SaveData.removeUser(AD, 2);
    t.enterStudent(AD, 2);
    o.push("buton=" + (!hidden("map-fight") && !hidden("map-fight-row")));
    $("map-fight").click();
    o.push("secim=" + Game.state + "/" + cards().length + "/" + cards().filter(function (c) { return c.disabled; }).length);
    t.startFight(1); // kilitli seviye açılmaz
    o.push("kilitli=" + Game.state);
    t.openFightSelect();
    cards()[0].click();
    o.push("anlatim=" + Game.state + "/" + UI.currentScreen + "/" + $("fightintro-goal").textContent.slice(0, 1) + "/" + $("fightintro-lives").textContent.slice(0, 2));
    step(60);
    o.push("bekler=" + (Fight.state.t === 0));
    $("fightintro-start").click();
    var F = Fight.state, okunan = [], sp = Sound.speak;
    // Çift harfli kelime: apple (ilk p toplanınca ikincisi de aynı harftir)
    F.sentences[0] = { tokens: "apple".split(""), punct: "", en: "apple", tr: "elma", emoji: "🍎" };
    var c = F.sentences[0];
    o.push("dovus=" + Game.state + "/" + F.level + " can=" + F.p.lives + " hedef=" + F.goal + "/" + F.sentences.length + " yumruk butonu=" + !hidden("btn-punch"));
    Fight._calm(); step(60);
    o.push("sakin=" + F.shots.length);
    // Yumruk: canavar sersemler, canı azalmaz; sersemken atmaz, ardından hemen yeniden sersemlemez; uzaktan boşa gider
    F.m.x = 700; F.p.x = 610; F.p.face = 1;
    I.punchPressed = true; step(1);
    var sersem = F.m.stunT > 1;
    F.m.throwT = 0; step(60);
    sersem = sersem && F.shots.length === 0; F.m.throwT = 1e9;
    step(45);
    var bitti = F.m.stunT <= 0; F.p.x = F.m.x - 90; F.p.face = 1;
    I.punchPressed = true; step(5);
    o.push("yumruk=" + sersem + "/" + bitti + "/" + (F.m.stunT <= 0) + "/" + (Fight.MONSTER_HP - F.m.hp));
    F.p.x = 200; F.m.stunCd = 0;
    I.punchPressed = true; step(30);
    o.push("uzak=" + (F.m.stunT <= 0));
    // Yumruk kırmızıyı kırar, yeşile dokunmaz
    function yumrukla(good) {
      F.shots = [{ text: good ? c.tokens[1] : "z", token: good ? c.tokens[1] : null, good: good, x: F.p.x + 70, y: Fight.GROUND - 45, vx: 0, vy: 0, g: 0, w: 60, h: 30, kind: "low", spin: 0 }];
      F.p.face = 1; I.punchPressed = true; step(1);
      var n = F.shots.length; F.shots = []; step(30);
      return n;
    }
    o.push("kirar=" + yumrukla(false) + "/" + yumrukla(true));
    // Sıradaki yeşil harf kelimeyi ilerletir (yerde ve havada), sırası gelmemiş yeşil yerinde kalır, kırmızı can götürür
    drop(c.tokens[0]);
    shoot(true, c.tokens[1]);
    o.push("yesil=" + F.built + "/" + F.p.lives);
    F.built = 0; F.drops = [];
    // Sıra hatası: ilki uyarı, üstünde durmak yeniden sayılmaz, ikinci basışta can gider; havada değerse sayılmaz
    F.built = 0; F.drops = []; F.p.invuln = 0;
    shoot(true, c.tokens[1]); F.shots = [];
    var hava = F.early;
    drop(c.tokens[1]);
    o.push("uyari=" + hava + "/" + F.early + "/" + F.p.lives + "/" + (F.warnT > 0) + "/" + F.built + "/" + F.drops.length);
    step(90);
    var dur = F.p.lives, px = F.p.x;
    F.p.x = px + 150; step(2); F.p.x = px; step(1);
    o.push("sirasiz=" + dur + "/" + F.p.lives + "/" + F.built);
    F.drops = []; step(90);
    shoot(false);
    o.push("kirmizi=" + F.p.lives + "/" + F.wrong);
    step(90);
    // Yazılan kelime canavarı zayıflatır ve İngilizcesi okunur; hedef sayıda kelime seviyeyi geçirir
    var once = F.sIndex, guard = 0;
    Sound.speak = function (x) { okunan.push(x); };
    while (F.sIndex === once && guard++ < 9) drop(c.tokens[F.built]);
    Sound.speak = sp;
    o.push("kelime=" + Math.round(Fight.MONSTER_HP - F.m.hp) + "/" + F.learned.length + "/" + F.over + "/" + guard + " okundu=" + okunan.filter(function (x) { return x === "apple"; }).length);
    bitir();
    o.push("kazandi=" + F.over + "/" + F.learned.length);
    o.push("son=" + Game.state + "/" + UI.currentScreen + "/" + /Seviye 1 ge/.test($("end-title").textContent) + " ogrenilen=" + $("end-words").children.length + " buton=" + hidden("btn-punch") + " kayit=" + JSON.stringify(SaveData.load().canavar));
    // Tekrar, sonraki seviye, duraklat, devam
    $("end-retry").click();
    o.push("tekrar=" + Game.state + "/" + Fight.state.level + "/" + (Fight.state.m.hp === Fight.MONSTER_HP));
    Fight._calm(); bitir();
    $("end-next").click();
    o.push("sonraki=" + Game.state + "/" + Fight.state.level + "/" + Fight.state.goal);
    Game.pause();
    o.push("duraklat=" + Game.state + "/" + UI.currentScreen);
    $("pause-resume").click();
    o.push("devam=" + Game.state);
    // Kaybetme
    Fight._calm(); Fight.state.p.lives = 1; Fight.state.p.invuln = 0;
    shoot(false); step(140);
    o.push("kaybetti=" + Game.state + "/" + UI.currentScreen + "/" + /canavar/i.test($("over-title").textContent));
    $("over-map").click();
    o.push("harita=" + Game.state + " yumruk butonu=" + hidden("btn-punch"));
    t.openFightSelect();
    o.push("acik=" + cards().filter(function (x) { return !x.disabled; }).length);
    log("kelime canavari: " + o.join(" "));
    fightLevelTests(AD);
    SaveData.removeUser(AD, 2);
    t.logout();
    // Öğretmen'de bütün seviyeler açık
    t.enterOgretmen(2); t.openFightSelect();
    var acik = Game.state + "/" + cards().filter(function (x) { return !x.disabled; }).length, puan = [];
    // Sınırsız can: dövüş bitince yıldız ve puan bozulmaz
    var sle = UI.showLevelEnd; UI.showLevelEnd = function (d) { puan.push(d.stars, d.score); };
    t.startFight(9); acik += "/" + Fight.state.p.lives; t.endFight("win");
    t.startSokak(); acik += "/" + Sokak.state.p.lives; t.endFight("win");
    UI.showLevelEnd = sle;
    log("kelime canavari hoca: " + acik + " yildiz,puan=" + puan.join(","));
    t.logout();
  }

  // Soru türleri: resim, dinle, harfleri topla; bölümün kelime grubu (lv.bolum, kelimede b) önce sorulur
  function soruTurleriTests() {
    var t = Game._test, say = {}, bad = [], art = 0, harf = [], run;
    function kutu() { return document.getElementById("hud-target"); }
    function kur(i) { Game.startLevel(i); run = Game.run; run.world.enemies = []; run.world.shots = []; step(1); run.noticeTimer = run.hintTimer = 0; }
    function dogru() { t.handleBubble(t.dogruBalon()); run.noticeTimer = run.hintTimer = 0; step(1); }
    fakeSpeech(true);
    var resimli = {}, grupSay = { hedef: 0, bosluk: 0, harf: 0 };
    for (var tur = 0; tur < 5; tur++) LEVELS.forEach(function (lv, i) {
      kur(i);
      var B = "B" + lv.label + " ", once = "", gor = {}, g = lv.bolum, kel = run.theme.words;
      function uzunu(b, max) { return kel.filter(function (x) { return /^[a-z]{3,6}$/.test(x.en) && x.en.length <= max && (!b || x.b === b); }).length; }
      if (run.targets.length !== lv.wordCount) bad.push(B + "hedef sayisi " + run.targets.length);
      if (g) {
        grupSay.hedef++;
        run.targets.forEach(function (x) { if (!x.review && x.b !== g) bad.push(B + "grup disi hedef " + x.en); });
      }
      while (run.phase === 0) {
        var w = run.targets[run.qIndex], d = run.dir, h = kutu().textContent;
        say[d] = (say[d] || 0) + 1; gor[d] = 1;
        if (lv.turler.indexOf(d) < 0) bad.push(B + "izinsiz " + d);
        if (d === once) art++;
        once = d;
        if (d === "resim" && (!w.emoji || w.resimYok || run.assign.some(function (a) { return a.bubble.state === "idle" && a.word !== w && a.word.emoji === w.emoji; }))) bad.push(B + "resim " + w.en);
        if ((d === "resim" || d === "dinle") && (h.indexOf(w.en) >= 0 || h.indexOf(w.tr) >= 0)) bad.push(B + "kutu cevabi gosteriyor " + w.en);
        if (d === "resim" && h.indexOf(w.emoji) < 0) bad.push(B + "emoji yok");
        if (run.assign.some(function (a) { return a.bubble.state === "idle" && run.resolved.indexOf(a.bubble) < 0 && a.bubble.text !== (d === "en2tr" ? a.word.tr : a.word.en); })) bad.push(B + "balon dili " + d);
        dogru();
      }
      if (!gor.dinle) bad.push(B + "dinle yok");
      if (gor.resim) resimli[lv.id] = 1;
      // Boşluk Doldurma: grubun cümleleri önce; yetmezse öbür gruptan tamamlanır
      if (run.phase !== 1 || run.fillQs.length !== lv.fillCount) bad.push(B + "bosluk sayisi");
      if (g) {
        grupSay.bosluk++;
        var grupFill = SENTENCES[lv.themeId].fill.filter(function (q) { return kel.some(function (x) { return x.en === q.a && x.b === g; }); }).length;
        var gf = run.fillQs.filter(function (q) { return q.word.b === g; }).length;
        if (gf !== Math.min(grupFill, lv.fillCount)) bad.push(B + "grup disi bosluk " + gf + "/" + grupFill);
      }
      t.setupPhase(2);
      var hs = run.sentences;
      if (hs.length !== lv.harfCount) bad.push(B + "harf " + hs.length + "/" + lv.harfCount);
      if (!tur) harf.push(hs.length);
      hs.forEach(function (x) { if (!x.harf || x.tokens.join("") !== x.en || x.word.en !== x.en || !x.tr) bad.push(B + "harf kelimesi"); });
      var uzun = hs.filter(function (x) { return x.en.length > lv.harfMax; }).length;
      if (uzun !== Math.max(0, lv.harfCount - uzunu(0, lv.harfMax))) bad.push(B + "uzun harf kelimesi " + uzun);
      if (g) {
        grupSay.harf++;
        var dis = hs.filter(function (x) { return x.word.b !== g; }).length;
        if (dis !== Math.max(0, Math.min(lv.harfCount, uzunu(0, lv.harfMax)) - uzunu(g, lv.harfMax)) && !uzun) bad.push(B + "grup disi harf kelimesi " + dis);
      }
      // Kutu: ilk 9 bölümde yazılış örnek durur, sonra durmaz; toplanmamış harfler "_"
      run.noticeTimer = run.hintTimer = 0; step(1);
      var kh = kutu().textContent;
      if ((kh.indexOf("= " + hs[0].en) >= 0) !== (i < 9)) bad.push(B + "ornek yazilis");
      if (kh.indexOf(hs[0].tr) < 0 || kh.indexOf(hs[0].tokens.map(function () { return "_"; }).join(" ")) < 0) bad.push(B + "harf kutusu");
    });
    log("soru turleri: " + (bad.length ? "HATA " + bad.slice(0, 8).join(" | ") : "ok") + " resim=" + (say.resim > 0) + " dinle=" + (say.dinle > 0) + " en2tr=" + (say.en2tr > 0) +
      " tr2en=" + (say.tr2en > 0) + " harf=" + harf.join(",") + " grup=" + [grupSay.hedef, grupSay.bosluk, grupSay.harf].join("/") + " resimli bolum=" + Object.keys(resimli).length + " sayi=" + JSON.stringify(say) + " art arda=" + art);

    // Dinle: kendisi okur, kutuya dokununca yeniden; doğrudan sonra cevap + yeni soru; ses kapanınca yazılıya döner
    var o = [], k = 0;
    do { kur(5); } while ((run.dir !== "dinle" || run.targets.length < 3) && k++ < 200);
    var hedef = run.targets[0].en;
    spoken = []; step(60); o.push("okundu=" + (spoken.join() === hedef + "@0.9"));
    spoken = []; kutu().click(); o.push("dokun=" + (spoken.length === 1 && spoken[0].indexOf(hedef + "@") === 0));
    k = 0;
    do { kur(5); spoken = []; dogru(); } while (run.dir !== "dinle" && k++ < 200);
    step(60); o.push("sirayla=" + (spoken.join() === run.targets[0].en + "@0.9," + run.targets[1].en + "@0.8"));
    Sound.enabled = false; step(2); o.push("ses kapaninca=" + run.dir + "/" + (kutu().textContent.indexOf(run.targets[1].tr) >= 0));
    var dn = 0; LEVELS.forEach(function (lv, i) { kur(i); while (run.phase === 0) { if (run.dir === "dinle") dn++; dogru(); } });
    o.push("ses yokken dinle=" + dn);
    Sound.enabled = true;
    log("dinle sorusu: " + o.join(" "));

    // Harfleri topla: tekrarlı harf, puan ve seri kelime başına bir kez, yanlış harfte can ve kayıt
    o = []; kur(idxId(3)); t.setupPhase(2); // B3: Sınıfımız, 3 harf kelimesi
    run.sentences[0] = { harf: true, tokens: ["b", "o", "o", "k"], punct: "", tr: "kitap", en: "book", word: run.theme.words.filter(function (x) { return x.en === "book"; })[0] };
    run.sIndex = 0; run.built = 0;
    var bs = run.phaseBubbles[2];
    ["b", "o", "o", "k", "x"].forEach(function (c, j) { bs[j].state = "idle"; bs[j].setText(c, null); run.assign[j] = { bubble: bs[j], word: null, token: c }; });
    run.assign.length = 5; run.resolved = []; run.streak = 0; run.hintTimer = run.noticeTimer = 0;
    var sc = run.score, can = run.lives, lr = run.learned.length;
    t.handleBubble(bs[0]); step(1); o.push("kutu=" + (kutu().textContent.indexOf("b _ _ _") >= 0) + "/" + /Harf/.test(document.getElementById("hud-stage").textContent) + "/" + document.getElementById("hud-progress").textContent.replace(/^\S+ /, ""));
    t.handleBubble(bs[4]); o.push("yanlis=" + (run.lives - can) + "/" + run.errors + "/" + !!run.wrongWords.book);
    run.streak = 0; t.handleBubble(bs[2]); t.handleBubble(bs[1]); o.push("ara=" + (run.score - sc) + "/" + run.streak);
    spoken = []; t.handleBubble(bs[3]); o.push("bitti=" + (run.score - sc) + "/" + run.streak + "/" + (run.learned.length - lr) + " okundu=" + (spoken.join() === "book@0.9") + " sirada=" + run.sIndex);
    run.hintTimer = run.noticeTimer = 0; step(1); o.push("sonraki=" + document.getElementById("hud-progress").textContent.replace(/^\S+ /, ""));
    // HUD kutusuna dokununca İngilizcesi okunur
    spoken = []; kutu().click(); o.push("dokun=" + (spoken.length === 1 && spoken[0].indexOf(run.sentences[1].en + "@") === 0));
    // Çift harfli kelimeler oyunun kendi dağıtımıyla: her harf ayrı balonda, iki eş harfin hangisi önce seçilse olur
    [0, 1].forEach(function (son) {
      kur(idxId(12));
      var tema = run.theme, iki = tema.words.filter(function (x) { return x.en === "apple" || x.en === "egg"; });
      run.theme = { id: tema.id, title: tema.title, titleEn: tema.titleEn, words: iki, tips: tema.tips };
      t.setupPhase(2); run.theme = tema;
      var L0 = run.lives, kel = run.sentences.map(function (x) { return x.en; }).sort().join("+"), ayri = true, g = 0;
      while (!run.allFound && g++ < 20) {
        var sn = run.sentences[run.sIndex], need = sn.tokens[run.built];
        var es = run.assign.filter(function (a) { return a.token === need && a.bubble.state === "idle" && run.resolved.indexOf(a.bubble) < 0; });
        if (es.length !== sn.tokens.slice(run.built).filter(function (h) { return h === need; }).length) ayri = false;
        if (!es.length) break;
        t.handleBubble(es[son ? es.length - 1 : 0].bubble);
      }
      o.push((son ? "son" : "cift harf") + "=" + kel + "/" + g + "/" + run.allFound + "/" + ayri + "/" + (run.lives - L0) + "/" + run.errors);
    });
    log("harf topla: " + o.join(" "));
    fakeSpeech(false);
    Game.quitToMap && Game.quitToMap();
  }

  // Harfleri Topla: her bölümde, temanın 3-6 harfli HER kelimesi harfleri ve en az bir çeldiriciyle bölgenin balonlarına sığar,
  // balonlar üst üste gelmez, hepsinin altında zıplanacak zemin vardır
  function harfSigarTest() {
    var bad = [], n = 0, atla = 0, enAz = 99, enGenis = 0, genislik = {};
    LEVELS.forEach(function (lv, i) {
      Game.startLevel(i);
      var run = Game.run, tema = run.theme, w = run.world;
      w.enemies = []; w.shots = []; w.player.x = lv.regions[2].start * T + T; // aşamaya kapıdan girilir
      tema.words.filter(function (x) { return /^[a-z]{3,6}$/.test(x.en); }).forEach(function (kel) {
        var B = "B" + lv.label + " " + kel.en + " ";
        run.theme = { id: tema.id, words: [kel], tips: [] };
        Game._test.setupPhase(2);
        run.theme = tema; n++;
        if (!run.sentences || run.sentences.length !== 1) {
          // Yalnız çeldiriciye yer bırakmayan ve bölümün uzunluk sınırını zaten aşan kelime sorulmaz
          if (kel.en.length < run.phaseBubbles[2].length || kel.en.length <= lv.harfMax) bad.push(B + "sorulmadi"); else atla++;
          return;
        }
        var tok = run.assign.map(function (a) { return a.token; }), fazla = tok.length - kel.en.length;
        enAz = Math.min(enAz, fazla);
        if (fazla < 1 || kel.en.split("").concat().sort().join("") !== tok.filter(function (h) { return kel.en.indexOf(h) >= 0; }).sort().join("")) bad.push(B + "celdirici " + fazla);
        if (run.phaseBubbles[2].filter(function (b) { return b.state === "idle"; }).length !== tok.length) bad.push(B + "balon sayisi");
        var xs = run.assign.map(function (a) { return a.bubble.cx / T; });
        var gen = Math.round(Math.max.apply(null, xs) - Math.min.apply(null, xs));
        if (kel.en.length <= lv.harfMax) { enGenis = Math.max(enGenis, gen); (genislik[lv.label] = genislik[lv.label] || []).push(gen); }
        run.assign.forEach(function (a, x) {
          var b = a.bubble;
          if (groundUnder(w, b) == null) bad.push(B + "altinda zemin yok " + Math.floor(b.cx / T));
          if (Math.floor(b.cx / T) < lv.regions[2].start || Math.floor(b.cx / T) > lv.regions[2].end) bad.push(B + "bolge disinda");
          run.assign.forEach(function (c, y) {
            if (y > x && Math.abs(b.cx - c.bubble.cx) < (b.w + c.bubble.w) / 2 && Math.abs(b.cy - c.bubble.cy) < (b.h + c.bubble.h) / 2) bad.push(B + "ust uste " + a.token + c.token);
          });
        });
      });
    });
    log("harf sigar: " + (bad.length ? "HATA " + bad.slice(0, 8).join(" | ") : "ok") + " kelime=" + n + " sorulmayan uzun=" + atla + " en az celdirici=" + enAz + " en genis=" + enGenis);
    log("harf yakinligi: " + LEVELS.map(function (lv) { var g = genislik[lv.label]; return lv.label + "=" + Math.round(g.reduce(function (a, b) { return a + b; }, 0) / g.length) + "/" + Math.max.apply(null, g) + "(" + (lv.regions[2].end - lv.regions[2].start) + ")"; }).join(" "));
    Game.quitToMap && Game.quitToMap();
  }

  // Telaffuz ve konuşma bu oyunda yok: ayar kapalı, adres çubuğu açmaz; her bölümde 3. aşama bitince okul doğrudan açılır
  function konusmaYokTest() {
    var t = Game._test, bad = [], url = location.href;
    try { history.replaceState(null, "", location.pathname + "?telaffuz=1" + location.hash); } catch (e) { /* file:// izin vermeyebilir */ }
    var acik = Telaffuz.enabled;
    try { history.replaceState(null, "", url); } catch (e) { /* yok */ }
    LEVELS.forEach(function (lv, i) {
      Game.startLevel(i);
      var run = Game.run, g = 0; run.world.enemies = []; run.world.shots = [];
      while (!run.allFound && g++ < 80) t.handleBubble(t.dogruBalon());
      step(200);
      run.hintTimer = run.noticeTimer = 0; step(1);
      if (!run.allFound || !run.world.flag.open || run.speech || run.talk || Game.state !== "playing") bad.push("B" + lv.label + " " + Game.state);
      if (document.getElementById("hud-stage").textContent.indexOf("Aşama 3/3") < 0) bad.push("B" + lv.label + " asama yazisi");
      if (lv.speechCount || lv.talkCount || lv.buildCount) bad.push("B" + lv.label + " alan");
    });
    log("konusma yok: " + (bad.length ? "HATA " + bad.join(" | ") : "ok") + " ayar=" + CONFIG.SPEECH_STAGE + "/" + Telaffuz.enabled + "/" + acik + " veri=" + typeof window.KONUSMA_2);
    Game.quitToMap && Game.quitToMap();
  }

  // Harfleri Topla: sonraki kelimede yer bulunamazsa balonlar haritadaki yerine döner, üst üste gelmez
  function harfYeriTest() {
    var ayni = 0, ust = 0, n = 0;
    LEVELS.forEach(function (lv, i) {
      Game.startLevel(i);
      var run = Game.run, bs = run.phaseBubbles[2] || [], ilk = bs.map(function (b) { return b.cx + ',' + b.cy; }).join();
      run.world.enemies = []; run.world.shots = [];
      Game._test.setupPhase(2);                              // yakına taşır
      if (!run.spotCache || !bs.length) return;
      n++;
      run.spotCache.spots = [];                              // bu kez uygun yer yok
      Game._test.setupPhase(2);
      if (bs.map(function (b) { return b.cx + ',' + b.cy; }).join() === ilk) ayni++;
      run.assign.forEach(function (a, x) { run.assign.forEach(function (c, y) {
        if (y > x && a.bubble.cy === c.bubble.cy && Math.abs(a.bubble.cx - c.bubble.cx) < (a.bubble.w + c.bubble.w) / 2) ust++;
      }); });
    });
    log('harf yeri: ' + (n === LEVELS.length) + '/' + (ayni === n) + ' ust uste=' + ust);
  }

  // Sokak Kahramanı (js/sokak.js): akış, yanlış kişi, saldırı, turlar; basit oyuncu baştan sona oynar
  function sokakTests() {
    var o = [], I = window.Input, t = Game._test, AD = 'DENEME SOKAK', $ = function (id) { return document.getElementById(id); }, eski = tohumla(5);
    function yuru(n) { I.right = true; step(n); I.right = false; }
    function yanina(e, uzak) { S().p.x = e.x - (uzak || 50); S().p.face = 1; }
    function S() { return Sokak.state; }
    function yumruk() { I.punchPressed = true; step(1); step(22); }
    try {
      SaveData.removeUser(AD, 2);
      t.enterStudent(AD, 2);
      $('map-sokak').click();
      o.push('anlatim=' + Game.state + '/' + !$('rules-sokak').classList.contains('hidden') + '/' + $('rules-fight').classList.contains('hidden'));
      $('fightintro-start').click();
      o.push('basla=' + Game.state + '/' + S().p.lives + '/' + S().turlar.length + '/' + S().kisimlar.map(function (k) { return k.sayi; }).join(''));
      // Turlar: hedef tek, tarife yalnız o uyuyor; eşyalar 20 kurulumda da tutarlı
      var bad = [], iki = 0;
      for (var q = 0; q < 20; q++) {
        Sokak.start({ lives: 15 });
        S().turlar.slice(0, 6).forEach(function (r, i) {
          var ad = Sokak._adi(r.hedef, r.renkli), uyan = r.liste.filter(function (e) { return Sokak._adi(e, r.renkli) === ad; });
          if (uyan.length !== 1 || uyan[0] !== r.hedef) bad.push('hedef ' + i);
          if (r.liste.length !== (i < 2 ? 3 : 4)) bad.push('sayi ' + i);
          if (r.renkli && r.liste.filter(function (e) { return e.esya === r.hedef.esya; }).length === 2) iki++;
          if (/a (?=[aeiou])|an (?=[^aeiou])/.test(Sokak._tarif(r).replace('Find the one with ', ''))) bad.push('a/an ' + Sokak._tarif(r));
        });
        if (new Set(S().turlar.slice(0, 6).map(function (r) { return r.hedef.esya; })).size !== 6) bad.push('tekrar');
        // Park: tarife yalnız hedef uyar; iki özellikli turda ikisi de gerekir. Market: istenenler rafta, raf 5 ve tekrarsız
        S().turlar.slice(6, 11).forEach(function (r, i) {
          var uyan = r.liste.filter(function (e) { return e.oz === r.hedef.oz && e.boy === r.hedef.boy; });
          if (uyan.length !== 1 || r.liste.length !== (i ? 4 : 3)) bad.push('park ' + i);
          if (r.boylu && (r.liste.filter(function (e) { return e.oz === r.hedef.oz; }).length < 2 || r.liste.filter(function (e) { return e.boy === r.hedef.boy; }).length < 2)) bad.push('park tek ozellik ' + i);
          if (!/^(He is (tall|short)\. )?He has got (long hair|blond hair|big ears|big eyes|big hands)\. Find him!$/.test(Sokak._tarif(r))) bad.push(Sokak._tarif(r));
        });
        if (!/^Can I have ((some|an?) [a-z]+(, | and )?)+, please\?$/.test(Sokak._tarif(S().turlar[11]))) bad.push(Sokak._tarif(S().turlar[11]));
        S().turlar[11].siparis.forEach(function (m) {
          if (m.raf.length !== 5 || new Set(m.raf).size !== 5 || m.istek.some(function (y) { return m.raf.indexOf(y) < 0; })) bad.push('raf');
        });
        var gx = 0; S().turlar.forEach(function (r) { if (r.x <= gx) bad.push('yol'); gx = r.x; });
      }
      o.push('tur=' + (bad.join(';') || 'ok') + '/' + iki);
      t.startSokak(); Sokak._calm();
      yuru(70); step(150);
      var r = S().turlar[0], kotu = S().enemies.filter(function (e) { return !e.hedef; })[0], iyi = S().enemies.filter(function (e) { return e.hedef; })[0];
      S().enemies.forEach(function (e, i) { e.x = e.yer = S().turlar[0].x + 330 + i * 170; }); step(1);
      yanina(kotu); yumruk();
      o.push('yanlis1=' + S().p.lives + '/' + S().hata + '/' + (S().warnT > 0) + '/' + S().trGoster + '/' + /^No! I've got /.test(kotu.laf));
      step(70); yanina(kotu); yumruk();
      o.push('yanlis2=' + S().p.lives + '/' + S().hata);
      step(90); S().p.x = S().cam + 60; yumruk();
      o.push('uzak=' + S().hata + '/' + iyi.hp);
      var g = 0;
      while (S().tur === 0 && g++ < 9) { yanina(iyi); yumruk(); }
      o.push('dogru=' + g + '/' + S().tur + '/' + S().learned.length + '/' + S().seri);
      step(170);
      o.push('para=' + S().para + ' kacan=' + S().enemies.length);
      // Saldırı: ünlem, yerdeyken vurur, zıplayınca vurmaz
      yuru(170); step(120); S().p.x = S().turlar[1].x + 300; S().p.invuln = 0;
      function saldiri(zipla) {
        var e = S().enemies[0], c0;
        S().p.invuln = 0; S().saldirT = 1e9;
        S().enemies.forEach(function (q) { if (q !== e && q.durum !== 'gel') q.durum = 'dur'; }); // araya başka saldırı girmesin
        e.x = S().p.x + 50; e.face = -1; e.durum = 'uyar'; e.dT = 0.1; c0 = S().p.lives;
        if (zipla) { I.jumpPressed = true; I.jump = true; }
        step(30); I.jump = false; step(40);
        return c0 - S().p.lives;
      }
      o.push('saldiri=' + saldiri(false) + '/' + saldiri(true));
      // Hareketler (js/hareket.js): aynı düğmeye art arda seri; havada ve koşarken ayrı vuruş; tekme düğmesi yalnız Sokak'ta
      var hk = [], P0 = S().p;
      o.push('tekme butonu=' + !$('btn-kick').classList.contains('hidden') + '/' + !$('btn-punch').classList.contains('hidden'));
      function bas(tus, n) {
        var ad = [];
        for (var k = 0; k < n; k++) { I[tus + 'Pressed'] = true; step(1); ad.push(P0.hamle); step(Math.ceil(Hareket.VURUS[P0.hamle].sure * 60 * 0.85)); }
        return ad.join(',');
      }
      function havada() { P0.y = Sokak.GROUND - 80; P0.vy = -300; P0.onGround = false; }
      S().enemies.forEach(function (q) { q.x = q.yer = S().turlar[S().tur].x + 900; q.durum = 'dur'; }); P0.x = S().turlar[S().tur].x + 200;
      hk.push(bas('punch', 3)); step(60); hk.push(bas('kick', 3)); step(60); hk.push(bas('punch', 1) + '+' + bas('kick', 1)); step(60);
      havada(); hk.push(bas('kick', 1)); step(60); havada(); hk.push(bas('punch', 1)); step(60);
      I.right = true; step(3); hk.push(bas('kick', 1)); I.right = false; step(60);
      o.push('hareket=' + hk.join(' '));
      // Kaldırma: yumruk serisinin üçüncüsü doğru kişiyi havaya kaldırır, yere düşünce kalkar
      var hh = S().enemies.filter(function (q) { return q.hedef; })[0];
      S().enemies.forEach(function (q) { if (q !== hh) { q.x = q.yer = hh.x + 320; q.durum = 'dur'; } });
      hh.hp = 3; hh.durum = 'dur'; P0.x = hh.x - 70; P0.face = 1; S().combo = 1; S().comboTus = 'yumruk'; S().comboT = 0.5;
      I.punchPressed = true; step(1);
      for (g = 0; g < 40 && !P0.hitDone; g++) step(1);
      var vad = P0.hamle; step(4);
      var kalkti = hh.durum + '/' + (hh.y < Sokak.GROUND); step(110);
      o.push('kaldir=' + vad + '>' + kalkti + '>' + hh.durum + '/' + (hh.y < Sokak.GROUND) + '/' + hh.hp);
      // Rakibin tekmesi yere düşürür: can gider, kımıldanamaz, sonra kalkar
      var ko = S().enemies.filter(function (q) { return !q.hedef; })[0], c1 = P0.lives;
      P0.invuln = 0; P0.x = ko.x - 56; ko.face = -1; ko.durum = 'hamle'; ko.seri = ['tekme1']; ko.sira = 0; ko.hamleAd = 'tekme1'; ko.hamleT = 0; ko.vurdu = false;
      for (g = 0; g < 60 && !(P0.yerdeT > 0); g++) step(1);
      step(20); I.right = true; step(10);
      var yerde = (c1 - P0.lives) + '/' + (P0.vx === 0); step(60); I.right = false;
      o.push('yere=' + yerde + '/' + !(P0.yerdeT > 0));
      // Kalabalık turda (4 kişi) iki rakip birlikte saldırır, 3 kişide tek
      function enCok(turNo) {
        Sokak.start({ lives: 99, kisim: 0 }); var T = S(), m = 0;
        T.tur = turNo; T.cam = T.turlar[turNo].x; T.p.x = T.cam + 190; step(60);
        for (var n = 0; n < 900; n++) {
          T.p.invuln = 1; step(1);
          m = Math.max(m, T.enemies.filter(function (q) { return q.durum === 'yaklas' || q.durum === 'uyar' || q.durum === 'hamle'; }).length);
        }
        return m;
      }
      o.push('birlikte=' + enCok(0) + '/' + enCok(3));
      t.startSokak();
      Game.pause(); $('pause-restart').click();
      o.push('yeniden=' + Game.state + '/' + S().tur + '/' + S().p.lives);
      S().p.lives = 1; Sokak._calm(); yuru(70); step(150); S().p.x = S().turlar[0].x + 300; saldiri(false); step(120);
      o.push('kaybetti=' + Game.state + '/' + UI.currentScreen);
      $('over-retry').click();
      // Kısımlar tek tek: market (yanlış para götürür, doğru can verir), patron (can: vurulmaz, can't: vurulur), kaldığı yerden devam
      function git(k) { Sokak.start({ lives: 15, kisim: k, para: 20 }); Sokak._calm(); yuru(70); step(60); }
      git(2);
      var M = S(), mt = M.turlar[11], yan = M.raf.filter(function (q) { return mt.istek.indexOf(q.y) < 0; })[0], dog = M.raf.filter(function (q) { return mt.istek.indexOf(q.y) >= 0; })[0];
      M.p.lives = 10; M.p.x = yan.x; yumruk();
      o.push('market=' + M.asama + '/' + M.p.lives + '/' + M.para + '/' + M.trGoster + '/' + /^No, (that is|those are) /.test(M.satici));
      step(70); M.p.x = dog.x; yumruk();
      o.push('al=' + M.p.lives + '/' + M.para + '/' + M.learned.length); step(90);
      o.push('sira=' + mt.sira);
      git(3); step(200);
      var P = S(), b = P.boss, g2 = 0;
      while (b.durum !== 'soyle' && g2++ < 400) step(1);
      P.p.x = b.x - 90; P.p.face = 1; yumruk();
      o.push('patron=' + /^I can [a-z]+!$/.test(b.soz) + '/' + b.hp);
      // Saldırılar tek tek: cevap vermeyen / doğru kaçan / (nota) zıplayan oyuncunun kaybettiği can
      P.p.maxLives = P.p.lives = 999;
      function hamle(fiil, ne) {
        b.x = b.yer; P.p.x = b.x - 300; P.p.invuln = 0; P.itme = 0; P.p.y = Sokak.GROUND; P.dalga = []; P.nota = []; b.y = Sokak.GROUND;
        b.fiil = fiil; b.soz = 'I can ' + fiil + '!'; b.yorgun = false; b.sayac = 0; b.durum = 'soyle'; b.dT = 0;
        var c0 = P.p.lives;
        for (var n = 0; n < 260 && !(n > 20 && b.durum === 'soyle'); n++) {
          var yakin = P.dalga.concat(P.nota).some(function (q) { var a = (P.p.x - q.x) * (q.v < 0 ? -1 : 1); return a > 0 && a < (fiil === 'jump' ? 75 : 110); });
          I.jumpPressed = P.p.onGround && ne === 'zipla' && yakin; I.jump = !P.p.onGround || I.jumpPressed;
          I.right = ne === 'kac' && b.durum === 'hamle' && b.asama >= 2;
          step(1);
        }
        I.right = I.jump = I.jumpPressed = false;
        return c0 - P.p.lives;
      }
      o.push('hamle=' + [hamle('jump', ''), hamle('jump', 'zipla'), hamle('fly', ''), hamle('fly', 'kac'), hamle('sing', ''), hamle('sing', 'zipla')].join(','));
      g2 = 0; b.sayac = 2; b.durum = 'dinlen'; b.dT = 0.1;
      while (b.durum !== 'yorgun' && g2++ < 2000) step(1);
      var cant = /^I can't [a-z]+!$/.test(b.soz);
      var once = b.hp; P.p.x = b.x - 90; P.p.face = 1; P.itme = 0; step(1);
      for (g2 = 0; g2 < 6; g2++) { P.p.x = b.x - 90; P.p.face = 1; yumruk(); }
      o.push("cant=" + cant + '/' + (once - b.hp));
      // Yenilince ulaşılan kısımdan sürer
      t.startSokak(false, { kisim: 1, kayip: 3, para: 7 }); P = S(); Sokak._calm(); yuru(70); step(150);
      P.p.lives = 1; P.p.x = P.turlar[6].x + 300; saldiri(false); step(120);
      var metin = /Park/.test($('over-text').textContent);
      $('over-retry').click();
      o.push('devam=' + Game.state + '/' + S().kisim + '/' + S().kayip + '/' + S().para + '/' + S().p.lives + '/' + metin);
      // Basit oyuncu baştan sona
      SaveData.removeUser(AD, 2); t.logout(); t.enterStudent(AD, 2); t.startSokak();
      var F = S(), n = 0, sn = [], sonK = 0;
      F.p.lives = F.p.maxLives = 60;
      while (Game.state === 'fight' && !F.over && n++ < 60 * 600) {
        var p = F.p, h = null, dx = 0, engel = false, zip = false, vur = false, hizli = 45;
        if (F.kisim !== sonK) { sn.push(Math.round(F.t)); sonK = F.kisim; }
        if (F.asama === 'yol') dx = 999;
        else if (F.asama === 'dovus') {
          h = F.enemies.filter(function (e) { return e.hedef && e.durum !== 'gel'; })[0];
          dx = h ? h.x - p.x : 0;
          engel = h && F.enemies.some(function (e) { var a = (e.x - p.x) * (dx < 0 ? -1 : 1); return e !== h && h.hp === Sokak.HITS && a > -14 && a < Math.abs(dx); });
          zip = F.enemies.some(function (e) { return e.durum === 'uyar' && e.dT < 0.12 && Math.abs(e.x - p.x) < 100; });
          vur = !!h && Math.abs(dx) < 70 && !engel;
        } else if (F.asama === 'market') {
          h = F.raf.filter(function (q) { return !q.alindi && F.turlar[F.tur].istek.indexOf(q.y) >= 0; })[0];
          dx = h && !(F.bekle > 0) ? h.x - p.x : 0; hizli = 12;
          vur = !!h && Math.abs(dx) < 14 && !(F.bekle > 0);
        } else {
          var B = F.boss;
          if (B.durum === 'yorgun') { dx = B.x - p.x; hizli = 80; vur = Math.abs(dx) < 100; }
          else if (B.fiil === 'fly' && B.asama >= 2 && B.durum === 'hamle') { dx = p.x < F.turlar[F.tur].x + 480 ? 300 : -300; }
          else if (Math.abs(B.x - p.x) < 160) dx = p.x - F.turlar[F.tur].x < 300 ? 300 : -300;
          zip = F.dalga.some(function (q) { return Math.abs(q.x - p.x) < 95 && (q.x - p.x) * q.v < 0; });
        }
        I.right = dx > hizli || (engel && dx > 0); I.left = dx < -hizli || (engel && dx < 0);
        I.jumpPressed = p.onGround && zip; I.jump = !p.onGround || zip;
        I.punchPressed = vur && n % 4 === 0;
        step(1);
        if (n % 50 === 0) window.__r(Engine.ctx);
      }
      I.left = I.right = I.jump = I.jumpPressed = I.punchPressed = false;
      var dort = F.learned.length >= 18;
      step(200);
      o.push('oyna=' + F.over + '/' + dort + ' son=' + Game.state + '/' + UI.currentScreen + ' kayit=' + JSON.stringify(SaveData.load().sokak));
      var Bi = Birlestir;
      o.push('birlestir=' + JSON.stringify(Bi.merge({ sokak: { k: 4, y: 1 } }, { sokak: { k: 2, y: 3 } }).sokak) + JSON.stringify(Bi.sanitize({ sokak: { k: 9, y: -1 } }).sokak) + JSON.stringify(Bi.sanitize({}).sokak));
      log('sokak: ' + o.join(' '));
      log('sokak oyuncu: ' + Math.round(F.t) + ' sn (kisim sonlari ' + sn.join(',') + '), can -' + (60 - F.p.lives) + ', yanlis ' + F.hata + ', para ' + F.para);
      $('end-map').click(); $('map-fight').click(); t.startFight(0);
      log('sokak sonrasi canavar: ' + Game.state + '/' + Fight.state.t + '/' + Fight.state.level + ' tekme butonu=' + !$('btn-kick').classList.contains('hidden'));
    } catch (e) { log('ISTISNA sokak ' + e.stack); }
    finally { eski(); I.left = I.right = false; t.logout(); SaveData.removeUser(AD, 2); }
  }

  // 10 seviye: hedef, kelime tekrarı, kelime uzunluğu, renk doğruluğu, manzara; her seviyeyi basit bir oyuncu gerçek girdiyle oynar
  function fightLevelTests(ad) {
    var t = Game._test, hedef = [], uzun = [], ornek = 0, bg = {}, bad = [], oyun = [], eski = tohumla(11), kayit;
    try {
      for (var i = 0; i < Fight.LEVELS.length; i++) {
        if (i) SaveData.setFight(i, 1);
        t.showMap(); t.openFightSelect(); t.startFight(i);
        var F = Fight.state, set = {};
        if (Game.state !== "fight" || F.level !== i) { bad.push("acilmadi " + (i + 1)); continue; }
        hedef.push(F.goal);
        bg[Fight.LEVELS[i].bg] = 1;
        if (!Arkaplan.ciz(Engine.ctx, Fight.LEVELS[i].bg, { time: 1, ust: 100 })) bad.push("manzara " + (i + 1));
        F.sentences.forEach(function (c) {
          set[c.en] = 1;
          if (!/^[a-z]{3,6}$/.test(c.en) || c.tokens.join("") !== c.en || !c.tr) bad.push("kelime " + (i + 1) + " " + c.en);
          if (i < THEMES.length && !THEMES.slice(0, i + 1).some(function (th) { return th.words.some(function (x) { return x.en === c.en && x.tr === c.tr; }); })) bad.push("gelmemis tema " + (i + 1) + " " + c.en);
        });
        uzun.push(Math.max.apply(null, F.sentences.map(function (c) { return c.en.length; })));
        if (F.ornek) ornek++;
        if (F.sentences.length !== F.goal || Object.keys(set).length !== F.goal) bad.push("tekrar " + (i + 1));
        F.p.lives = F.p.maxLives = 60; // basit oyuncu kaç can harcıyor ölçülür; seviye bitirilebiliyor mu denetlenir
        var r = oyna(F);
        oyun.push((i + 1) + ":" + r.son + "/" + Math.round(F.t) + "sn/-" + F.wrong + "-" + Math.max(0, F.early - 1));
        if (r.son !== "win" || F.learned.length !== F.goal) bad.push("bitmedi " + (i + 1));
        if (r.renk) bad.push("renk " + (i + 1) + " " + r.renk);
        step(140);
      }
      kayit = SaveData.load();
    } finally { eski(); }
    o2();
    function o2() {
      var B = Birlestir, m = B.merge({ canavar: { 1: 1, 2: 3 } }, { canavar: { 1: 2, 3: 1 } });
      log("kelime canavari seviye: hedef=" + hedef.join() + " en uzun=" + uzun.join() + " ornek=" + ornek + " manzara=" + Object.keys(bg).length + " sorun=" + (bad.join(";") || "yok") +
        " kayit=" + Object.keys(kayit.canavar).length + "/" + (UI.currentScreen === "levelend" && document.getElementById("end-next").classList.contains("hidden")) +
        " birlestir=" + JSON.stringify(m.canavar) + " sinir=" + JSON.stringify(B.sanitize({ canavar: { 1: 9, 11: 2, 4: 0, x: 1, 5: -2 } }).canavar) + " eski=" + JSON.stringify(B.sanitize({ unlocked: 2 }).canavar));
      log("kelime canavari oyun: " + oyun.join(" "));
    }
    // Sıradaki yeşile yürür, yoldaki öbür yeşillerin üstünden zıplar; yaklaşan alçak kırmızının üstünden zıplar
    function oyna(F) {
      var n = 0, renk = "", I = window.Input;
      while (Game.state === "fight" && !F.over && n++ < 60 * 900) {
        var c = F.sentences[F.sIndex], p = F.p, need = c.tokens[F.built];
        var low = c.tokens.map(function (x) { return x.toLowerCase(); });
        F.shots.forEach(function (s) {
          var var1 = s.text.toLowerCase().split(/[^a-z']+/).some(function (x) { return low.indexOf(x) >= 0; });
          if (var1 !== s.good && !s.gone) renk = s.text;
        });
        var h = F.drops.concat(F.shots.filter(function (s) { return s.good; })).filter(function (d) { return d.token === need; })[0];
        var hx = h ? (h.tx == null ? h.x : h.tx) : 250, dx = hx - p.x;
        var tehlike = F.shots.some(function (s) { return !s.good && s.kind === "low" && s.x > p.x && s.x - s.w / 2 - p.x < 110; });
        // Yoldaki sırası gelmemiş yeşilin üstünden zıplar; havadayken onun üstüne inmemek için yürümeyi sürdürür
        var yon = dx < 0 ? -1 : 1;
        tehlike = tehlike || (Math.abs(dx) > 8 && F.drops.some(function (d) {
          var u = (d.x - p.x) * yon - d.w / 2;
          return d.token !== need && u > -d.w && u < 34;
        }));
        // Tepesine düşen kırmızıdan kaçar
        var dusen = F.shots.filter(function (s) { return !s.good && s.kind === "arc" && s.vy > 0 && Math.abs(s.tx - p.x) < s.w / 2 + 30 && s.y > 180; })[0];
        if (dusen) { dx = p.x >= dusen.tx && p.x < 440 || p.x < 80 ? 99 : -99; }
        I.left = dx < -8; I.right = dx > 8;
        I.jumpPressed = tehlike && p.onGround; I.jump = tehlike || !p.onGround;
        step(1);
        if (n % 600 === 0) window.__r(Engine.ctx);
      }
      I.left = I.right = I.jump = I.jumpPressed = false;
      return { son: F.over, renk: renk };
    }
  }

  // Söz zincirlerinin ilerlemesi için n mikro görev bekler
  function wait(n) { var q = Promise.resolve(); for (var i = 0; i < n; i++) q = q.then(function () { }); return q; }

  // Sahte speechSynthesis: okunanlar "metin@hız" olarak spoken'a yazılır; endSpeech() bekleyen okumaları bitirir
  var spoken = [], speakPend = [], realSS = null, realUtt = null, realSound = true;
  function endSpeech() { var q = speakPend; speakPend = []; q.forEach(function (u) { if (u.onend) u.onend({}); }); }
  function fakeSpeech(on) {
    if (on) {
      realSS = Object.getOwnPropertyDescriptor(window, "speechSynthesis"); realUtt = window.SpeechSynthesisUtterance; realSound = Sound.enabled;
      spoken = []; speakPend = [];
      var ss = { speaking: false, getVoices: function () { return []; },
        speak: function (u) { spoken.push(u.text + "@" + u.rate); speakPend.push(u); },
        cancel: function () { var q = speakPend; speakPend = []; q.forEach(function (u) { if (u.onerror) u.onerror({ error: "canceled" }); }); } };
      Object.defineProperty(window, "speechSynthesis", { value: ss, configurable: true, writable: true });
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
      Sound.enabled = true;
    } else {
      if (realSS) Object.defineProperty(window, "speechSynthesis", realSS); else delete window.speechSynthesis;
      window.SpeechSynthesisUtterance = realUtt; Sound.enabled = realSound;
    }
  }

  // Okuma desteği: HUD hedef kutusuna dokununca okuma, ses kapalıyken ve speechSynthesis yokken sessizlik
  function readTests() {
    function $(id) { return document.getElementById(id); }
    var o = [], r, box = $("hud-target");
    function sakin() { r.noticeTimer = r.hintTimer = 0; step(2); }
    fakeSpeech(true);
    Game.startLevel(0);
    r = Game.run; r.world.enemies = []; r.world.shots = []; step(3);
    r.dir = "tr2en"; r.oku = 0; sakin();
    var q = r.targets[r.qIndex];
    o.push("hedef=" + box.classList.contains("speakable") + "/" + !!box.querySelector(".t-speak") + " dokunma=" + getComputedStyle(box).pointerEvents + "/" + getComputedStyle($("hud")).pointerEvents);
    spoken = []; box.click();
    o.push("tik=" + (spoken.length === 1 && spoken[0].indexOf(q.tr + "@") === 0));
    // Resim sorusunda kutu okunmaz: okunsa cevap verilmiş olurdu
    var re = r.targets.filter(function (w) { return w.emoji && !w.resimYok; })[0];
    r.qIndex = r.targets.indexOf(re); r.dir = "resim"; sakin(); spoken = []; box.click();
    o.push("resim=" + spoken.length);
    Game._test.setupPhase(1); sakin(); spoken = []; box.click();
    o.push("bosluk=" + (spoken.length === 1 && spoken[0].indexOf("...") >= 0 && spoken[0].indexOf("___") < 0));
    r.hintText = "deneme ipucu"; r.hintTimer = 2; step(1); spoken = []; box.click();
    o.push("ipucu=" + box.classList.contains("speakable") + "/" + spoken.length);
    // Ses kapalı: okuma yok, simge yok
    r.hintTimer = 0; r.phase = 0; r.dir = "tr2en"; step(2);
    Sound.enabled = false; spoken = [];
    UI.showHUD(true, r.color); step(2); box.click();
    o.push("ses kapali=" + spoken.length + "/" + box.classList.contains("speakable"));
    // speechSynthesis yok: hata yok
    Sound.enabled = true;
    Object.defineProperty(window, "speechSynthesis", { value: undefined, configurable: true, writable: true });
    var hata = 0;
    try { Sound.speak("apple"); Sound.speakSeq([{ text: "a" }, { text: "b", rate: 0.6 }], function () { hata--; }); hata++; } catch (e) { hata = 99; }
    o.push("yok=" + Sound.canSpeak() + "/" + hata);
    fakeSpeech(false);
    return wait(12).then(function () { log("okuma destegi: " + o.join(" ")); Game.quitToMap && Game.quitToMap(); });
  }

  // Kaldığı yerden devam (2. sınıf): kayıt, harita rozeti, devam / baştan, oyun bitti, rapor sayacı, birleştirme
  function devamTests() {
    function $(id) { return document.getElementById(id); }
    var t = Game._test, o = [], ad = "DENEME BİR", run, w, lv = idxId(7);
    function kayit(i) { return SaveData.getDevam(LEVELS[i === undefined ? lv : i].id); }
    function sakin() { run = Game.run; w = run.world; w.enemies = []; w.shots = []; step(1); run = Game.run; }
    function coz(asama) { // sıradaki soruları bilerek aşama bitene dek ilerler
      for (var g = 0; g < 80 && run.phase === asama && !run.allFound && !run.speech; g++) t.handleBubble(t.dogruBalon());
    }
    function kart() { return document.querySelector('#map-grid .level-card[data-index="' + lv + '"]'); }
    function kapi(k) { return Math.abs(w.spawn.x - ((run.level.gateCols[k] + 2) * T + (T - CONFIG.PLAYER_W) / 2)) < 0.01; }
    function yerinde() { return Math.abs(w.player.x - w.spawn.x) < 3 && Math.abs(w.camera.x - w.cameraTarget()) < 5; }
    var rec = function () { var d = SaveData.load(); return d.plays + "," + d.mistakes; };
    SaveData.removeUser(ad, 2);
    SaveData.setUser(ad, 2); var d0 = SaveData.load(); d0.unlocked = 12; SaveData.save(d0); SaveData.setUser(null);
    t.enterStudent(ad, 2);
    // 1. aşama bitmeden kayıt yok
    kart().click(); o.push("ilk=" + Game.state); sakin();
    Game.pause(); $("pause-map").click(); o.push("bitmeden=" + !!kayit() + "/" + !!kart().querySelector(".lc-devam"));
    // 1. aşama bir yanlışla biter, süre azdır; 2. aşamada bir yanlış daha; haritaya çıkılır
    kart().click(); sakin();
    function yanlis() { var d = t.dogruBalon(), h = run.assign.filter(function (a) { return a.bubble === d; })[0]; t.handleBubble(run.assign.filter(function (a) { return !(run.phase === 2 && a.token === h.token) && a.bubble !== t.dogruBalon() && a.bubble.state === "idle" && run.resolved.indexOf(a.bubble) < 0; })[0].bubble); }
    yanlis(); run.timeLeft = 20; coz(0);
    var puan = run.score, lim = run.timeLimit, k = kayit();
    o.push("kayit=" + [k.p, k.e, k.r, k.s === puan, k.z].join("/"));
    yanlis(); o.push("sonraki yanlis=" + kayit().e);
    Game.pause(); $("pause-map").click();
    o.push("rozet=" + (kart().querySelector(".lc-devam") || {}).textContent);
    kart().click(); o.push("sor=" + Game.state + "/" + UI.currentScreen + "/" + $("devam-et").textContent + "/" + !!Game.run);
    $("devam-map").click(); o.push("vazgec=" + Game.state + "/" + !!kayit());
    kart().click(); $("devam-et").click();
    var yakin = Game.run.world.enemies.filter(function (e) { return Math.abs(e.x - Game.run.world.spawn.x) < 5 * T; }).length;
    var arkada = Game.run.world.enemies.filter(function (e) { return e.x < Game.run.world.spawn.x; }).length;
    sakin();
    o.push("devam=" + Game.state + "/" + run.phase + "/" + kapi(0) + "/" + yerinde() + " can=" + (run.lives === run.level.lives) + " yanlis=" + run.errors + " puan=" + (run.score === puan) +
      " sure=" + (Math.abs(run.timeLeft - lim * 2 / 3) < 1) + " canavar=" + yakin + "/" + (arkada > 0));
    o.push("geride=" + w.gates[0].open + "/" + w.gates[1].open + "/" + w.stars.filter(function (s) { return !s.taken && s.x < w.spawn.x; }).length + "/" + run.bonus.length + "/" + run.vine + "/" + !!w.vine);
    var once = w.checkpointHit, pu = w.popups.length; step(30); o.push("kontrol sessiz=" + (!once && pu === 0));
    // 2. aşama biter, canlar biter: rapora bir kez yazılır, düğme devam eder
    coz(1); o.push("iki=" + kayit().p);
    var r0 = rec(); run.lives = 1; yanlis();
    o.push("oyun bitti=" + Game.state + "/" + $("over-retry").textContent + "/" + !$("over-bastan").classList.contains("hidden") + " rapor=" + r0 + ">" + rec() + " e/r=" + kayit().e + "/" + kayit().r);
    $("over-retry").click(); sakin();
    o.push("surdu=" + run.phase + "/" + kapi(1) + "/" + yerinde() + "/" + run.errors + "/" + (run.lives === run.level.lives));
    log("devam: " + o.join(" ")); o = [];
    // 3. aşama biter: okul açılır; çık, dön: okuldan sürer (telaffuz yok)
    coz(2); o.push("uc=" + kayit().p + "/" + !!run.speech + "/" + run.allFound);
    t.showMap(); o.push("rozet=" + (kart().querySelector(".lc-devam") || {}).textContent);
    kart().click(); o.push("dan=" + $("devam-et").textContent); $("devam-et").click(); sakin();
    o.push("kapi=" + kapi(1));
    o.push("okul=" + run.allFound + "/" + w.flag.open);
    r0 = rec(); t.winLevel();
    o.push("kazandi=" + r0 + ">" + rec() + " yildiz=" + SaveData.load().stars[LEVELS[lv].id] + " silindi=" + !kayit() + "/" + SaveData.load().devam[LEVELS[lv].id].p);
    // Baştan başlama siler
    t.showMap(); kart().click(); sakin(); coz(0); t.showMap(); kart().click(); $("devam-bastan").click(); sakin();
    o.push("bastan=" + run.phase + "/" + !!kayit() + "/" + run.errors + "/" + run.score);
    coz(0); Game.pause(); $("pause-restart").click(); sakin(); o.push("yeniden=" + run.phase + "/" + !!kayit());
    // Çıkış ve yeniden giriş korur
    coz(0); t.logout(); t.enterStudent(ad, 2); o.push("cikis=" + !!kayit()); t.logout();
    t.showMap(); SaveData.removeUser(ad, 2);
    log("devam sonu: " + o.join(" ")); o = [];

    var B = Birlestir, A1 = { p: 1, e: 2, r: 1, s: 300, z: 90, t: DT1 }, A2 = { p: 2, e: 2, r: 2, s: 500, z: 60, t: DT2 }, S0 = { p: 0, e: 0, r: 0, s: 0, z: 0, t: DT2 };
    function bir(a, b) { return JSON.stringify(B.merge({ devam: a }, { devam: b }).devam); }
    o.push("sonraki=" + (bir({ 3: A1 }, { 3: A2 }) === JSON.stringify({ 3: A2 }) && bir({ 3: A2 }, { 3: A1 }) === JSON.stringify({ 3: A2 })));
    o.push("silme=" + (bir({ 3: A1 }, { 3: S0 }) === JSON.stringify({ 3: S0 })) + " ayri=" + (bir({ 3: A1 }, { 4: A2 }) === JSON.stringify({ 3: A1, 4: A2 })));
    o.push("eski=" + bir(undefined, undefined) + " alansiz=" + (bir({ 3: A1 }, undefined) === JSON.stringify({ 3: A1 })));
    o.push("bozuk=" + JSON.stringify(B.sanitize({ devam: { 3: { p: 9, e: -4, r: 7, s: "x", z: 1e9, t: DT1 }, 77: A1, 4: { p: 1, t: "x" }, x: A1, 5: null } }).devam));
    o.push("sifirlama=" + JSON.stringify(B.merge({ epoch: 1 }, { devam: { 3: A1 } }).devam));
    var srv = window.__srv, id = B.idFor(STUDENTS_2[STUDENTS_2.length - 1], 2);
    log("devam birlestir: " + o.join(" "));
    function call(data) {
      return new Promise(function (ok) {
        var res = { setHeader: function () { }, end: function (x) { ok({ status: res.statusCode, body: JSON.parse(x) }); } };
        srv.handler({ method: "POST", headers: { "x-real-ip": "d1" }, body: { op: "sync", id: id, data: data } }, res);
      });
    }
    return call({}).then(function (r) { return call({ epoch: r.body.data.epoch, devam: { 3: A1, 4: A2 } }); })
      .then(function (r) { return call({ epoch: r.body.data.epoch, devam: { 3: S0 } }); })
      .then(function (r) { return call({ epoch: r.body.data.epoch }); }) // eski istemci alanı göndermez
      .then(function (r) { log("devam sunucu: " + r.status + " " + r.body.data.devam[3].p + "/" + r.body.data.devam[4].p + "/" + r.body.data.devam[4].s); });
  }

  // Yenilikler kartı: öğrenci bölüme girince oyun içinde açılır, oyun durur; Tamam öğrenci başına saklar,
  // aynı öğrenciye yeniden açılmaz; başka öğrenciye ve daha yeni yenilikte açılır; sinif süzgeci; haritada kutu yok
  function newsTests() {
    function $(id) { return document.getElementById(id); }
    function say() { return document.querySelectorAll("#news-list li").length; }
    function gir(name) {
      $("menu-student2").click();
      $("student-name").value = name;
      $("student-form").dispatchEvent(new Event("submit", { cancelable: true }));
      return UI.currentScreen;
    }
    var o = [], eski = window.YENILIKLER, a = STUDENTS_2[0], b = STUDENTS_2[1];
    var ka = "minikKasifler.yenilik.2." + a, kb = "minikKasifler.yenilik.2." + b;
    var sa = localStorage.getItem(ka), sb = localStorage.getItem(kb);
    var idler = {}; eski.forEach(function (n) { idler[n.id] = 1; });
    o.push("veri=" + eski.length + "/" + (Object.keys(idler).length === eski.length) + "/" +
      eski.every(function (n) { return n.metin && /^\d{4}-\d\d-\d\d$/.test(n.tarih); }));
    localStorage.removeItem(ka); localStorage.removeItem(kb);
    // Liste boşken kart açılmaz
    window.YENILIKLER = []; gir(a); Game.startLevel(0); o.push("bos=" + Game.state);
    // Uydurma liste; başka sınıfa yazılmış satır (sinif: [4]) gösterilmez ve en yeni sayılmaz
    var liste = [{ id: 1, tarih: "2026-01-01", metin: "bir" }, { id: 2, tarih: "2026-01-02", sinif: [2], metin: "iki" }, { id: 3, tarih: "2026-01-03", sinif: [4], metin: "dort" }];
    window.YENILIKLER = liste;
    o.push("harita=" + gir(a) + "/" + !$("screen-map").querySelector(".news-list, .news-box"));
    Game.startLevel(0);
    var t0 = Game.run.timeLeft;
    for (var i = 0; i < 30; i++) { window.__u(1 / 60); Input.endFrame(); }
    o.push("bolumde=" + Game.state + "/" + UI.currentScreen + "/" + say() + " sure durdu=" + (Game.run.timeLeft === t0));
    $("news-close").click();
    o.push("tamam=" + Game.state + "/" + UI.currentScreen + "/" + localStorage.getItem(ka));
    Game.startLevel(1); o.push("tekrar=" + Game.state);
    gir(b); Game.startLevel(0); o.push("baska=" + Game.state);
    Game.closeNews();
    window.YENILIKLER = liste.concat([{ id: 4, tarih: "2026-01-04", metin: "yeni" }, { id: 5, tarih: "2026-01-05", sinif: [4], metin: "dort" }]);
    gir(a); Game.startLevel(0);
    o.push("yeni=" + Game.state + "/" + say() + "/" + !/dort/.test($("news-list").textContent));
    Game.closeNews();
    window.YENILIKLER = eski;
    [[ka, sa], [kb, sb]].forEach(function (k) { if (k[1] === null) localStorage.removeItem(k[0]); else localStorage.setItem(k[0], k[1]); });
    log("yenilikler: " + o.join(" "));
  }

  // Dik telefonda yatay döndürme
  function screenTests() {
    var iw = window.innerWidth, ih = window.innerHeight, o = [];
    function size(a, b) {
      Object.defineProperty(window, "innerWidth", { value: a, configurable: true, writable: true });
      Object.defineProperty(window, "innerHeight", { value: b, configurable: true, writable: true });
    }
    size(390, 844);
    Ekran.force(true); UI.showMenu();
    o.push("menu=" + Ekran.rotated + " " + Ekran.width + "x" + Ekran.height + " olcek=" + Engine.scale.toFixed(3));
    var q = Engine.toLogical(195, 422);
    o.push("orta=" + Math.round(q.x) + "," + Math.round(q.y));
    UI.showLogin("student"); o.push("giris=" + Ekran.rotated);
    UI.showLogin("admin"); o.push("ogretmen=" + Ekran.rotated);
    UI.showMenu(); o.push("donus=" + Ekran.rotated);
    Ekran.force(false); o.push("bilgisayar=" + Ekran.rotated);
    size(iw, ih);
    Ekran.force(null);
    log("ekran: " + o.join(" "));
  }

  // Ateş atan canavarlar (yalnız 2. sınıf, js/ates.js)
  function fireTests() {
    function shooters(w) { return w.enemies.filter(function (e) { return e.shooter; }).length; }
    var o = [], has = 0, first = 0, f, c, r, q;
    Grades.set(2);
    LEVELS.forEach(function (lv, i) { Game.startLevel(i); var k = shooters(Game.run.world); if (k > 0) has++; if (i === 0) first = k; });
    o.push("bolum=" + has + "/" + LEVELS.length + " ilk bolum=" + first);

    // 1. bölümde düz bir yer: oyuncu c sütununda, ateşçi 4 karo sağında
    Game.startLevel(0);
    var w = Game.run.world, p = w.player, spot = null;
    clean(w); w.spikes = [];
    for (r = w.baseRow; r < w.rows && !spot; r++) for (c = 2; c < w.cols - 8 && !spot; c++) {
      var ok = true;
      for (q = 0; q <= 5; q++) if (!w.isFullSolid(c + q, r) || w.isSolid(c + q, r - 1) || w.isSolid(c + q, r - 2) || w.isOneWayTile(c + q, r - 1)) ok = false;
      if (ok) spot = [c, r];
    }
    if (!spot) { log("HATA ates: duz yer yok"); return; }
    var shoots = 0, so = Sound.shoot;
    Sound.shoot = function () { shoots++; };
    function put() { p.x = spot[0] * T + (T - p.w) / 2; p.y = spot[1] * T - p.h; p.vx = p.vy = 0; p.hurt = false; I.reset(); }
    put(); p.invuln = 0;
    var en = new Entities.Enemy((spot[0] + 4) * T + 5, spot[1] * T - 26);
    en.speed = 0; Ates.makeShooter(en, 0.1); en.fireCd = 0.1;
    w.enemies = [en]; w.snapCamera();
    var warned = false, most = 0, dirOk = null;
    for (f = 0; f < 60; f++) { // ~1 sn: parlar ve atar, ateş henüz varmaz
      w.update(DT);
      if (en.fireWarn > 0) warned = true;
      most = Math.max(most, w.shots.length);
      if (w.shots.length && dirOk === null) dirOk = w.shots[0].vx < 0; // oyuncu solda
    }
    for (f = 0; f < 120 && !p.hurt; f++) w.update(DT);
    o.push("parlama=" + warned + " atis=" + most + " yon=" + dirOk + " ses=" + shoots + " hasar=" + p.hurt);

    // korunurken (invuln > 0) değen ateş can aldırmaz ama söner
    put(); p.invuln = 99; w.shots = []; en.fireCd = 0.1; en.fireWarn = 0; en.x = (spot[0] + 4) * T + 5; en.y = spot[1] * T - 26;
    var minX = 1e9, fired = false;
    for (f = 0; f < 150; f++) { w.update(DT); w.shots.forEach(function (s) { fired = true; minX = Math.min(minX, s.x); }); }
    o.push("korumali=" + p.hurt + "/" + (fired && minX > p.x - 20 && w.shots.length === 0));

    // duvara giden ateş söner
    var rows = [];
    for (r = 0; r < 15; r++) rows.push("....................");
    rows[14] = rows[13] = "####################";
    rows[10] = rows[11] = rows[12] = ".........#..........";
    rows[12] = ".P.......#..........";
    var w2 = World.fromLevel({ map: rows }), s = new Ates.Shot(5 * T, 12 * T + 20, 1), maxX = 0;
    w2.shots = [s];
    for (f = 0; f < 120; f++) { w2.update(DT); w2.shots.forEach(function (x) { maxX = Math.max(maxX, x.x + x.w); }); }
    o.push("duvar=" + (w2.shots.length === 0) + "/" + (maxX <= 9 * T + 2));
    Sound.shoot = so;

    // dost canavarlar ateş atmaz
    var wf = World.fromLevel(LEVELS[0]), wn = World.fromLevel(LEVELS[0]);
    wf.populateMonsters(10, { friendly: true, speed: 1 });
    wn.populateMonsters(10, { friendly: false, speed: 1 });
    o.push("dost=" + shooters(wf) + "/" + shooters(wn));
    log("ates: " + o.join(" "));
  }

  // 2. sınıf zor bölümleri: kilit kuralı (Grades.isOpen), ilerleme (setLevelResult unlockTo), haritadaki sonraki bölüm, harita kartları
  function hardLevelTests() {
    var o = [], L, nm = "zor deneme";
    Grades.set(2); L = LEVELS;
    function $(id) { return document.getElementById(id); }
    function lv(id) { return L[idxId(id)]; }
    function open(ids, sv) { return ids.map(function (id) { return Grades.isOpen(lv(id), sv) ? 1 : 0; }).join(""); }
    // Eski kayıt (unlocked=7): 3..7 ve kapısı geçilmiş zor bölümler açık kalır
    var old = { unlocked: 7, stars: { 1: 3, 2: 3, 3: 2, 4: 1, 5: 1, 6: 1 } };
    o.push("eski=" + open([13, 14, 15, 16], old) + "/" + open([3, 4, 5, 6, 7, 8], old));
    // Sıfırdan: 1 > 2 > Z1 > 3 (haritadaki sıra, "Sonraki" düğmesiyle)
    SaveData.setUser(nm, 2); SaveData.resetUser(nm, 2);
    var seq = [], acilan = [];
    Game.startLevel(idxId(1));
    for (var k = 0; k < 3; k++) {
      seq.push(Game.run.level.label);
      Game._test.winLevel();
      acilan.push(SaveData.load().unlocked);
      if (k === 1) o.push("2 gecince=" + open([3, 13], SaveData.load()));
      if ($("end-next").classList.contains("hidden")) break;
      $("end-next").click();
    }
    seq.push(Game.run.level.label);
    o.push("yeni=" + seq.join(">") + " acilan=" + acilan.join(","));
    // Z1 geçilince unlocked 3 (14 değil); "Sonraki" Z1'den sonra 3'tür
    o.push("z1 sonra=" + open([3, 4, 14], SaveData.load()));
    // Z5: 10. bölümden sonra açılır, geçilince 11 açılır
    SaveData.resetUser(nm, 2);
    SaveData.setLevelResult(10, 1, 10, null);
    var s10 = SaveData.load();
    Game.startLevel(idxId(17)); Game._test.winLevel();
    o.push("z5=" + s10.unlocked + "/" + open([17, 11], s10) + ">" + SaveData.load().unlocked);
    // setLevelResult: unlockTo yok = id+1, null = artmaz, sayı = en az o
    SaveData.resetUser(nm, 2);
    SaveData.setLevelResult(1, 1, 1); var a = SaveData.load().unlocked;
    SaveData.setLevelResult(2, 1, 1, null); var b = SaveData.load().unlocked;
    SaveData.setLevelResult(13, 1, 1, 3); var c = SaveData.load().unlocked;
    SaveData.setLevelResult(13, 0, 1, 3); var d = SaveData.load().unlocked;
    o.push("kayit=" + [a, b, c, d].join(","));
    // Harita kartları: 5 zor kart (⭐ rozet), yeni öğrencide 1, 2, Z1 açık
    UI.showMap({ unlocked: 2, stars: { 1: 3, 2: 1 } }, "DENEME", Grades.get().label);
    var cards = document.querySelectorAll(".level-card"), hc = document.querySelectorAll(".level-card.hard");
    o.push("kart=" + cards.length + "/" + hc.length + "/" + (hc[0] && hc[0].querySelector(".lc-num").textContent) +
      " acik=" + Array.prototype.map.call(document.querySelectorAll(".level-card:not(.locked) .lc-num"), function (e) { return e.textContent; }).join(","));
    Game.quitToMap && Game.quitToMap();
    SaveData.removeUser(nm, 2); SaveData.setUser(null);
    Grades.set(2);
    log("zor bolum: " + o.join(" "));
  }

  // Zorluk eğrisi (js/grades.js buildLevels2): haritadaki sırayla 17 bölüm (12 normal + tema 1-5'e zor bölüm).
  // Normal bölümler kendi aralarında azalmadan zorlaşır; zor bölüm kendinden sonraki normal bölümden kolay değildir
  // (hız ve ateş payı daha yüksek, bekleme daha kısa). Sahne ve müzik haritadaki sıraya göre.
  function difficultyTests() {
    var L = Grades.get(2).levels, bad = [], bgs = {}, mus = {}, prevN = null;
    var keys = [
      ["genislik", function (lv) { return lv.map[0].length; }, 1],
      ["kelime", function (lv) { return lv.wordCount; }, 1],
      ["doldurma", function (lv) { return lv.fillCount; }, 1],
      ["harf", function (lv) { return lv.harfCount; }, 1],
      ["uzunluk", function (lv) { return lv.harfMax; }, 1],
      ["celdirici", function (lv) { return lv.buildDistractors; }, 1],
      ["hiz", function (lv) { return lv.monsterSpeed; }, 1],
      ["pay", function (lv) { return lv.fire && lv.fire.share; }, 1],
      ["bekleme", function (lv) { return lv.fire && lv.fire.cooldown; }, -1]
    ];
    var order = [], hard = 0;
    L.forEach(function (lv, i) {
      var B = "B" + lv.label + " ";
      order.push(lv.label);
      if (lv.order !== i + 1) bad.push(B + "sira " + lv.order);
      if (lv.timeLimit !== sureLv(lv)) bad.push(B + "sure " + lv.timeLimit);
      if (Arkaplan.sahneler.indexOf(lv.bg) < 0) bad.push(B + "sahne yok " + lv.bg);
      if (!Music.has(lv.music)) bad.push(B + "parca yok " + lv.music);
      if (lv.music !== "lvl" + i) bad.push(B + "parca sirasi " + lv.music);
      // İngilizceden Türkçeye soru haritadaki 13. sıradan (B9) başlar; soru yönünü turler belirler (mixed kullanılmaz)
      if (lv.turler.join() !== "tr2en,resim,dinle" + (i >= 12 ? ",en2tr" : "")) bad.push(B + "turler " + lv.turler);
      if (lv.harfOrnek !== (i < 9)) bad.push(B + "ornek " + lv.harfOrnek);
      if (lv.buildCount !== 0) bad.push(B + "cumle kurma var");
      if (lv.hard ? lv.bolum !== undefined : lv.bolum !== (lv.id % 2 ? 1 : 2)) bad.push(B + "bolum " + lv.bolum);
      bgs[lv.bg] = 1; mus[lv.music] = 1;
      keys.forEach(function (k) { if (typeof k[1](lv) !== "number") bad.push(B + k[0] + " yok"); });
      if (i) {
        var pv = L[i - 1];
        if (lv.bg === pv.bg) bad.push(B + "sahne ayni");
        if (lv.music === pv.music) bad.push(B + "parca ayni");
      }
      if (lv.hard) {
        hard++;
        var nx = L[i + 1];
        if (!nx || nx.hard || nx.id !== lv.unlockTo || L[i - 1].id !== lv.after || lv.label !== "Z" + (lv.id - 12)) { bad.push(B + "yer"); return; }
        if (lv.themeId !== L[i - 1].themeId) bad.push(B + "tema");
        keys.forEach(function (k) { if ((k[1](lv) - k[1](nx)) * k[2] < 0) bad.push(B + k[0] + " " + k[1](lv) + "<" + k[1](nx)); });
        ["hiz", "pay", "bekleme"].forEach(function (n) {
          var k = keys.filter(function (x) { return x[0] === n; })[0];
          if ((k[1](lv) - k[1](nx)) * k[2] <= 0) bad.push(B + n + " zor degil");
        });
        return;
      }
      if (lv.label !== String(lv.id)) bad.push(B + "etiket");
      if (THEMES[Math.floor((lv.id - 1) / 2)].id !== lv.themeId) bad.push(B + "tema sirasi");
      if (prevN) keys.forEach(function (k) { if ((k[1](lv) - k[1](prevN)) * k[2] < 0) bad.push(B + k[0] + " " + k[1](prevN) + ">" + k[1](lv)); });
      prevN = lv;
    });
    function liste(ad) { return L.map(function (lv) { return lv[ad]; }).join(","); }
    var last = L[L.length - 1];
    log((bad.length ? "HATA zorluk: " + bad.join(" | ") + " | " : "zorluk: ") + "bolum=" + L.length + " zor=" + hard + " sira=" + order.join(",") + " " +
      keys.map(function (k) { return k[0] + "=" + k[1](L[0]) + ".." + k[1](last); }).join(" ") +
      " sure=" + L.map(function (lv) { return lv.timeLimit / 60; }).join(",") +
      " sahne=" + Object.keys(bgs).length + " parca=" + Object.keys(mus).length + " kelimeler=" + liste("wordCount") + " harfler=" + liste("harfCount"));
  }

  // 2. sınıf bölüm süresi (sn), sabitlerden bağımsız yazılmış beklenen değer: 1-4. bölüm 5 dk, 5. bölüm 9 dk, sonra her bölüm +1 dk
  function sureId(id) { return id < 5 ? 300 : 540 + (id - 5) * 60; }
  // Zor bölüm (lv.hard) haritada kendinden sonraki normal bölümün (lv.unlockTo) süresini alır
  function sureLv(lv) { return sureId(lv.hard ? lv.unlockTo : lv.id); }
  // 2. sınıfta id'si verilen bölümün LEVELS dizisindeki yeri
  function idxId(id) { var L = Grades.get(2).levels; for (var i = 0; i < L.length; i++) if (L[i].id === id) return i; return -1; }

  // Bölüm başı can: 5. bölümden LIVES_MID, 11. bölümden LIVES_LATE (level.lives); zor bölüm sonraki normal bölümünkini alır
  function livesTests() {
    var o = [];
    [[4], [5], [10], [11], [12], [13, "Z1"], [14, "Z2"], [17, "Z5"]].forEach(function (x) {
      Game.startLevel(idxId(x[0]));
      var h = document.getElementById("hud-lives").textContent;
      o.push("B" + (x[1] || x[0]) + "=" + Game.run.lives + "/" + (h.indexOf(String(Game.run.lives)) >= 0));
    });
    Game.quitToMap && Game.quitToMap();
    log("bolume gore can: " + o.join(" "));
  }

  // Çukura düşünce ~RESPAWN_BACK sn önceki güvenli yerden devam (World.safeSpot)
  function respawnTests() {
    var o = [], back = CONFIG.RESPAWN_BACK;
    Grades.set(2); Game.startLevel(0);
    var run = Game.run, w = run.world, p = w.player, i;
    w.enemies = []; w.shots = []; w.spikes = [];
    w.checkpoints = []; // kontrol noktası spawn'ı taşımasın (checkpointTests ayrıca sınar)
    var fr = Math.round((w.spawn.y + p.h) / T), sc = Math.floor((w.spawn.x + p.w / 2) / T), cols = [];
    for (i = sc; i < w.cols && cols.length < 16; i++) {
      if (w.isFullSolid(i, fr) && !w.crumbleAt[i + "," + fr] && !w.isSolid(i, fr - 1) && !w.isSolid(i, fr - 2)) cols.push(i);
    }
    function stand(c, n) { p.x = c * T + (T - p.w) / 2; p.y = fr * T - p.h; p.vx = p.vy = 0; I.reset(); step(n); run.timeLeft = run.timeLimit; }
    cols.forEach(function (c) { stand(c, 60); }); // her sütunda 1 sn
    function fall() {
      var L0 = run.lives, t0 = w.time, spot = w.safeSpot(back);
      p.y = w.pixelHeight + 200; step(2);
      return { can: run.lives - L0, spot: spot, geri: spot ? (t0 - spot.t).toFixed(1) : "-",
        yer: spot ? Math.abs(p.x - spot.x) < 0.01 && Math.abs(p.y - spot.y) < 3 : Math.abs(p.x - w.spawn.x) < 0.01 };
    }
    var a = fall();
    o.push("sutun=" + cols.length + " can=" + a.can + " geri=" + a.geri + " yerinde=" + a.yer + " spawn=" + (Math.abs(p.x - w.spawn.x) < 1));
    // Ayak altındaki karo kırılınca (tuğla) o kayıt geçmez: daha eski kayda döner
    stand(cols[cols.length - 1], 30);
    var s1 = w.safeSpot(back), c1 = Math.floor((s1.x + p.w / 2) / T), keep = w.tiles[fr][c1];
    w.tiles[fr][c1] = ".";
    var b = fall();
    w.tiles[fr][c1] = keep;
    o.push("kirik=" + b.can + "/" + (b.spot ? b.spot.t < s1.t && Math.floor((b.spot.x + p.w / 2) / T) !== c1 : "spawn") + "/" + b.yer);
    // Yakında canavar varsa o kayıt geçmez
    var s2 = w.safeSpot(back);
    w.enemies = [{ alive: true, x: s2.x, y: s2.y, w: 30, h: 30 }];
    var s3 = w.safeSpot(back);
    w.enemies = [];
    o.push("canavar=" + !!(s3 && Math.abs(s3.x - s2.x) > 2 * T));
    // Yeterince eski kayıt yoksa daha yenisi
    o.push("eskisi yok=" + !!w.safeSpot(1e6));
    // Kapı açılınca spawn ilerler: gerideki kayıtlara dönülmez, spawn'a dönülür
    var sp0 = w.spawn;
    w.spawn = { x: (cols[cols.length - 1] + 1) * T + (T - p.w) / 2, y: fr * T - p.h };
    var c = fall();
    w.spawn = sp0;
    o.push("kapi=" + c.can + "/" + (c.spot === null) + "/" + c.yer);
    Game.quitToMap && Game.quitToMap();
    log("dusunce donus: " + o.join(" "));
  }

  // Kontrol noktası (Stages.findCheckpoints, World.updateCheckpoints): her aşamada bir tane, sağlam zeminde;
  // geçince spawn ilerler (yalnız ileri), düşünce eski kayıt yoksa ona dönülür, kapı açılınca spawn kapıya geçer.
  function checkpointTests() {
    var o = [];
    (function () {
      var full = 0, sky = 0, weak = 0, spike = 0, edge = 0, out = 0;
      LEVELS.forEach(function (lv, i) {
        Game.startLevel(i);
        var w = Game.run.world, cps = w.checkpoints || [];
        if (cps.length === lv.regions.length) full++;
        cps.forEach(function (k) {
          var reg = lv.regions[k.region];
          if (k.row < w.baseRow) sky++;
          if (["#", "S"].indexOf(w.tiles[k.row + 1][k.col]) < 0 || w.crumbleAt[k.col + "," + (k.row + 1)]) weak++;
          if (w.spikes.some(function (s) { return Math.abs(s.col - k.col) <= 3; })) spike++;
          for (var d = -2; d <= 2; d++) if (!w.isFullSolid(k.col + d, k.row + 1) || w.isSolid(k.col + d, k.row)) { edge++; break; }
          if (k.col < reg.start || k.col > reg.end) out++;
        });
      });
      o.push("bolum=" + full + "/" + LEVELS.length + " gok=" + sky + " zayif=" + weak + " diken=" + spike + " kenar=" + edge + " disarda=" + out);
    })();
    Grades.set(2); Game.startLevel(0);
    var run = Game.run, w = run.world, p = w.player, k = w.checkpoints[0], k1 = w.checkpoints[1];
    w.enemies = []; w.shots = [];
    var sp0 = w.spawn.x;
    function standAt(col, kk, n) { p.x = col * T + (T - p.w) / 2; p.y = kk.footY - p.h; p.vx = p.vy = 0; I.reset(); step(n); run.timeLeft = run.timeLimit; }
    standAt(k.col - 2, k, 5);
    var before = k.on;
    standAt(k.col + 1, k, 5);
    var cs = w.checkpointSpawn(k);
    o.push("gecince=" + before + "/" + k.on + " spawn=" + (Math.abs(w.spawn.x - cs.x) < 0.01 && w.spawn.x > sp0));
    // Düşüş: gerideki kayıt geçmez, kontrol noktasına dönülür
    w.safe = [{ t: w.time - 11, cx: k.x - 3 * T + T / 2, footY: k.footY }];
    var L0 = run.lives;
    p.y = w.pixelHeight + 200; step(2);
    o.push("dusus=" + (run.lives - L0) + "/" + (Math.abs(p.x - cs.x) < 0.01 && Math.abs(p.y + p.h - k.footY) < 3));
    // Yalnız ileri: spawn daha ilerideyken açılan kontrol noktası spawn'ı geri almaz
    var far = { x: w.spawn.x + 50 * T, y: w.spawn.y };
    w.spawn = far; k.on = false; standAt(k.col + 1, k, 3);
    o.push("ileri=" + (w.spawn === far));
    w.spawn = { x: cs.x, y: cs.y };
    // Aşama bitince (phaseDone) spawn kapının sağına geçer; sonra 2. aşamanın kontrol noktası
    run.qIndex = run.targets.length - 1;
    var want = run.assign.filter(function (a) { return a.word && a.word.en === run.targets[run.qIndex].en; })[0];
    w.touchingBubble = function () { return want.bubble; }; step(1); delete w.touchingBubble;
    var gx = (LEVELS[0].gateCols[0] + 2) * T + (T - CONFIG.PLAYER_W) / 2;
    o.push("asama=" + run.phase + "/" + (Math.abs(w.spawn.x - gx) < 0.01));
    standAt(k1.col + 1, k1, 3);
    o.push("ikinci=" + k1.on + "/" + (Math.abs(w.spawn.x - w.checkpointSpawn(k1).x) < 0.01));
    Game.quitToMap && Game.quitToMap();
    log("kontrol noktasi: " + o.join(" "));
  }

  // Kapı geçilince arkadan kapanır (World.closeGateBehind): biten aşamaya dönülmez. 17 bölümün 34 kapısında gerçek yürüyüşle.
  function kapiTests() {
    var bad = [], say = { once: 0, canavar: 0, gecis: 0, geri: 0, dusus: 0, devam: 0, yol: 0, hayvan: 0, sarmasik: 0 };
    function ok(ad, sart, not) { if (sart) say[ad]++; else bad.push(not + " " + ad); }
    LEVELS.forEach(function (lv, i) {
      var tur = HAYVANLAR[i % 4];
      Kiyafet.sec({ hayvan: tur });
      Game.startLevel(i);
      var run = Game.run, w = run.world, p = w.player, B = "B" + lv.label, zemin = (w.rows - 2) * T;
      w.enemies = []; w.shots = [];
      function koy(x) { p.x = x; p.y = zemin - p.h; p.vx = p.vy = 0; p.onGround = true; I.reset(); w.snapCamera(); }
      w.gates.forEach(function (g, k) {
        var ad = B + "/" + (k + 1), sol = g.col * T, sag = sol + T, f;
        while (run.phase === k) Game._test.handleBubble(Game._test.dogruBalon()); // aşama gerçek yoldan biter, kapı açılır
        run.timeLeft = run.timeLimit; p.invuln = 99;
        // Kapının solunda beklerken açık kalır
        koy(sol - 2 * T); step(60);
        ok("once", g.open && !w.isSolid(g.col, w.rows - 3), ad);
        // Kapının altında canavar varken (oyuncu geçmiş olsa da) kapanmaz; canavar ezilip içinde kalmaz
        var en = new Entities.Enemy(sol + 4, zemin - 26); en.speed = 0; en.vx = 0;
        koy(sag + 2 * T); p.invuln = 99; w.enemies = [en]; w.closeGateBehind(g);
        var bekledi = g.open;
        koy(sol - 2 * T); w.enemies = []; step(10);
        ok("canavar", bekledi && g.open, ad);
        // Yürüyerek geçer: kapanır, duvar olur, tam kapanmış çizilir
        I.right = true;
        for (f = 0; f < 200 && p.x < sag + 60; f++) step(1);
        I.reset(); step(40);
        ok("gecis", !g.open && g.fade === 0 && w.isSolid(g.col, w.rows - 3) && p.x >= sag, ad);
        if (w.hayvan) ok("hayvan", w.hayvan.tur === tur && Math.abs(Hayvan._durum(w).x - p.x - p.w / 2) < 62 && Hayvan._durum(w).x > sag, ad + " " + Math.round(Hayvan._durum(w).x - sag));
        else bad.push(ad + " hayvan yok");
        // Geri yürüyüp zıplasa da kapıdan sola geçemez
        var enSol = 1e9; p.invuln = 99;
        for (f = 0; f < 150; f++) { I.left = true; I.jump = f % 40 < 20; I.jumpPressed = f % 40 === 0; step(1); enSol = Math.min(enSol, p.x); }
        I.reset(); step(20);
        ok("geri", enSol >= sag - 0.01 && !g.open, ad + " " + Math.round(enSol - sag));
        // Çukura düşünce kapının sağına döner (geride güvenli yer kaydı olsa da)
        w.safe = [{ t: w.time - 11, cx: sol - 3 * T, footY: zemin }].concat(w.safe || []);
        p.y = w.pixelHeight + 200; p.invuln = 0; step(2);
        ok("dusus", p.x >= sag && !g.open && Game.state === "playing", ad);
        run.lives = 20;
      });
      // Devam: oyuncu kapının sağında başlar, geçilmiş kapılar kapalıdır
      [1, 2].forEach(function (b) {
        Game.startLevel(i, { p: b, e: 0, r: 0, s: 0, z: 100 });
        var r2 = Game.run, w2 = r2.world; w2.enemies = []; w2.shots = []; step(30);
        ok("devam", r2.phase === b && w2.player.x >= (lv.gateCols[b - 1] + 1) * T && w2.player.onGround &&
          w2.gates.every(function (g) { return !g.open; }), B + " devam " + b);
      });
      // Kapı kapandıktan sonra ileri yol: kapının sağından, soldaki kapı kapalıyken sonraki kapıya / okula ve aşamanın balonlarına varılır
      [0, 1].forEach(function (k) {
        var lt = {}; for (var q in lv) lt[q] = lv[q];
        var pr = lv.map.length - 3, pc = lv.gateCols[k] + 2, reg = lv.regions[k + 1], son = k ? lv.map.join("").length && lv.map.reduce(function (m, r) { return Math.max(m, r.indexOf("F")); }, -1) + 8 : lv.gateCols[1] - 1;
        lt.map = lv.map.map(function (r, y) { r = r.replace("P", "."); return y === pr ? r.slice(0, pc) + "P" + r.slice(pc + 1) : r; });
        var e = explore(lt, { noBricks: true });
        var eks = e.bubbles.filter(function (b) {
          var bc = Math.floor(b.cx / T), br = Math.floor(b.cy / T);
          if (b.bonus || bc < reg.start || bc > reg.end) return false;
          return ![2, 3, 4].some(function (d) { return e.seen[bc + "," + (br + d)]; });
        }).length;
        var enAz = Math.min.apply(null, Object.keys(e.seen).map(function (x) { return +x.split(",")[0]; }));
        ok("yol", maxCol(e.seen) >= son && !eks && enAz > lv.gateCols[k], B + " yol " + (k + 1) + " " + maxCol(e.seen) + "/" + son + " balon " + eks + " sol " + enAz);
      });
      // Sarmaşık tepesi: bütün platformları kapının solundadır; tepedeyken kapı kapanmaz
      Game.startLevel(i); run = Game.run; w = run.world; p = w.player; w.enemies = []; w.shots = [];
      while (run.phase === 0) Game._test.handleBubble(Game._test.dogruBalon());
      var v = w.vine, enSag = Math.max.apply(null, v.spec.bubbles.map(function (b) { return b.col; }));
      v.state = "arrived"; p.x = v.x - p.w / 2; p.y = v.topY - p.h; p.vx = p.vy = 0; p.invuln = 99; step(60);
      ok("sarmasik", enSag + 1 < lv.gateCols[0] && w.gates[0].open && p.onGround && p.y + p.h === v.topY, B + " " + enSag + "/" + lv.gateCols[0]);
    });
    Kiyafet.sec({});
    log("kapi kapanir: " + (bad.length ? "HATA " + bad.slice(0, 10).join(" | ") + " " : "") + Object.keys(say).map(function (k) { return k + "=" + say[k]; }).join(" "));
    Game.quitToMap && Game.quitToMap();
  }

  // Art arda STREAK_LIFE doğru +1 can (Game streakLife); yanlış sıfırlar; can lives0'ı aşmaz
  function streakTests() {
    var o = [], N = CONFIG.STREAK_LIFE;
    Game.startLevel(idxId(11));
    var run = Game.run, w = run.world, max = run.lives;
    w.enemies = []; w.shots = [];
    function expected() {
      if (run.phase === 0) return run.targets[run.qIndex].en;
      if (run.phase === 1) return run.fillQs[run.fIndex].a;
      return run.sentences[run.sIndex].tokens[run.built];
    }
    function val(a) { return run.phase === 2 ? a.token : (a.word && a.word.en); }
    // Harfleri Topla'da seri kelime başına bir kez sayılır: doğru cevap kelimenin bütün harfleridir
    function hit(right) {
      if (right && run.phase === 2) { for (var s0 = run.sIndex, g = 0; !run.allFound && run.phase === 2 && run.sIndex === s0 && g < 9; g++) tek(true); return; }
      tek(right);
    }
    function tek(right) {
      var e = expected();
      var a = run.assign.filter(function (x) {
        return x.bubble.state === "idle" && run.resolved.indexOf(x.bubble) < 0 && (right ? val(x) === e : val(x) !== e);
      })[0];
      w.touchingBubble = function () { return a.bubble; };
      w.player.invuln = 5;
      step(1);
      delete w.touchingBubble;
      if (!right) step(100); // yanlış balonun beklemesi (WRONG_COOLDOWN) geçsin: sıradaki hedef o olabilir
      run.timeLeft = run.timeLimit;
    }
    var i;
    run.lives = max - 3;
    for (i = 0; i < N - 1; i++) hit(true);
    var a1 = run.lives - (max - 3);
    hit(false);
    var a2 = run.lives - (max - 3);
    for (i = 0; i < N - 1; i++) hit(true);
    var a3 = run.lives - (max - 3);
    hit(true);
    var a4 = run.lives - (max - 3);
    var pop = w.popups.some(function (x) { return /\+1/.test(x.text); });
    o.push("dort=" + a1 + " yanlis=" + a2 + " sifirdan" + (N - 1) + "=" + a3 + " bes=" + a4 + " yazi=" + pop);
    run.lives = max;
    for (i = 0; i < N; i++) hit(true);
    o.push("tavan=" + run.lives + "/" + max + " seri=" + (run.streak || 0) + " asama=" + run.phase);
    Game.quitToMap && Game.quitToMap();
    log("can kazanma: " + o.join(" "));
  }

  // Yanlış kelimeleri tekrar (kayıttaki yanlis) ve bölüm başına düşme (falls): kayıt, sonraki bölüm, birleştirme, rapor.
  // Öğrenci adı yazılmaz; yalnız sayılar ve doğru/yanlış.
  function reviewTests() {
    var o = [], B = Birlestir, name = STUDENTS_2[0], H = Game._test.handleBubble;
    function low(s) { return String(s).toLocaleLowerCase("tr-TR"); }
    Grades.set(2);
    SaveData.resetUser(name, 2); SaveData.setUser(name, 2);
    var i3 = idxId(3), th3 = THEMES.filter(function (t) { return t.id === LEVELS[i3].themeId; })[0];
    function clash(w) { return th3.words.some(function (x) { return low(x.en) === low(w.en) || low(x.tr) === low(w.tr); }); }
    // B1: hedeflerden biri yanlış, aynı denemede doğru bilinse de listede kalır
    Game.startLevel(0);
    var run = Game.run, tg = run.targets.filter(function (w) { return !clash(w); })[0];
    run.qIndex = run.targets.indexOf(tg);
    var bad = run.assign.filter(function (a) { return a.word && a.word.en !== tg.en; })[0];
    var good = run.assign.filter(function (a) { return a.word && a.word.en === tg.en; })[0];
    H(bad.bubble);
    var y = SaveData.load().yanlis[tg.en];
    o.push("kayit=" + (y ? y.n + "/" + y.k + "/" + y.lv : "yok"));
    H(good.bubble);
    o.push("ayni denemede=" + SaveData.load().yanlis[tg.en].k);
    // B3 (başka tema): tekrar kelimesi hedeflerde, hedef sayısı aynı, tr ve emoji kelimenin kendisinden
    Game.startLevel(i3);
    run = Game.run; run.world.enemies = []; run.world.shots = [];
    var rv = run.targets.filter(function (w) { return w.review; }), r = rv[0];
    var wc = Math.min(LEVELS[i3].wordCount, run.phaseBubbles[0].length);
    o.push("tekrar=" + rv.length + "/" + !!(r && r.en === tg.en && r.tr === tg.tr && (r.emoji || "") === (tg.emoji || "")) +
      " hedef=" + run.targets.length + "/" + wc + " balonda=" + run.assign.some(function (a) { return a.word === r; }));
    if (r) {
      run.qIndex = run.targets.indexOf(r); run.dir = "tr2en"; step(2);
      o.push("hud=" + /Tekrar/.test(document.getElementById("hud-target").textContent));
      H(run.assign.filter(function (a) { return a.word === r; })[0].bubble);
      y = SaveData.load().yanlis[tg.en];
      o.push("dogru=" + y.k + "/" + y.n);
    }
    Game.startLevel(4);
    o.push("sonra=" + Game.run.targets.filter(function (w) { return w.review; }).length);
    // Düşme: iki kez çukura düşer, ikincisinde can biter; deneme kaydına bölüm başına yazılır
    Game.startLevel(0);
    run = Game.run; run.world.enemies = []; run.world.shots = [];
    var p = run.world.player;
    p.y = run.world.pixelHeight + 200; step(2);
    run.lives = 1; p.invuln = 0;
    p.y = run.world.pixelHeight + 200; step(2);
    o.push("dusme=" + run.falls + "/" + (SaveData.load().falls["1"] || 0) + " durum=" + Game.state);
    // Rapor: düşme işaretli satırda B1 hücresi ↓2, zorlandığı kelimelerde "kelime (1)", Düşme sütunu
    SaveData.setUser(null);
    Game._test.showReport();
    document.getElementById("report-tab2").click();
    var row = [].filter.call(document.querySelectorAll("#report-table tbody tr"), function (tr) { return tr.querySelector(".lv-fall"); })[0];
    o.push("rapor=" + (row ? row.querySelector(".lv-fall").textContent + "/" + (row.querySelector(".r-words").textContent.indexOf(tg.en + " (1)") >= 0) +
      "/" + row.querySelector(".r-falls").textContent : "yok"));
    document.getElementById("report-back").click();
    // Eski kayıt (alan yok): okunur, tekrar yok, bölüm kurulur
    try { localStorage.setItem("minikKasifler.v1.sinif2.ogrenci." + name, JSON.stringify({ unlocked: 3, stars: { 1: 3 }, plays: 2, mistakes: 1 })); } catch (e) { /* yok */ }
    SaveData.setUser(name, 2);
    var old = SaveData.load();
    Game.startLevel(i3);
    o.push("eski=" + JSON.stringify(old.yanlis) + "/" + JSON.stringify(old.falls) + "/" + SaveData.reviewWords(3).length + "/" + (Game.run.targets.length === wc));
    Game.quitToMap && Game.quitToMap();
    SaveData.resetUser(name, 2); SaveData.setUser(null);
    log("yanlis kelime: " + o.join(" "));
    // Birleştirme: kelime başına toplam yanlışın büyüğü, durum sonraki tarihten; düşme cihaz başına büyüğü, cihazlar toplanır
    var T1 = "2026-12-01T10:00:00.000Z", T2 = "2026-12-02T10:00:00.000Z";
    var a = { yanlis: { cat: { n: 2, k: 1, lv: 1, t: T1 } }, dev: { d1: { plays: 1, falls: { 1: 2 } } } };
    var b = { yanlis: { cat: { n: 1, k: 0, lv: 1, t: T2 }, dog: { n: 1, k: 1, lv: 2, t: T1 } },
              dev: { d1: { plays: 1, falls: { 1: 1 } }, d2: { plays: 1, falls: { 1: 3, 2: 1 } } } };
    var m1 = B.merge(a, b), m2 = B.merge(b, a), m3 = B.merge(a, { unlocked: 2, plays: 1 }, "d9"), many = { yanlis: {} };
    for (var i = 0; i < 40; i++) many.yanlis["w" + i] = { n: 1, k: i % 2, lv: 1, t: T1 };
    var cap = B.sanitize(many).yanlis;
    log("yanlis birlestir: cat=" + m1.yanlis.cat.n + "/" + m1.yanlis.cat.k + " dog=" + !!m1.yanlis.dog + " dusme=" + m1.falls["1"] + "/" + m1.falls["2"] +
      " ters=" + (JSON.stringify(m1.yanlis) === JSON.stringify(m2.yanlis) && JSON.stringify(m1.falls) === JSON.stringify(m2.falls)) +
      " eskiyle=" + m3.yanlis.cat.k + "/" + m3.falls["1"] + " sinir=" + Object.keys(cap).length + "/" +
      Object.keys(cap).filter(function (k) { return cap[k].k; }).length +
      " bozuk=" + Object.keys(B.sanitize({ yanlis: { "<x>": { n: 1, t: T1 }, ok: { n: 1 } } }).yanlis).length);
  }

  // ---------- 2. sınıf görsel efektleri (js/efekt.js) ----------
  // Çizimde ilerleyen durum (hava sayımı, canlandırma) için her adımda hem __u hem __r.
  function stepR(n) {
    for (var i = 0; i < n; i++) {
      if (Game.state === "teacher" && !window.__keepCard) Game.closeTeacher();
      if (Game.state === "news") Game.closeNews();
      window.__u(DT); I.endFrame(); window.__r(Engine.ctx);
    }
  }
  var EF_KEY = "minikKasifler.efekt";
  function efektKayit() { try { return localStorage.getItem(EF_KEY); } catch (e) { return null; } }
  function efektGeri(v) {
    Efekt.ayar(v !== "0");
    try { if (v == null) localStorage.removeItem(EF_KEY); else localStorage.setItem(EF_KEY, v); } catch (e) { /* yok */ }
  }
  // Doğru (right) ya da yanlış balona dokunma (streakTests ile aynı yol: markRight / markWrong)
  function efHedef(run) {
    if (run.phase === 0) return run.targets[run.qIndex].en;
    if (run.phase === 1) return run.fillQs[run.fIndex].a;
    return run.sentences[run.sIndex].tokens[run.built];
  }
  function efBalon(run, right) {
    var e = efHedef(run);
    return run.assign.filter(function (x) {
      var v = run.phase === 2 ? x.token : (x.word && x.word.en);
      return x.bubble.state === "idle" && run.resolved.indexOf(x.bubble) < 0 && (right ? v === e : v !== e);
    })[0];
  }
  function efDokun(run, a, draw) {
    var w = run.world;
    w.touchingBubble = function () { return a.bubble; };
    w.player.invuln = 5;
    if (draw) stepR(1); else step(1);
    delete w.touchingBubble;
    run.timeLeft = run.timeLimit;
  }
  function idxBy(f) { for (var i = 0; i < LEVELS.length; i++) if (f(LEVELS[i])) return i; return -1; }

  function efektTests() {
    var o = [], E = window.Efekt, eski = efektKayit();
    if (!E) { log("HATA efekt: Efekt yok"); return; }
    efektGeri("1");
    var run, w;
    // 2. sınıf: ilk 8 sıra 8 farklı sahne; hava çizilir ve bütçe içinde
    Grades.set(2);
    var sahne = [], bas = {}, butce = true, i;
    for (i = 0; i < 8; i++) {
      Game.startLevel(i);
      w = Game.run.world; w.enemies = []; w.shots = [];
      stepR(6);
      var sy = E._say(w), bg = LEVELS[i].bg;
      bas[bg] = 1;
      if (!(E.aktif(w) && sy.hava > 0 && sy.hava <= 36 && sy.onPlan <= 10 && w.level.bg === bg)) butce = false;
      sahne.push(bg + "=" + sy.hava + (sy.onPlan ? "+" + sy.onPlan : ""));
    }
    o.push("sahne=" + Object.keys(bas).length + " " + sahne.join(",") + " butce=" + butce);
    // Duraklatma: dünya donar (world.time, sayım ve tuval aynı)
    Game.startLevel(5);
    run = Game.run; w = run.world; w.enemies = []; w.shots = [];
    stepR(20);
    Game.pause();
    stepR(1);
    var t0 = w.time, j0 = JSON.stringify(E._say(w)), px0 = tuvalOzet();
    stepR(3);
    o.push("duraklat=" + Game.state + "/" + (w.time === t0) + "/" + (JSON.stringify(E._say(w)) === j0) + "/" + (tuvalOzet() === px0));
    Game.resume();
    // Seri yazıları ve titreme (en çok kelimeli bölüm: bir aşamada 7 doğru yer)
    var big = 0;
    LEVELS.forEach(function (lv, k) { if (lv.wordCount > LEVELS[big].wordCount) big = k; });
    Game.startLevel(big);
    run = Game.run; w = run.world; w.enemies = []; w.shots = [];
    run.lives = 3; stepR(3);
    var yazilar = [], tit = [], maxK = 0, maxS = 0, kamOk = true, a;
    function vur(right) {
      a = efBalon(run, right);
      if (!a) return { yazi: "balon-yok", titreme: -1, duman: -1, yaziN: -1 };
      efDokun(run, a, true);
      var fx = w._fx, sy = E._say(w);
      maxK = Math.max(maxK, sy.konfeti);
      var cx = w.camera.x, cy = w.camera.y, sh = E._sarsinti(w);
      maxS = Math.max(maxS, Math.sqrt(sh.x * sh.x + sh.y * sh.y));
      window.__r(Engine.ctx);
      if (w.camera.x !== cx || w.camera.y !== cy) kamOk = false;
      return { yazi: fx && fx.yazi.length ? fx.yazi[0].text : "-", titreme: sy.titreme, duman: fx ? fx.duman.length : 0, yaziN: sy.yazi };
    }
    for (i = 0; i < 5; i++) { var r1 = vur(true); yazilar.push(r1.yazi); tit.push(r1.titreme); }
    stepR(100); // yazı ve titreme söner
    var yw = vur(false);
    stepR(100);
    var y1 = vur(true), y2 = vur(true);
    o.push("seri=" + yazilar.join(",") + " sonra=" + y1.yazi + "," + y2.yazi + " titreme=" + tit.join("") + "/" + y2.titreme +
      " sarsinti=" + (maxS > 0 && maxS <= 2 + 1e-9) + " kamera=" + kamOk);
    o.push("yanlis=duman" + yw.duman + "/yazi" + yw.yaziN + "/titreme" + yw.titreme);
    // Konfeti üst sınırı: üst üste 5 büyük seri
    for (i = 0; i < 5; i++) E.dogru(w, w.player.x, w.player.y, 5);
    o.push("konfeti=" + Math.max(maxK, E._say(w).konfeti) + "/" + (E._say(w).konfeti <= 80) + " oyunda en cok=" + maxK);
    // Ayar: kapalıyken etkisiz, açınca geri
    E.ayar(false); stepR(2);
    var kapali = !E.aktif(w) && E._say(w).hava === 0 && E._say(w).konfeti === 0 && efektKayit() === "0";
    E.ayar(true); stepR(2);
    o.push("ayar=" + kapali + "/" + (E.aktif(w) && E._say(w).hava > 0));
    // Fizik eşitliği: aynı tohum ve aynı girdiyle efekt açık / kapalı 300 kare
    function oyna(acik) {
      var rs = Math.random, seed = 987654;
      Math.random = function () { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
      try {
        E.ayar(acik); E._tohum(7);
        Game.startLevel(0);
        var r2 = Game.run, w2 = r2.world, p = w2.player, iz = [], hv = 0;
        w2.enemies = []; w2.shots = [];
        for (var f = 0; f < 300; f++) {
          I.right = f < 200 || f > 260; I.left = f >= 200 && f <= 240;
          I.jump = f % 45 < 12; I.jumpPressed = f % 45 === 0;
          stepR(1);
          hv = Math.max(hv, E._say(w2).hava + E._say(w2).konfeti);
          iz.push([p.x, p.y, p.w, p.h, p.vx, p.vy].join(","));
        }
        I.reset();
        return { iz: iz, hv: hv, can: r2.lives, durum: Game.state };
      } finally { Math.random = rs; }
    }
    var A = oyna(true), B = oyna(false), fark = -1;
    for (i = 0; i < 300; i++) if (A.iz[i] !== B.iz[i]) { fark = i; break; }
    E.ayar(true);
    o.push("fizik=" + (fark < 0 && A.iz.length === 300) + (fark >= 0 ? "@" + fark : "") + " efekt=" + (A.hv > 0) + "/" + (B.hv === 0));
    efektGeri(eski);
    Grades.set(2);
    log("efekt: " + o.join(" "));
  }
  // Tuvalin seyrek piksel özeti (duraklatmada hava kıpırdamasın)
  function tuvalOzet() {
    var c = Engine.ctx.canvas, h = 0;
    try {
      var d = Engine.ctx.getImageData(0, 0, c.width, c.height).data;
      for (var i = 0; i < d.length; i += 4 * 97) h = (Math.imul(h, 31) + d[i] + d[i + 1] * 3 + d[i + 2] * 7) | 0;
    } catch (e) { return "yok"; }
    return h;
  }

  // 2. sınıf canlandırması (World.prototype._animDurum): iniş, toz, göz kırpma, el sallama, dans
  function animTests() {
    var o = [], eski = efektKayit();
    efektGeri("1");
    Grades.set(2); Game.startLevel(0);
    var run = Game.run, w = run.world, p = w.player, d, f;
    w.enemies = []; w.shots = []; w.bubbles = []; run.lives = 3;
    stepR(30);
    // İniş: havadan düşer, yere değince olcekY < 1, 0,15 sn sonra 1
    p.y -= 120; p.vy = 0; p.onGround = false;
    var minY = 9, inis = -1;
    for (f = 0; f < 90; f++) {
      stepR(1); d = w._animDurum();
      if (p.onGround && inis < 0) inis = f;
      if (inis >= 0) minY = Math.min(minY, d.olcekY);
    }
    o.push("inis=" + (minY < 1) + "/" + minY.toFixed(2) + " sonra=" + w._animDurum().olcekY);
    // Koşu tozu
    var tz = 0;
    I.right = true;
    for (f = 0; f < 60; f++) { stepR(1); tz = Math.max(tz, w._animDurum().toz); }
    I.reset();
    o.push("toz=" + tz + "/" + (tz > 0 && tz <= 6));
    // Durgun: 2,5 sn sonra kırpma, 6 sn sonra el sallama
    p.vx = 0; stepR(30);
    var kirp = -1, salla = -1;
    for (f = 0; f < 480; f++) {
      stepR(1); d = w._animDurum();
      if (d.kirpma && kirp < 0) kirp = d.durgun;
      if (d.salla > 0 && salla < 0) salla = d.durgun;
    }
    o.push("kirpma=" + (kirp >= 2.5) + "@" + kirp.toFixed(1) + " salla=" + (salla >= 6) + "@" + salla.toFixed(1));
    // Okula giriş: dans evresi ve bölüm sonu
    run.allFound = true; w.flag.open = true;
    p.x = w.flag.x - T * 4; p.y = w.flag.baseY - p.h; p.vx = p.vy = 0; p.invuln = 0;
    var dans = 0, evre = {};
    for (f = 0; f < 900 && Game.state === "playing"; f++) {
      I.right = !w.entering; stepR(1);
      if (w.entering) evre[w.entering.phase] = 1;
      dans = Math.max(dans, w._animDurum().dans);
    }
    I.reset();
    o.push("dans=" + (dans > 0) + "/" + dans.toFixed(2) + " evre=" + Object.keys(evre).join(">") + " son=" + Game.state);
    efektGeri(eski);
    log("canlandirma: " + o.join(" "));
  }

  // ---------- Kıyafet ve evcil hayvan (js/kiyafet.js, js/hayvan.js) ----------
  var PARCALAR = ["cap", "scarf", "glasses", "backpack", "hat", "crown", "boots", "cape", "wizard-hat", "golden-cape"]; // hayvan olmayan 10 eşya
  var HAYVANLAR = ["cat", "dog", "rabbit", "parrot"];
  function secimOf(id) { var o = {}; o[Kiyafet.bul(id).yuva] = id; return o; }
  // Math.random'u tohumlar; dönen işlev eskisini geri koyar
  function tohumla(seed) {
    var rs = Math.random;
    Math.random = function () { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
    return function () { Math.random = rs; };
  }
  // Tek karakteri 200x200 tuvale çizer, bütün piksellerin özetini verir. e: Player alanları (vx, climbing, pose...)
  var kvCtx = null;
  function figurOzet(avatar, kiyafet, e, sar) {
    if (!kvCtx) { kvCtx = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); kvCtx.canvas.width = kvCtx.canvas.height = 200; }
    var pl = new Entities.Player(90, 120);
    pl.avatar = avatar; pl.onGround = true; pl.anim = 0.3; pl.invuln = 0;
    Object.keys(e || {}).forEach(function (k) { pl[k] = e[k]; });
    Kiyafet.giydir(pl, kiyafet);
    kvCtx.setTransform(1, 0, 0, 1, 0, 0); kvCtx.clearRect(0, 0, 200, 200);
    pl.draw(sar ? sar(kvCtx) : kvCtx, true);
    return pikselOzet(kvCtx);
  }
  function pikselOzet(g) {
    var d = g.getImageData(0, 0, 200, 200).data, h = 0;
    for (var i = 0; i < d.length; i++) h = (Math.imul(h, 31) + d[i]) | 0;
    return h;
  }
  // Kiyafet.ciz hatayı yutar: tuvali saran vekil, atılan ve sonlu olmayan sayı alan çağrıları, geçersiz renkleri yazar.
  // islem: sırayla çağrılan tuval işlevleri (yarıda kesilen çizim son işleminden anlaşılır)
  function izliTuval(g, st) {
    return new Proxy(g, {
      get: function (t, k) {
        var v = t[k];
        if (typeof v !== "function") return v;
        return function () {
          st.islem.push(k);
          for (var i = 0; i < arguments.length; i++) if (arguments[i] === undefined || (typeof arguments[i] === "number" && !isFinite(arguments[i]))) st.hata.push(k + "(" + arguments[i] + ")");
          try { return v.apply(t, arguments); } catch (e) { st.hata.push(k + ": " + e.message); throw e; }
        };
      },
      set: function (t, k, v) {
        if (v === undefined || (typeof v === "number" && !isFinite(v))) st.hata.push(k + "=" + v);
        t[k] = v;
        return true;
      }
    });
  }
  // Doğru / yanlış balona dokunur; efDokun'dan farkı süreye dokunmaması
  function dokun(b) {
    var w = Game.run.world;
    w.touchingBubble = function () { return b; };
    step(1);
    delete w.touchingBubble;
  }
  // Aynı tohum ve girdiyle 2. sınıf 1. bölümü: her karede oyuncu ve kamera; cevap: 60. karede yanlış, 200. karede doğru
  function tohumluOyna(secim, cevap) {
    Grades.set(2); Game.startLevel(0); // ısınma: canavar adlarının karışması önceki bölüme bağlı (assignEnemyNames)
    var geri = tohumla(987654), SD = window.SaveData, yw = SD.wrongWord, rw = SD.rightWord;
    SD.wrongWord = SD.rightWord = function () { }; // yanlış kelime kaydı sonraki oyunun hedeflerini değiştirmesin
    try {
      Efekt._tohum(7); Kiyafet.sec(secim);
      Game.startLevel(0);
      var r = Game.run, w = r.world, p = w.player, iz = [], yard = 0, f;
      p.avatar = Entities.makeAvatar("Deneme", "kiz");
      w.enemies = []; w.shots = [];
      for (f = 0; f < 300; f++) {
        I.right = f < 200 || f > 260; I.left = f >= 200 && f <= 240;
        I.jump = f % 45 < 12; I.jumpPressed = f % 45 === 0;
        stepR(1);
        if (cevap && (f === 60 || f === 200)) { var a = efBalon(r, f === 200); if (a) dokun(a.bubble); }
        if (w.hayvan && Hayvan._durum(w).yardim) yard++;
        iz.push([p.x, p.y, p.w, p.h, p.vx, p.vy, w.camera.x, w.camera.y].join(","));
      }
      I.reset();
      return { iz: iz.join(";"), kural: [r.lives, r.score, r.errors, r.timeLeft, r.streak, r.qIndex, r.learned.length, Game.state].join(","),
        rnd: Math.random(), giyili: !!p.kiyafet, hayvan: !!w.hayvan, yardim: yard, hata: r.errors };
    } finally { geri(); SD.wrongWord = yw; SD.rightWord = rw; }
  }

  function kiyafetTests() {
    var o = [], K = window.Kiyafet, eski = efektKayit();
    if (!K) { log("HATA kiyafet: Kiyafet yok"); return; }
    var bosBasla = JSON.stringify(K.secili()) === "{}"; // sayfa açılışındaki seçim
    efektGeri("1");
    var sira = K.KATALOG.map(function (e) { return e.id + ":" + e.yuva + ":" + e.yildiz; }).join(" ");
    o.push("katalog=" + K.KATALOG.length + "/" + (sira === "cap:bas:2 scarf:boyun:4 cat:hayvan:7 glasses:yuz:10 backpack:sirt:13 dog:hayvan:16 hat:bas:19 crown:bas:23 " +
      "rabbit:hayvan:27 boots:ayak:31 cape:sirt:35 parrot:hayvan:40 wizard-hat:bas:46 golden-cape:sirt:51" &&
      K.bul("wizard-hat").en === "wizard hat" && K.bul("golden-cape").en === "golden cape" && K.KATALOG.every(function (e) { return e.tr && e.en; })));
    // Yuva: aynı yuvada tek eşya, geçersiz seçim atılır, secili() kopyadır
    function J() { var s = K.secili(); return Object.keys(s).sort().map(function (k) { return k + ":" + s[k]; }).join(" "); }
    var y = [];
    K.sec({});
    y.push(K.tak("cap") && J() === "bas:cap");
    y.push(K.tak("crown") && K.tak("dog") && J() === "bas:crown hayvan:dog");
    y.push(!K.tak("yok") && J() === "bas:crown hayvan:dog");
    K.secili().bas = "cap"; y.push(J() === "bas:crown hayvan:dog");
    K.cikar("bas"); y.push(J() === "hayvan:dog");
    K.sec({ bas: "cape", yuz: "glasses", boyun: "yok", kol: "cap" }); y.push(J() === "yuz:glasses");
    K.sec(null); y.push(J() === "");
    o.push("yuva=" + (y.indexOf(false) < 0 ? true : "false@" + y.indexOf(false)));
    // Varsayılan: hiçbir şey takılı değil
    Grades.set(2); Game.startLevel(0);
    o.push("varsayilan=" + (bosBasla && !Game.run.world.player.kiyafet) + "/" + !Game.run.world.hayvan);
    // Her yuva doluyken bölümde hepsi takılıdır
    var hepsi = { bas: "wizard-hat", yuz: "glasses", boyun: "scarf", sirt: "golden-cape", ayak: "boots", hayvan: "cat" };
    K.sec(hepsi);
    Game.startLevel(0);
    var dn = Game.run.world;
    o.push("hepsi=" + (!!dn.hayvan && Object.keys(dn.player.kiyafet || {}).sort().join() === "ayak,bas,boyun,sirt,yuz"));
    // Her eşya her duruşta, iki gövdede tuvali değiştirir; tuval hatası yok, çizim yarıda kalmaz
    var AV = Entities.makeAvatar("Deneme", "kiz"), PS = { blink: false, wave: 0, waveT: 0, dance: 0, danceT: 0 };
    function poz(k) { var q = {}; Object.keys(PS).forEach(function (n) { q[n] = k[n] || PS[n]; }); return { pose: q }; }
    var DUR = [{}, { vx: 220 }, { vx: -220, facing: -1 }, { onGround: false, vy: -400 }, { onGround: false, vy: 600, vx: 120 },
      poz({ wave: 1, waveT: 0.4 }), poz({ dance: 1, danceT: 0.3 }), { climbing: true, climbT: 0.4, onGround: false }];
    var st = { islem: [], hata: [] }, asil = K.ciz, cagri = 0, yarim = [], n = 0, govde = { insan: 0, kus: 0 }, arka = 0;
    function sar(g) { return izliTuval(g, st); }
    K.ciz = function (g, p, parca, gv, x, yy, ar) { // entities.js her çağrıda window.Kiyafet.ciz'e bakar
      cagri++;
      st.islem = [];
      asil.apply(K, arguments);
      var s = st.islem;
      // Tamamlanan çizim fill / stroke ile biter; ardından yalnız restore + beginPath gelir
      if (s.length && !(s[s.length - 1] === "beginPath" && s[s.length - 2] === "restore" && /^(fill|stroke)$/.test(s[s.length - 3]))) yarim.push(p.kiyafet && parca + "/" + gv + "/" + s.slice(-3).join("+"));
    };
    try {
      PARCALAR.forEach(function (id) {
        var tamam = { insan: true, kus: true }, yv = K.bul(id).yuva, s = secimOf(id);
        ["insan", "kus"].forEach(function (gv) {
          DUR.forEach(function (e) {
            var a = gv === "insan" ? AV : null, gizli = gv === "insan" && !!e.climbing && yv === "yuz"; // arkadan gözlük görünmez
            if ((figurOzet(a, null, e) === figurOzet(a, s, e, sar)) !== gizli) tamam[gv] = false;
          });
          if (tamam[gv]) govde[gv]++;
        });
        if (tamam.insan && tamam.kus) n++;
        // Tırmanırken sırttan görünüş: önden çizimden başka (arka = false ile aynı olsaydı fark etmezdi)
        if (yv === "bas" || yv === "boyun" || yv === "sirt") {
          var duz = asilArka(s, true), on = asilArka(s, false);
          if (duz !== on || id === "hat" || id === "crown" || id === "wizard-hat") arka++; // bu üç şapka her yönden aynı
        }
      });
      o.push("ciz=" + n + "/" + PARCALAR.length + " govde=" + ((govde.insan === 10) + (govde.kus === 10)) + " arka=" + (arka === 8) +
        " hata=" + st.hata.length + "/" + yarim.length);
      if (st.hata.length || yarim.length) log("HATA kiyafet cizimi: " + st.hata.slice(0, 4).concat(yarim.slice(0, 4)).join(" | "));
      function pay(av, s) { var pl = new Entities.Player(0, 0); pl.avatar = av; K.giydir(pl, s); return K.etiketPay(pl); }
      o.push("etiket=" + (pay(AV, hepsi) > 10 && pay(null, hepsi) > 10 && pay(AV, {}) === 0 && pay(null, secimOf("boots")) === 0));
      // Çıkarınca ilk hâline döner
      var ilk = figurOzet(AV, null), giyik;
      K.sec(hepsi); giyik = figurOzet(AV, K.secili());
      ["bas", "yuz", "boyun", "sirt", "ayak"].forEach(function (k) { K.cikar(k); });
      o.push("geri=" + (giyik !== ilk && figurOzet(AV, K.secili()) === ilk && J() === "hayvan:cat"));
    } finally { K.ciz = asil; }
    function asilArka(s, ar) { // tek parçanın kendisi: arkadan / önden
      kvCtx.setTransform(1, 0, 0, 1, 0, 0); kvCtx.clearRect(0, 0, 200, 200);
      var pl = new Entities.Player(0, 0); K.giydir(pl, s); pl.climbing = true;
      kvCtx.save(); kvCtx.translate(100, 130);
      asil(kvCtx, pl, pl.kiyafet.sirt ? "sirtArka" : pl.kiyafet.bas ? "bas" : "boyun", "insan", 0, 0, ar);
      kvCtx.restore();
      return pikselOzet(kvCtx);
    }
    var giy5 = { bas: "wizard-hat", yuz: "glasses", boyun: "scarf", sirt: "golden-cape", ayak: "boots" };
    var A = tohumluOyna({}), B = tohumluOyna(giy5);
    o.push("fizik=" + (!A.giyili && B.giyili && A.iz === B.iz && A.kural === B.kural && A.rnd === B.rnd));
    K.sec({});
    efektGeri(eski);
    Grades.set(2);
    log("kiyafet: " + o.join(" "));
  }

  function hayvanTests() {
    var o = [], H = window.Hayvan, K = window.Kiyafet, eski = efektKayit(), geri = tohumla(24681), run, w, p, f, d, i;
    if (!H) { geri(); log("HATA hayvan: Hayvan yok"); return; }
    efektGeri("1");
    function D() { return H._durum(w); }
    function kur(tur, idx) {
      K.sec({ hayvan: tur }); Grades.set(2); Game.startLevel(idx || 0);
      run = Game.run; w = run.world; p = w.player; w.enemies = []; w.shots = []; I.reset(); step(20);
    }
    function ayak() { return p.y + p.h; }
    function arasi() { return Math.abs(D().x - p.x - p.w / 2); }
    // Oyuncuyu balonun altındaki zemine koyar (dx: yana kayma)
    function altina(b, dx) { p.x = b.cx - p.w / 2 + (dx || 0); p.y = groundUnder(w, b) - p.h; p.vx = p.vy = 0; I.reset(); w.snapCamera(); step(4); }
    // Testin kendi hesabı: doğru balonlardan oyuncuya en yakını (efBalon ile aynı süzgeç)
    function beklenen() {
      var e = efHedef(run), best = null, bd = 1e9;
      run.assign.forEach(function (x) {
        if ((run.phase === 2 ? x.token : x.word && x.word.en) !== e || x.bubble.state !== "idle" || run.resolved.indexOf(x.bubble) >= 0) return;
        var q = Math.abs(x.bubble.cx - p.x - p.w / 2) + Math.abs(x.bubble.cy - p.y);
        if (q < bd) { bd = q; best = x.bubble; }
      });
      return best;
    }
    function yanlis() { dokun(efBalon(run, false).bubble); }
    function dogru() { dokun(efBalon(run, true).bubble); }
    // Düz harita (gerçek World.update, Game yok): P satır 12'de, zemin 13'te
    function duz(tur, degis) {
      var rows = []; for (var r = 0; r < 15; r++) rows.push(new Array(71).join(r > 12 ? "#" : "."));
      rows[12] = "......P" + rows[12].slice(7);
      Object.keys(degis || {}).forEach(function (r2) { var c = degis[r2][0]; rows[r2] = rows[r2].slice(0, c) + degis[r2][1] + rows[r2].slice(c + 1); });
      w = World.fromLevel({ map: rows, bg: "orman" }); p = w.player; I.reset();
      H.kur(w, tur);
      tik(10);
    }
    function tik(n, fn) { for (var k = 0; k < n; k++) { w.update(DT); I.endFrame(); if (fn) fn(k); } }
    try {
      // Kurulum ve çizim: 4 tür, 7 duruş; her duruş öbüründen farklı
      var say = 0;
      HAYVANLAR.forEach(function (t) {
        kur(t); d = D();
        var g = {}, st = { islem: [], hata: [] };
        if (!kvCtx) figurOzet(null, null);
        ["dur", "kos", "zipla", "tirman", "sevin", "uzul", "goster"].forEach(function (z) {
          kvCtx.setTransform(1, 0, 0, 1, 100, 120); kvCtx.clearRect(-100, -120, 200, 200);
          H._figur(izliTuval(kvCtx, st), t, { poz: z, pozT: 0.1, t: 0.35, yol: 20, vy: 0, yon: 1 });
          g[pikselOzet(kvCtx)] = 1;
        });
        var fark = Object.keys(g).length; // papağanda dur = zipla = tirman (hep uçar)
        if (d && d.tur === t && d.mod === "takip" && fark === (t === "parrot" ? 5 : 7) && !st.hata.length) say++;
        else log("HATA hayvan turu " + t + ": durus=" + fark + " " + st.hata.slice(0, 3).join(" | "));
      });
      o.push("tur=" + say + "/" + HAYVANLAR.length);
      // Takip: koşarken 60 px içinde arkadan gelir, ışınlanmaz, duvara girmez. Durunca: yerde, yanında, kıpırtısız, oyuncuya bakar
      var tk = [], dr = [];
      HAYVANLAR.forEach(function (t) {
        duz(t);
        var x0 = p.x, ok = true, kos = 0;
        I.right = true;
        tik(150, function (k) {
          if (k < 40) return;
          d = D();
          var geride = p.x + p.w / 2 - d.x;
          if (!(geride > 15 && geride < 62) || d.duvarda || d.isin || (t !== "parrot" && !d.yerde)) ok = false;
          if (d.poz === "kos") kos++;
        });
        tk.push(ok && kos > 100 && p.x - x0 > 400);
        // Havadayken tuşu bırakıp iner: hayvan havada kalmaz
        I.jump = I.jumpPressed = true; tik(8); I.right = false; tik(20); I.jump = false; tik(100);
        var a0 = D(), kip = 0;
        tik(40, function () { d = D(); kip = Math.max(kip, Math.abs(d.x - a0.x)); });
        dr.push(p.onGround && kip < 0.5 && d.poz === "dur" && arasi() > 15 && arasi() < 62 && d.yon === (p.x + p.w / 2 > d.x ? 1 : -1) &&
          (t === "parrot" ? d.y < ayak() - 5 && d.y > ayak() - 30 : d.yerde && Math.abs(d.y - ayak()) < 0.5));
      });
      o.push("takip=" + hepsiMi(tk) + " durunca=" + hepsiMi(dr));
      // Hareketli platform: yatayda ve dikeyde hayvan platformun üstünde kalır
      var pl = ["H", "V"].map(function (ch) {
        duz("dog", { 10: [20, ch] });
        var q = w.platforms[0], mn = 1e9, mx = -1e9, ok = true;
        p.x = q.x + 50; p.y = q.y - p.h; p.vx = p.vy = 0;
        tik(300, function (k) {
          if (k < 40) return;
          d = D();
          var v = ch === "H" ? q.x : q.y; mn = Math.min(mn, v); mx = Math.max(mx, v);
          if (p.ground !== q || Math.abs(d.y - q.y) > 2.5 || d.x < q.x - 2 || d.x > q.x + q.w + 2 || d.isin > 1 || d.poz !== "dur") ok = false;
        });
        return ok && mx - mn > 60;
      });
      o.push("platform=" + hepsiMi(pl));
      // Tırmanma: sarmaşıkta arkasından tırmanır, tepede yere basar
      function sarmasigaCik(fn) {
        var v = w.vine;
        p.x = v.x - p.w / 2; p.y = v.spec.step * T - p.h; p.vx = p.vy = 0; I.reset(); step(5);
        I.jump = I.jumpPressed = true; step(20); I.reset(); step(250);
        p.x = v.x - p.w / 2; p.y = v.groundY - p.h; p.vx = p.vy = 0; step(5);
        I.jump = true;
        for (f = 0; f < 900 && v.state !== "arrived"; f++) { step(1); fn(f); }
        I.reset(); step(60);
      }
      kur("cat");
      var tir = 0, hizada = true;
      sarmasigaCik(function () { d = D(); if (p.climbing && d.poz === "tirman") { tir++; if (Math.abs(d.x - w.vine.x) > 20) hizada = false; } });
      d = D();
      o.push("tirman=" + (tir > 60 && hizada && w.vine.state === "arrived" && d.yerde && d.mod === "takip" && d.poz !== "tirman" && Math.abs(d.y - ayak()) < 3 && arasi() < 62));
      // Çukura düşme: hayvan dünya altına inmez, dönünce oyuncunun yanındadır
      var du = ["rabbit", "parrot"].map(function (t) {
        kur(t);
        var l0 = run.lives, alt = true;
        p.y = w.pixelHeight - 5; p.vy = 300; p.onGround = false; p.x += 300;
        for (f = 0; f < 60; f++) { step(1); if (D().y > w.pixelHeight) alt = false; }
        step(60); d = D();
        return alt && run.lives === l0 - 1 && d.isin >= 1 && arasi() < 62 && Math.abs(d.y - ayak()) < 30 && d.mod === "takip";
      });
      o.push("dusunce=" + hepsiMi(du));
      // Okula giriş: kapıda dans eder (sevin), oyuncuyla birlikte kapıda söner, bölüm biter
      kur("dog");
      run.allFound = true; w.flag.open = true;
      p.x = w.flag.x - T * 4; p.y = w.flag.baseY - p.h; p.vx = p.vy = 0; w.snapCamera(); step(30);
      var dans = false, sonen = true, once = D().alfa === 1;
      for (f = 0; f < 900 && Game.state === "playing"; f++) {
        I.right = !w.entering; stepR(1); d = D();
        if (!w.entering) continue;
        if (w.entering.phase === "dance" && d.poz === "sevin") dans = true;
        if (w.entering.phase === "in" && Math.abs(d.alfa - (1 - w.entering.k)) > 0.05) sonen = false;
      }
      I.reset(); d = D();
      o.push("okul=" + (once && dans && sonen && d.alfa === 0 && arasi() < 3) + "/" + Game.state);
      // Sevinç ve üzüntü (poz bir sonraki adımda değişir); ikisi de söner
      var sev = [], uzu = [];
      HAYVANLAR.forEach(function (t) {
        kur(t); dogru(); step(1); d = D();
        sev.push(d.poz === "sevin" && d.dogru === 1 && d.yanlis === 0 && (step(70), D().poz === "dur"));
        kur(t); yanlis(); step(1); d = D();
        uzu.push(d.poz === "uzul" && d.yanlis === 1 && d.dogru === 0);
      });
      o.push("sevinc=" + hepsiMi(sev) + " uzgun=" + hepsiMi(uzu));
      // Gökyüzü bonusu: tepki var, yardım yok
      kur("dog");
      var bn = [true, false].map(function (right, k) {
        var q = run.bonus[k], b = q.bubbles.filter(function (x) { return (x.word.en === q.word.en) === right; })[0];
        Game._test.handleBubble(b); step(1); d = D();
        return d.poz === (right ? "sevin" : "uzul") && !run.yardim;
      });
      o.push("bonus=" + bn.join("/"));
      // Yardım: üç aşamada gösterilen balon, testin kendi bulduğu en yakın doğru balon; doğrudan sonra biter
      var ikinci = null, bitis = [];
      o.push("yardim=" + [0, 1, 2].map(function (k) {
        kur(["cat", "dog", "parrot"][k]);
        if (k) Game._test.setupPhase(k);
        altina(efBalon(run, false).bubble, 40);
        yanlis();
        var erken = false;
        for (f = 0; f < 30; f++) { step(1); if (D().yardim) erken = true; } // önce üzülür
        step(90); d = D();
        var b = beklenen(), yer = d.ekranDisi || (Math.abs(d.x - b.cx) < 20 && d.y <= b.y + 5 && d.y > b.y - 45);
        var iyi = !erken && d.mod === "yardim" && d.poz === "goster" && !!b && d.balon === b && Game._test.dogruBalon() === b && yer;
        dogru(); step(170); d = D();
        bitis.push(run.yardim.bitti && d.mod === "takip" && d.balon === null && arasi() < 62);
        // Aynı bölümde ikinci yanlış: yeni yardım yok
        if (k === 0) { yanlis(); ikinci = false; for (f = 0; f < 200; f++) { step(1); if (D().yardim) ikinci = true; } if (D().yanlis !== 2) ikinci = "vurulamadi"; }
        return iyi ? 1 : 0;
      }).join("/") + " bitis=" + hepsiMi(bitis) + " ikinci=" + ikinci);
      // Balon ekran dışında: hayvan ekranda kalır, balonun yönünü gösterir
      kur("rabbit");
      var uz = run.assign.filter(function (x) { return x.bubble.cx - p.x > CONFIG.WIDTH && x.word; })[0];
      if (uz) run.targets[run.qIndex] = uz.word;
      yanlis(); step(120); d = D();
      o.push("uzak=" + (!!uz && d.mod === "yardim" && d.ekranDisi && d.balon === uz.bubble && Math.cos(d.aci) > 0 && d.x - w.camera.x > 480 && d.x - w.camera.x < CONFIG.WIDTH));
      // Gökyüzünde ve sarmaşıkta askıda; inince sürer
      function askida(cik, in_) {
        yanlis(); step(120); var once = D().mod === "yardim";
        cik(); var gok = !D().yardim && !run.yardim.bitti;
        in_(); step(220); d = D();
        return once && gok && d.mod === "yardim" && d.balon === beklenen();
      }
      kur("cat");
      var sx = p.x, sy = p.y;
      var as1 = askida(function () {
        var r, c, yer = null;
        for (r = 2; r < w.baseRow && !yer; r++) for (c = 12; c < w.cols && !yer; c++) if (w.tiles[r][c] === "-" && w.tiles[r][c + 1] === "-" && w.isOneWayTile(c, r)) yer = [c, r];
        p.x = yer[0] * T + 10; p.y = yer[1] * T - p.h; p.vx = p.vy = 0; w.snapCamera(); step(90);
        if (!p.onGround || ayak() > w.baseRow * T) log("HATA hayvan: gokyuzunde durulamadi");
      }, function () { p.x = sx; p.y = sy; p.vx = p.vy = 0; w.snapCamera(); });
      kur("cat"); sx = p.x; sy = p.y;
      var asili = true;
      var as2 = askida(function () {
        sarmasigaCik(function (k) { if (p.climbing && k > 60 && D().yardim) asili = false; });
        if (w.vine.state !== "arrived") log("HATA hayvan: sarmasiga cikilamadi");
      }, function () { p.x = sx; p.y = sy; p.vx = p.vy = 0; w.snapCamera(); });
      o.push("askida=" + as1 + "/" + (as2 && asili));
      // Can bitince yardım yok
      kur("cat"); run.lives = 1; yanlis(); step(100);
      o.push("olum=" + (Game.state === "gameOver" && !run.yardim && !D().yardim));
      // Duraklatınca donar (yardım sırasında: ok ve hayvan sallanır), sürdürünce ilerler
      kur("parrot"); yanlis(); stepR(90);
      Game.pause(); stepR(1);
      var j0 = JSON.stringify(D(), atla), t0 = w.hayvan.t, px0 = tuvalOzet();
      stepR(20);
      var dk = Game.state === "paused" && JSON.stringify(D(), atla) === j0 && w.hayvan.t === t0 && tuvalOzet() === px0;
      Game.resume(); stepR(5);
      o.push("duraklat=" + (dk && w.hayvan.t > t0));
    } finally { geri(); I.reset(); }
    function atla(k, v) { return k === "balon" ? !!v : v; }
    // Aynı tohum ve girdiyle hayvan var / yok: oyuncu, kamera, can, puan, süre, hata aynı
    var A = tohumluOyna({}), E0 = tohumluOyna({}, true), fz = true, kr = true, yar = 0;
    HAYVANLAR.forEach(function (t) {
      var B = tohumluOyna({ hayvan: t }), C2 = tohumluOyna({ hayvan: t }, true);
      if (!B.hayvan || A.hayvan || A.iz !== B.iz || A.rnd !== B.rnd) fz = false;
      if (C2.iz !== E0.iz || C2.kural !== E0.kural || A.kural !== B.kural || C2.rnd !== E0.rnd || C2.hata !== 1) kr = false;
      if (C2.yardim > 0) yar++;
    });
    o.push("fizik=" + fz + " kural=" + (kr && yar === 4));
    K.sec({});
    efektGeri(eski);
    Grades.set(2);
    log("hayvan: " + o.join(" "));
    function hepsiMi(a) { return a.every(Boolean) ? true : "false@" + a.map(function (x) { return x ? 1 : 0; }).join(""); }
  }

  // Bölüm sonu kutlaması (UI.showLevelEnd d.fx) ve Efektler ayarı
  function levelEndFxTests() {
    var o = [], E = window.Efekt, $ = function (id) { return document.getElementById(id); }, eski = efektKayit();
    efektGeri("1");
    Grades.set(2); Game.startLevel(0);
    var run = Game.run, scr = $("screen-levelend");
    run.world.enemies = []; run.world.shots = [];
    run.learned = [];
    for (var i = 0; i < 12; i++) run.learned.push({ en: "word" + i, tr: "kelime" + i });
    Game._test.winLevel();
    var stars = scr.querySelectorAll(".star-drop"), li = $("end-words").querySelectorAll("li.card-in");
    var gec = stars.length ? stars[0].style.animationDelay.split(",").map(function (x) { return parseFloat(x); }) : [];
    var sd = Sound.starDelay(0);
    o.push("fx=" + scr.classList.contains("fx") + " yildiz=" + stars.length + " gecikme=" + gec.join("/") +
      " uyum=" + (gec.length === 2 && Math.abs(gec[1] - sd) < 0.006 && Math.abs(gec[0] - (sd - 0.36)) < 0.006) +
      " kart=" + li.length + "/" + (li.length ? li[li.length - 1].style.animationDelay : "-"));
    var f0 = E._say().fisek;
    function fxDolu() { // #end-fx tuvalinde çizili piksel var mı
      var c = $("end-fx"), px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      for (var k = 3; k < px.length; k += 4) if (px[k]) return true;
      return false;
    }
    stepR(30);
    var dolu = fxDolu();
    o.push("fisek=" + (f0 > 0) + "/" + (E._say().fisek > 0) + " durum=" + Game.state);
    scr.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
    o.push("atla=" + scr.classList.contains("fx-skip") + "/" + E._say().fisek + " tuval=" + dolu + "/" + fxDolu());
    // Efektler kapalı: kutlamasız
    E.ayar(false); Game.startLevel(0);
    Game.run.world.enemies = []; Game.run.world.shots = [];
    Game._test.winLevel();
    o.push("kapali=" + scr.classList.contains("fx") + "/" + scr.querySelectorAll(".star-drop").length + "/" + E._say().fisek);
    E.ayar(true);
    // Ayar anahtarı
    UI.showSettings({});
    var row = $("set-efekt-row"), a0 = E.acik();
    o.push("ayar satiri=" + !row.classList.contains("hidden"));
    $("set-efekt").click();
    var a1 = E.acik(), b1 = $("set-efekt").getAttribute("aria-pressed");
    $("set-efekt").click();
    o.push("tikla=" + (a1 === !a0) + "/" + b1 + " geri=" + (E.acik() === a0));
    efektGeri(eski);
    UI.showScreen && UI.showScreen(null);
    log("bolum sonu: " + o.join(" "));
  }

  // ---------- Dolabım (js/birlestir.js dolap alanı, js/game.js dolap*, js/ui.js showDolap) ----------
  var D1 = "DENEME BİR", D2 = "DENEME İKİ"; // uydurma adlar
  var DT1 = "2026-01-01T10:00:00.000Z", DT2 = "2026-02-01T10:00:00.000Z";
  // Kayıt yazar: ilk bölümlerden başlayarak toplam `yildiz` yıldız; secim verilirse dolap alanı. Giriş yapılmaz.
  function dolapKayit(ad, yildiz, secim) {
    var d = { unlocked: 12, stars: {}, best: {} };
    Grades.get(2).levels.forEach(function (l) { var s = Math.min(3, yildiz); if (s > 0) d.stars[l.id] = s; yildiz -= s; });
    if (secim) d.dolap = { s: secim, t: DT1 };
    SaveData.setUser(ad, 2); SaveData.save(d); SaveData.setUser(null);
  }
  function sira(o) { return JSON.stringify(Object.keys(o || {}).sort().map(function (k) { return k + ":" + o[k]; })); }
  function ayni(a, b) { return sira(a) === sira(b); } // anahtar sırasına bakmaz
  function esyaKart(id) { return document.querySelector('#dolap-liste .dolap-esya[data-id="' + id + '"]'); }
  function giyili(p, secim) { // oyuncudaki kıyafet, seçimin hayvan dışındaki yuvaları mı
    var k = JSON.parse(JSON.stringify(secim)); delete k.hayvan;
    return ayni(p.kiyafet, k);
  }

  function dolapTests() {
    // Eşikler: 17 bölüm x 3 = 51 yıldız
    if (!window.Kiyafet || !Birlestir.nextDolapT || !UI.showDolap) { log("HATA dolap: modül yok"); return; }
    dolapBirlestir();
    var t = Game._test, yazma = 0, okunan = [], sd = SaveData.setDolap, sp = Sound.speak, sek = document.createElement("style");
    SaveData.setDolap = function (s) { yazma++; return sd.call(SaveData, s); };
    Sound.speak = function (x) { okunan.push(x); };
    sek.textContent = "*{animation:none!important;transition:none!important}"; // yerleşim ölçüsü animasyonun ortasında alınmasın
    document.head.appendChild(sek);
    try { dolapEkran(); dolapGiris(); dolapSonu(); dovusHayvan(); }
    finally {
      SaveData.setDolap = sd; Sound.speak = sp; sek.remove();
      I.reset(); t.logout(); Kiyafet.sec({});
      [D1, D2].forEach(function (n) { SaveData.removeUser(n, 2); SaveData.removeUser(n, 2); });
      UI.showScreen(null);
    }

    function $(id) { return document.getElementById(id); }
    function gizli(e) { return e.classList.contains("hidden"); }
    function gorunur(id) { var e = $(id); return !!e && e.getClientRects().length > 0; }

    function dolapEkran() {
      var o = [], K = Kiyafet, kat = K.KATALOG;
      dolapKayit(D1, 0);
      t.enterStudent(D1, 2);
      o.push("dugme=" + (gorunur("map-dolap") && $("map-dolap").querySelector(".dolap-say").textContent === "0/14"));
      $("map-dolap").click();
      var kart = document.querySelectorAll("#dolap-liste .dolap-esya"), k0 = document.querySelectorAll('#dolap-liste [aria-disabled="true"]').length;
      var yaziOk = Game.state === "dolap" && UI.currentScreen === "dolap" && kat.every(function (e) {
        var b = esyaKart(e.id), d = b && b.querySelector(".d-durum").textContent;
        return !!b && d.indexOf(e.yildiz + " yıldızda") >= 0 && b.textContent.indexOf(e.en) >= 0 && b.textContent.indexOf(e.tr) >= 0 && !b.disabled;
      });
      yazma = 0; okunan = [];
      kat.forEach(function (e) { esyaKart(e.id).click(); });
      var kt = ayni(K.secili(), {}) && yazma === 0 && !document.querySelector('#dolap-liste [aria-pressed="true"]');
      var ko = okunan.join() === kat.map(function (e) { return e.en; }).join();
      $("dolap-back").click(); t.logout();
      dolapKayit(D1, 51);
      t.enterStudent(D1, 2); $("map-dolap").click();
      o.push("kart=" + kart.length + " kilitli=" + k0 + "/" + document.querySelectorAll('#dolap-liste [aria-disabled="true"]').length);
      o.push("kilit yazisi=" + yaziOk + " kilitli tik=" + kt + "/" + ko);
      function disk() { return SaveData.loadUser(D1, 2).dolap; }
      function basili(id) { return esyaKart(id).getAttribute("aria-pressed") === "true"; }
      var cv = $("dolap-onizleme").getContext("2d");
      function resim() { UI.drawDolap(1); return pikselOzet(cv); }
      var r0 = resim();
      yazma = 0; okunan = [];
      esyaKart("cap").click();
      var r1 = resim();
      o.push("tak=" + (basili("cap") && ayni(K.secili(), { bas: "cap" }) && ayni(disk().s, { bas: "cap" }) && !!disk().t && yazma === 1));
      esyaKart("hat").click();
      var yuva = basili("hat") && !basili("cap") && ayni(disk().s, { bas: "hat" });
      esyaKart("dog").click();
      var ikili = ayni(disk().s, { bas: "hat", hayvan: "dog" });
      esyaKart("dog").click(); esyaKart("hat").click();
      o.push("cikar=" + (!basili("hat") && ikili && ayni(K.secili(), {}) && ayni(disk().s, {}) && !!disk().t));
      o.push("ayni yuva=" + yuva + " okundu=" + (okunan.join() === "cap,hat,dog,dog,hat"));
      o.push("onizleme=" + (r0 !== r1 && resim() === r0));
      I.pausePressed = true; step(1);
      o.push("kapat=" + Game.state + "/" + UI.currentScreen);
      t.logout();
      log("dolap ekran: " + o.join(" "));
    }

    function dolapGiris() {
      var o = [], K = Kiyafet, A = { bas: "cap", boyun: "scarf", hayvan: "cat" };
      dolapKayit(D1, 51, A); dolapKayit(D2, 51);
      t.enterStudent(D1, 2);
      var girdi = ayni(K.secili(), A);
      t.logout();
      o.push("cikista=" + (girdi && ayni(K.secili(), {})));
      // Çıkış yapılmadan başka öğrenci: kullanıcı değiştiği anda da (harita açılmadan) önceki öğrencinin eşyası kalmamalı
      t.enterStudent(D1, 2);
      var su = SaveData.setUser, anda = null;
      SaveData.setUser = function (n) { if (n === D2) anda = K.secili(); return su.apply(SaveData, arguments); };
      try { t.enterStudent(D2, 2); } finally { SaveData.setUser = su; }
      o.push("baska=" + (!!anda && ayni(anda, {}) && ayni(K.secili(), {}) && ayni(SaveData.loadUser(D2, 2).dolap.s, {})));
      t.enterStudent(D1, 2);
      o.push("geri=" + ayni(K.secili(), A));
      Game.startLevel(0);
      var w = Game.run.world, b1 = giyili(w.player, A), b2 = !!w.hayvan && w.hayvan.tur === "cat";
      t.logout();
      // Kayıtta kilitli eşya: takılmaz, kayıttan da silinmez
      var C = { bas: "crown", boyun: "scarf", hayvan: "parrot" };
      dolapKayit(D2, 10, C);
      t.enterStudent(D2, 2);
      o.push("kilitli kayit=" + (ayni(K.secili(), { boyun: "scarf" }) && ayni(SaveData.load().dolap.s, C)));
      Game.startLevel(0);
      w = Game.run.world;
      b1 = b1 && giyili(w.player, { boyun: "scarf" }); b2 = b2 && !w.hayvan;
      t.logout();
      o.push("bolumde=" + b1 + "/" + b2);
      log("dolap giris: " + o.join(" "));
    }

    // Bildirimdeki İngilizce adlar; satır gizliyse ya da boşsa []
    function yeniler() {
      var e = $("end-yeni"), p = document.querySelector("#screen-levelend .panel");
      if (gizli(e) !== !p.classList.contains("yeni") || gizli(e) !== !e.textContent) return ["tutarsiz"];
      return gizli(e) ? [] : Kiyafet.KATALOG.filter(function (k) { return e.textContent.indexOf(k.en + " – " + k.tr) >= 0; }).map(function (k) { return k.id; });
    }
    function kazan() {
      var r = Game.run;
      r.world.enemies = []; r.world.shots = []; r.errors = 0;
      r.learned = THEMES[0].words.slice(0, 8);
      t.winLevel();
    }

    function dolapSonu() {
      var o = [];
      dolapKayit(D1, 4); // 1. bölüm 3, 2. bölüm 1 yıldız
      t.enterStudent(D1, 2);
      Game.startLevel(idxId(3)); kazan(); // 4 -> 7: cat (7)
      o.push("yeni=" + yeniler().join());
      $("end-retry").click(); kazan();
      o.push("tekrar=" + yeniler().length);
      var son = [{ en: "wizard hat", tr: "sihirbaz şapkası" }, { en: "golden cape", tr: "altın pelerin" }];
      function goster(l) {
        UI.showLevelEnd({ title: "Harika!", stars: 3, score: 1234, timeBonus: 500, flagPoints: 100, bonusPoints: 50, best: 1234,
          words: THEMES[0].words.slice(0, 9), hasNext: true, color: "#4F8EF7", fx: true, yeni: l });
      }
      goster(son);
      var iki = yeniler().length;
      // Bir bölüm en çok 3 yıldız artırır: birlikte açılabilen bütün eşya kümeleri (başta kasket + atkı) iki telefon boyunda ölçülür
      var kume = {}, cok = 0;
      for (var y = 0; y <= 51; y++) for (var ek = 1; ek <= 3; ek++) {
        var ac = Kiyafet.yeniler(y, Math.min(51, y + ek));
        cok = Math.max(cok, ac.length);
        if (ac.length) kume[ac.map(function (e) { return e.id; }).join()] = ac;
      }
      var olcu = [[740, 360], [640, 320]].map(function (b) {
        return Object.keys(kume).every(function (k) { goster(kume[k]); return yeniler().join() === k && sigar(b[0], b[1]); });
      });
      son = kume.cap || son;
      // Bildirimden sonra dövüş sonu aynı ekranı kullanır
      goster(son);
      dovusKazan();
      o.push("iki=" + iki + " canavar=" + (Game.state === "fightEnd" && UI.currentScreen === "levelend" ? yeniler().length : "son yok") + " en cok=" + cok + " sigar=" + olcu.join("/"));
      t.logout();
      log("dolap sonu: " + o.join(" "));
    }

    // Ekran ölçüsü geçici değişir: üç düğme ve bildirim panelin görünen alanında, panel o ekrana sığıyor
    function sigar(en, boy) {
      var iw = Object.getOwnPropertyDescriptor(window, "innerWidth"), ih = Object.getOwnPropertyDescriptor(window, "innerHeight");
      Object.defineProperty(window, "innerWidth", { configurable: true, get: function () { return en; } });
      Object.defineProperty(window, "innerHeight", { configurable: true, get: function () { return boy; } });
      try {
        Ekran.apply();
        var pn = document.querySelector("#screen-levelend .panel"), p = pn.getBoundingClientRect();
        pn.scrollTop = 0;
        return Ekran.width === en && p.height <= boy && p.width <= en && ["end-retry", "end-next", "end-map", "end-yeni"].every(function (id) {
          var r = $(id).getBoundingClientRect();
          return r.width > 0 && r.height > 0 && r.top >= p.top && r.bottom <= p.bottom && r.left >= p.left && r.right <= p.right;
        });
      } finally {
        if (iw) Object.defineProperty(window, "innerWidth", iw); else delete window.innerWidth;
        if (ih) Object.defineProperty(window, "innerHeight", ih); else delete window.innerHeight;
        Ekran.apply();
      }
    }

    // Kelime Canavarı'nı harfleri toplayarak kazanır
    function dovusKazan() {
      t.showMap(); t.openFightSelect(); t.startFight(0);
      Fight._calm();
      var F = Fight.state, g = 0;
      while (!F.over && g++ < 120) {
        var c = F.sentences[F.sIndex % F.sentences.length];
        F.drops.push({ token: c.tokens[F.built], x: F.p.x, y: F.p.y - 16, vx: 0, vy: 0, w: 60, h: 32, landed: true, life: 10, gone: false });
        stepR(1);
      }
      stepR(140);
    }

    // Dövüşte hayvan kurulmaz, bölüm dünyası çizilmez
    function dovusHayvan() {
      var H = window.Hayvan, P = World.prototype, kur = H.kur, dp = P.drawPlayer, nk = 0, nc = 0, rn = true;
      dolapKayit(D1, 51, { bas: "cap", hayvan: "dog" });
      t.enterStudent(D1, 2);
      Game.startLevel(0); stepR(5); // önce hayvanlı bölüm: dünyası dövüşe taşınmamalı
      var vardi = !!Game.run.world.hayvan;
      H.kur = function () { nk++; return kur.apply(H, arguments); };
      P.drawPlayer = function () { nc++; return dp.apply(this, arguments); };
      try {
        t.showMap(); t.openFightSelect(); t.startFight(0);
        var basla = Game.state === "fight";
        Fight._calm(); stepR(60);
        rn = Game.run === null && vardi && basla && Game.state === "fight";
        Game.pause(); stepR(2); $("pause-resume").click(); stepR(2);
        rn = rn && Game.run === null;
        dovusKazan();
        rn = rn && Game.state === "fightEnd";
      } finally { H.kur = kur; P.drawPlayer = dp; }
      t.logout();
      log("dovuste hayvan: kur=" + nk + " ciz=" + nc + " run=" + rn);
    }
  }

  // Kayıt biçimi ve birleştirme (yalnız Birlestir). K: elle yazılmış katalog (id, yuva); kaynaktaki iki listeyle karşılaştırılır
  function dolapBirlestir() {
    var B = Birlestir, o = [], ESYALAR = { cap: "bas", scarf: "boyun", cat: "hayvan", glasses: "yuz", backpack: "sirt", dog: "hayvan", hat: "bas",
      crown: "bas", rabbit: "hayvan", boots: "ayak", cape: "sirt", parrot: "hayvan", "wizard-hat": "bas", "golden-cape": "sirt" };
    function k(s, tt, ep) { var d = { unlocked: 2, epoch: ep || 0 }; if (s !== undefined) d.dolap = { s: s, t: tt }; return d; }
    function J(x) { return JSON.stringify(x.dolap); }
    function bir(a, b) { return J(B.merge(a, b)); }
    var kat = Kiyafet.KATALOG;
    var katOk = kat.length === Object.keys(ESYALAR).length && kat.every(function (e) {
      return ESYALAR[e.id] === e.yuva && Kiyafet.YUVALAR.every(function (y) { // yalnız kendi yuvasında kabul edilir
        var s = {}; s[y] = e.id;
        return ayni(B.sanitize(k(s, DT1)).dolap.s, y === e.yuva ? s : {});
      });
    });
    o.push("katalog=" + kat.length + "/" + katOk);
    var a = k({ bas: "cap", hayvan: "cat" }, DT1), b = k({ boyun: "scarf" }, DT2), bos = J(B.defaults());
    o.push("sonraki=" + (bir(a, b) === J(b)) + " ters=" + (bir(b, a) === J(b))); // seçim bütün gelir: cap / cat karışmaz
    var c = k({}, DT2);
    o.push("bosaltma=" + (bir(a, c) === J(c) && bir(c, a) === J(c)));
    // Eşit tarih: çok eşyalı olan; o da eşitse sıradan bağımsız tek sonuç
    var x = k({ bas: "cap" }, DT1), y = k({ bas: "hat" }, DT1), z = bir(x, y);
    o.push("esit=" + (bir(a, x) === J(a) && bir(x, a) === J(a) && z === bir(y, x) && (z === J(x) || z === J(y))));
    o.push("alansiz=" + (bir(a, k()) === J(a) && bir(k(), a) === J(a) && J(B.sanitize(k())) === bos && bos === '{"s":{},"t":null}'));
    var sif = k(undefined, null, 1);
    o.push("epoch=" + (bir(b, sif) === bos && bir(sif, b) === bos && bir(k({ bas: "cap" }, DT1, 1), b) === J(x)));
    var bozukT = [null, 5, "x", DT1.slice(0, 19) + "Z", "2026-02-30T00:00:00.000Z", "2100-01-01T00:00:00.000Z", [DT1]].every(function (v) {
      return J(B.sanitize(k({ bas: "cap" }, v))) === bos && bir(k({ bas: "cap" }, v), a) === J(a);
    });
    var bozukS = [null, 5, "x", []].every(function (v) { return J(B.sanitize(k(v, DT2))) === bos; });
    var bozukE = [{ bas: "cat" }, { bas: "yok" }, { bas: ["cap"] }, { bas: "constructor" }, { yok: "cap" }, JSON.parse('{"__proto__":{"bas":"cap"}}')].every(function (v) {
      return J(B.sanitize(k(v, DT1))) === J(k({}, DT1));
    }) && ayni(B.sanitize(k({ bas: "cat", boyun: "scarf" }, DT1)).dolap.s, { boyun: "scarf" });
    o.push("bozuk=" + (bozukT && bozukS && bozukE));
    // Saati geri kalan cihaz: yeni tarih eskisinden 1 ms büyük
    var n = Date.parse(DT2);
    o.push("saat=" + (B.nextDolapT(DT1, n) === DT2 && B.nextDolapT(DT2, n - 1e9) === new Date(n + 1).toISOString() && B.nextDolapT(null, n) === DT2 &&
      B.nextDolapT(DT2, NaN) === new Date(n + 1).toISOString()));
    log("dolap birlestir: " + o.join(" "));
  }

  // Dolap seçimi gerçek api/kayit.js üzerinden. "Öteki cihaz" kodsuz sync isteğidir.
  // Uydurma ad, sunucunun önbellekteki öğrenci listesine (api/kayit.js `cache`) eklenir ve sonunda silinir.
  function dolapServerTest() {
    var B = Birlestir, K = Kiyafet, t = Game._test, srv = window.__srv, o = {}, p = Promise.resolve(), id = B.idFor(D1, 2), eskiSunucu = false;
    var sm = UI.showMap, harita = 0, dom, kaydirma;
    function then(fn) { p = p.then(fn); }
    function $(i) { return document.getElementById(i); }
    function call(body) {
      return new Promise(function (ok) {
        var res = { setHeader: function () { }, end: function (x) { ok({ status: res.statusCode, body: JSON.parse(x) }); } };
        srv.handler({ method: "POST", headers: { "x-real-ip": "k1" }, body: body }, res);
      });
    }
    function sunucuda() { return B.sanitize(JSON.parse(srv.redis(["HGET", "mk:kayit", id]) || "{}")); }
    // Öteki cihazda sonradan yapılan seçim
    function oteki(secim) {
      var d = sunucuda();
      d.dolap = { s: secim, t: B.nextDolapT(d.dolap.t, Date.now()) };
      return call({ op: "sync", id: id, data: d });
    }
    then(function () { return call({ op: "sync", id: "2-yok", data: {} }); }); // liste önbelleği dolsun
    then(function () {
      window.cache.ids[id] = true;
      srv.redis(["HDEL", "mk:cihaz-ad", SaveData.deviceId()]);
      Bulut._force(true);
      window.fetch = function (u, opt) {
        if (u !== "/api/kayit") return srv.fetch(u, opt);
        return call(JSON.parse(opt.body)).then(function (x) {
          if (eskiSunucu && x.body.data) delete x.body.data.dolap; // alanı tanımayan sunucu
          return { ok: x.status === 200, status: x.status, json: function () { return Promise.resolve(x.body); } };
        });
      };
      UI.showMap = function () { harita++; return sm.apply(UI, arguments); };
      dolapKayit(D1, 51);
      t.enterStudent(D1, 2);
      return wait(200);
    });
    // Bu cihazda tak, kapat: sunucuya gider; öteki cihazın sonraki seçimi haritada görünür
    then(function () { $("map-dolap").click(); esyaKart("cap").click(); esyaKart("cat").click(); $("dolap-back").click(); return wait(200); });
    then(function () { o.iki = ayni(sunucuda().dolap.s, { bas: "cap", hayvan: "cat" }); return oteki({ boyun: "scarf", hayvan: "dog" }); });
    then(function () { harita = 0; t.syncNow(); return wait(200); });
    then(function () {
      var s = { boyun: "scarf", hayvan: "dog" };
      o.iki = o.iki && ayni(SaveData.load().dolap.s, s) && ayni(sunucuda().dolap.s, s);
      o.haritada = Game.state === "map" && harita === 1 && ayni(K.secili(), s);
      // Eski istemci: alanı olmayan kayıt gönderir
      var d = SaveData.load(); delete d.dolap;
      return call({ op: "sync", id: id, data: d });
    });
    then(function (r) {
      var s = { boyun: "scarf", hayvan: "dog" };
      o.eskiIstemci = r.status === 200 && ayni(r.body.data.dolap.s, s) && ayni(sunucuda().dolap.s, s);
      eskiSunucu = true; harita = 0;
      t.syncNow(); return wait(200);
    });
    then(function () {
      var s = { boyun: "scarf", hayvan: "dog" };
      o.eskiSunucu = ayni(SaveData.load().dolap.s, s) && ayni(K.secili(), s) && harita === 0 && Bulut.pending().length === 0;
      eskiSunucu = false;
      // Bölüm sürerken gelen seçim: oyuncu değişmez, haritaya dönünce uygulanır
      Game.startLevel(0); step(2);
      return oteki({ bas: "crown", hayvan: "parrot" });
    });
    then(function () { t.syncNow(); return wait(200); });
    then(function () {
      var w = Game.run && Game.run.world, s = { boyun: "scarf", hayvan: "dog" };
      step(2);
      o.oyunda = Game.state === "playing" && giyili(w.player, s) && w.hayvan.tur === "dog" && ayni(K.secili(), s) && ayni(SaveData.load().dolap.s, { bas: "crown", hayvan: "parrot" });
      t.showMap();
      o.oyunda = o.oyunda && ayni(K.secili(), { bas: "crown", hayvan: "parrot" });
      Game.startLevel(0);
      o.oyunda = o.oyunda && giyili(Game.run.world.player, { bas: "crown" }) && Game.run.world.hayvan.tur === "parrot";
      t.showMap(); $("map-dolap").click();
      dom = esyaKart("cape"); $("dolap-liste").scrollTop = 40; kaydirma = $("dolap-liste").scrollTop;
      return oteki({ sirt: "cape" });
    });
    then(function () { harita = 0; t.syncNow(); return wait(200); });
    then(function () {
      o.dolapta = Game.state === "dolap" && harita === 0 && ayni(K.secili(), { sirt: "cape" }) && esyaKart("cape") === dom && dom.getAttribute("aria-pressed") === "true" &&
        document.querySelectorAll('#dolap-liste [aria-pressed="true"]').length === 1 && $("dolap-liste").scrollTop === kaydirma;
      $("dolap-back").click();
      return call({ op: "reset", id: id, pw: srv.password });
    });
    // Öğretmen sıfırladı: seçim cihazdan da silinir, eski kayıt geri getirmez
    then(function (r) { o.sifirla = r.status === 200 && ayni(K.secili(), { sirt: "cape" }); t.syncNow(); return wait(200); });
    then(function () {
      o.sifirla = o.sifirla && ayni(SaveData.load().dolap.s, {}) && ayni(K.secili(), {}) && SaveData.load().epoch > 0;
      return call({ op: "sync", id: id, data: { unlocked: 9, epoch: 0, dolap: { s: { bas: "cap" }, t: "2099-01-01T00:00:00.000Z" } } });
    });
    then(function (r) {
      o.sifirla = o.sifirla && ayni(r.body.data.dolap.s, {}) && r.body.data.dolap.t === null;
      t.logout();
      // Öğretmen: 14 eşya açık, seçim kendi kaydında kalır, bölüm sonunda "Yeni" yok
      SaveData.resetUser(B.OGRETMEN_NAME, 2);
      t.enterOgretmen(2);
      var say = $("map-dolap").querySelector(".dolap-say").textContent;
      $("map-dolap").click();
      var acik = K.KATALOG.length - document.querySelectorAll('#dolap-liste [aria-disabled="true"]').length;
      esyaKart("golden-cape").click(); esyaKart("parrot").click(); $("dolap-back").click();
      Game.startLevel(0);
      var w = Game.run.world, h = say === "14/14" && giyili(w.player, { sirt: "golden-cape" }) && w.hayvan.tur === "parrot";
      w.enemies = []; w.shots = []; t.winLevel();
      h = h && $("end-yeni").classList.contains("hidden");
      t.logout();
      h = h && ayni(K.secili(), {});
      t.enterOgretmen(2);
      h = h && ayni(K.secili(), { sirt: "golden-cape", hayvan: "parrot" });
      t.logout();
      o.hoca = acik + "/" + h;
      log("dolap sunucu: iki cihaz=" + o.iki + " eski istemci=" + o.eskiIstemci + " eski sunucu=" + o.eskiSunucu + " sifirla=" + o.sifirla +
        " haritada=" + o.haritada + " oyunda=" + o.oyunda + " dolapta=" + o.dolapta + " hoca=" + o.hoca);
    });
    function temizle() {
      UI.showMap = sm;
      if (window.cache) delete window.cache.ids[id];
      srv.redis(["HDEL", "mk:kayit", id]); srv.redis(["HDEL", "mk:cihaz", id]); srv.redis(["HDEL", "mk:cihaz-ad", SaveData.deviceId()]);
      Bulut._force(false);
      SaveData.removeUser(D1, 2); SaveData.removeUser(B.OGRETMEN_NAME, 2);
      UI.showScreen(null);
    }
    return p.then(temizle, function (e) { temizle(); throw e; });
  }

  // 2. sınıfın bütün bölümleri hayvan ve kıyafetle: çizerek, uçtan uca. Çizimi ya da güncellemesi hata veren hayvan kaldırılır (world.hayvan = null)
  function oynaHayvan() {
    var takim = [{ bas: "cap", boyun: "scarf", sirt: "cape" }, { bas: "crown", yuz: "glasses", ayak: "boots" }, { bas: "hat", sirt: "backpack" },
      { bas: "wizard-hat", sirt: "golden-cape", ayak: "boots" }];

    LEVELS.forEach(function (_, i) {
      var s = JSON.parse(JSON.stringify(takim[(i + Math.floor(i / 4)) % 4])); // 4 bölümde bir kayar: her hayvan her takımla
      s.hayvan = HAYVANLAR[i % 4];
      playLevel(i, s);
    });
    Kiyafet.sec({});
  }

  function finish() {
    log("konsol hatalari: " + errs.length + " " + errs.slice(0, 5).join(" || "));
    var pre = document.createElement("pre");
    pre.id = "SONUC";
    pre.textContent = out.join("\n");
    document.body.appendChild(pre);
  }

  // 3. sınıf: kendi içeriği, 17 bölümü, girişi, kaydı ve sunucu kodu; 2. sınıfa dokunmaz
  function ucuncuSinifTests() {
    var $ = function (id) { return document.getElementById(id); }, B = Birlestir, o = [];
    Grades.set(3);
    contentTests("3.sinif ");
    LEVELS.forEach(function (_, i) { playLevel(i, null, "3.sinif "); });
    Grades.set(2);
    var d3 = Grades.get(3);
    o.push("veri=" + d3.grade + "/" + d3.label + "/" + d3.themes.length + "/" + d3.levels.length + "/" + d3.levels[0].themeId + " ayri bolum=" + (d3.levels[0] !== Grades.get(2).levels[0]) +
      " ikinci=" + Grades.get(2).levels[0].themeId + " liste=" + Grades.list.join());
    $("menu-student3").click();
    o.push("giris=" + UI.currentScreen + "/" + $("student-title").textContent + "/" + !$("student-note").classList.contains("hidden"));
    // Liste dolu: listede olmayan ad girmez. Uydurma adlar 2. sınıfınkilerle aynıdır: kayıtları ayrı kalmalı
    $("student-name").value = "deneme üç";
    $("student-form").dispatchEvent(new Event("submit", { cancelable: true }));
    o.push("listedisi=" + UI.currentScreen + "/" + !$("student-error").classList.contains("hidden"));
    var G3 = window.__srv.gercek3 || {}, ad = STUDENTS_3[0], k2 = "minikKasifler.v1.sinif2.ogrenci." + ad, once2 = localStorage.getItem(k2);
    o.push("liste=" + G3.sayi + "/" + G3.tekrar + "/" + G3.bicim + "/" + G3.tursuz + "/" + G3.fazla + "/" + G3.canavar + "/" + (STUDENTS_3.length === G3.sayi && /^ÖĞRENCİ /.test(ad)));
    $("student-name").value = ad.toLocaleLowerCase("tr-TR");
    $("student-form").dispatchEvent(new Event("submit", { cancelable: true }));
    var gir = function () {
      o.push("harita=" + UI.currentScreen + " sinif=" + Grades.current + " tema=" + LEVELS[0].themeId + " kart=" + document.querySelectorAll("#map-grid .level-card").length +
        " ad=" + (SaveData.getUser() === ad) + " anahtar=" + (localStorage.getItem("minikKasifler.v1.sinif3.ogrenci." + ad) !== null) + "/" + (localStorage.getItem(k2) === once2) +
        " kod=" + B.idFor(ad, 3).slice(0, 2) + "/" + B.idFor(ad, 2).slice(0, 2) + " hoca kodu=" + (B.idFor(B.OGRETMEN_NAME, 3) === B.idFor(B.OGRETMEN_NAME, 2)) +
        " okul=" + (window.Entities && Entities.schoolName ? Entities.schoolName() : "-") +
        " hoca=" + Entities.hocaAdi() + "/" + B.hocaAdi(2));
      $("map-back").click();
      o.push("cikis=" + UI.currentScreen + " sinif=" + Grades.current + " tema=" + LEVELS[0].themeId);
      SaveData.removeUser(ad, 3);
      log("3. sinif: " + o.join(" "));
    };
    // Zamanlayıcı yok (--dump-dom bekleyen zamanlayıcıyı beklemez): sahte sunucu sözlerle çalışır, birkaç tur beklemek yeter
    var p = Promise.resolve();
    for (var k = 0; k < 30; k++) p = p.then(function () {});
    return p.then(gir);
  }

  window.addEventListener("load", function () {
    var mode = location.hash.slice(1) || "test";
    if (mode === "test") {
      // Tarayıcı profili koşular arasında kalır: önceki koşuların günlük süresi 1,5 saati doldurmasın
      Object.keys(localStorage).forEach(function (k) { if (k.indexOf("minikKasifler") === 0) localStorage.removeItem(k); });
      SaveData.setUser(null);
      // Telaffuz zorlanmaz: CONFIG.SPEECH_STAGE'in kendisi sınanır
      try { staticTests(); contentTests(); brickTests(); touchTests(); bubbleSpeedTests(); featureTests(); vineTests(); lockedTest(); LEVELS.forEach(function (_, i) { playLevel(i); }); oynaHayvan(); gradeTests(); screenTests(); newsTests(); teacherTests(); fireTests(); difficultyTests(); hardLevelTests(); livesTests(); respawnTests(); reviewTests(); checkpointTests(); kapiTests(); streakTests(); efektTests(); animTests(); kiyafetTests(); hayvanTests(); levelEndFxTests(); harfSigarTest(); harfYeriTest(); konusmaYokTest(); soruTurleriTests(); }
      catch (e) { log("ISTISNA " + e.stack); }
      readTests().then(cloudTests).then(deviceTests).then(hocaTests).then(dolapServerTest).then(fightTests).then(sokakTests).then(dolapTests).then(devamTests).then(ucuncuSinifTests).then(finish, function (e) { log("ISTISNA bulut " + e.stack); finish(); });
      return;
    }
    // ekran görüntüleri: shot-<bölüm>-<sahne>
    var noAnim = document.createElement("style"); // animasyon yarıda çekilmesin
    noAnim.textContent = "*{animation:none !important}";
    document.head.appendChild(noAnim);
    // Bölüm numarası haritadaki sıradır (3 = Z1). Sonda -dik: dik telefon gibi (döndürülmüş) çiz; -s3: 3. sınıf
    var m = mode.split("-"), idx = +m[1] - 1, sc = m[2];
    if (m.indexOf("dik") > 2) Ekran.force(true);
    if (m.indexOf("s3") > 2) Grades.set(3); // sonda -s3: 3. sınıfın bölümü (Tuba Hoca, 3. sınıf kelimeleri)
    if (sc === "login") { UI.showLogin("student", { grade: 2, label: "2. Sınıf", count: STUDENTS_2.length }); window.__r(Engine.ctx); return; }
    if (sc === "map") { UI.showMap({ unlocked: 6, stars: { 1: 3, 2: 2 } }, "DENEME", Grades.get().label, "", { devam: { 13: "2. aşama", 5: "Okul" } }); window.__r(Engine.ctx); return; }
    if (sc === "devam") { UI.showDevam({ ad: LEVELS[idx].name, dan: "2. aşamadan", yanlis: 2, color: THEMES[0].color }); window.__r(Engine.ctx); return; }
    if (sc === "devambitti") { UI.showGameOver({ reason: "lives", color: THEMES[0].color, devam: "2. aşamadan" }); window.__r(Engine.ctx); return; }
    if (sc === "report") {
      UI.showReport([2].map(function (g) {
        return { grade: g, label: Grades.get(g).label, levels: Grades.get(g).levels, rows: Array.apply(null, Array(m.indexOf("cok") > 0 ? 24 : 1)).map(function (_, n) { return { name: "ÖĞRENCİ " + (n ? n + 1 : "BİR"), listed: true,
          data: { unlocked: 3, stars: { 1: 3, 2: 1 }, best: { 1: 900 }, plays: 4, wins: 2, mistakes: 3, falls: { 1: 2, 2: 1 },
          canavar: { 1: 3, 2: 2 }, sokak: { k: 4, y: 2 },
          yanlis: { school: { n: 3, k: 1, lv: 1, t: "2026-12-01T10:00:00.000Z" }, week: { n: 1, k: 0, lv: 2, t: "2026-12-01T10:00:00.000Z" } } } }; }) };
      }));

      if (idx) document.querySelector("#screen-report table").parentNode.scrollLeft = 760;
      if (m.indexOf("cok") > 0 && idx === 2) document.querySelector("#screen-report table").parentNode.scrollTop = 400; // 3: aşağı kaydırılmış
      window.__r(Engine.ctx);
      return;
    }
    if (sc === "harfuzun") { // Harfleri Topla: 6 harfli kelime, son harfe kadar toplanmış (en uzun kutu ve balon dizisi)
      Game.startLevel(idx); var hu = Game.run, tm = hu.theme;
      var uz = tm.words.filter(function (x) { return /^[a-z]{3,6}$/.test(x.en); }).sort(function (a, b) { return b.en.length + b.tr.length - a.en.length - a.tr.length; })[0];
      hu.theme = { id: tm.id, words: [uz], tips: tm.tips };
      hu.world.enemies = []; hu.world.shots = []; hu.world.player.x = hu.level.regions[2].start * T; // kapıdan girer gibi
      Game._test.setupPhase(2); hu.theme = tm;
      Game._test.handleBubble(Game._test.dogruBalon());
      var hx = hu.assign.map(function (a) { return a.bubble; }).sort(function (a, b) { return a.cx - b.cx; });
      hu.world.player.x = (hx[0].cx + hx[hx.length - 1].cx) / 2; hu.world.player.y = groundUnder(hu.world, hx[0]) - hu.world.player.h; hu.world.player.name = "";
      hu.world.snapCamera(); step(40); hu.noticeTimer = hu.hintTimer = 0; step(1);
      window.__r(Engine.ctx); return;
    }
    if (sc === "bosluk" || sc === "uzunkelime") { // bosluk: 2. aşama, en uzun cümle; uzunkelime: temanın en uzun kelimeleri balonlarda (-tr: Türkçeleri)
      Game.startLevel(idx); var bo = Game.run, bw = bo.world, sc2 = sc === "bosluk";
      bw.enemies = []; bw.shots = []; bw.player.name = "";
      if (sc2) {
        Game._test.setupPhase(1);
        var enU = SENTENCES[bo.theme.id].fill.slice().sort(function (a, b) { return b.s.length + b.tr.length - a.s.length - a.tr.length; })[0];
        bo.fillQs[0] = { s: enU.s, a: enU.a, tr: enU.tr, word: bo.theme.words.filter(function (x) { return x.en === enU.a; })[0] };
      } else {
        var tr = m[3] === "tr", al = tr ? "tr" : "en", uzl = bo.theme.words.slice().sort(function (a, b) { return b[al].length - a[al].length; });
        bo.assign.slice().sort(function (a, b) { return a.bubble.cx - b.bubble.cx; }).forEach(function (a, k) { a.word = uzl[k]; a.bubble.setText(uzl[k][al], uzl[k]); });
        bo.dir = tr ? "en2tr" : "tr2en"; bo.targets[0] = uzl[0];
      }
      var ilkB = bo.assign.map(function (a) { return a.bubble; }).sort(function (a, b) { return a.cx - b.cx; })[sc2 ? 0 : 1];
      bw.player.x = ilkB.cx - 60; bw.player.y = groundUnder(bw, ilkB) - bw.player.h; bw.snapCamera(); step(40);
      bo.noticeTimer = bo.hintTimer = 0; step(1); window.__r(Engine.ctx); return;
    }
    if (sc === "resim" || sc === "dinle" || sc === "harf") { // soru türleri
      if (sc === "dinle") fakeSpeech(true); // başsız tarayıcıda ses olmayabilir
      var dene = 0, ry;
      do {
        Game.startLevel(idx); ry = Game.run; ry.world.enemies = []; ry.world.shots = [];
        if (sc === "harf") Game._test.setupPhase(2);
      } while (sc !== "harf" && ry.dir !== sc && dene++ < 300);
      if (Game.state === "news") Game.closeNews();
      var hb = Game._test.dogruBalon(), hg = groundUnder(ry.world, hb);
      if (sc === "harf") { Game._test.handleBubble(hb); hb = Game._test.dogruBalon(); hg = groundUnder(ry.world, hb); }
      ry.world.player.x = hb.cx - 60; ry.world.player.y = hg - ry.world.player.h; ry.world.player.name = "";
      ry.noticeTimer = 0; ry.world.snapCamera(); step(40); ry.noticeTimer = 0; step(1);
      window.__r(Engine.ctx);
      return;
    }
    if (sc === "menu") { step(2); window.__r(Engine.ctx); return; }
    if (sc === "settings") { UI.showSettings({}); window.__r(Engine.ctx); return; }
    // Dolabım: dolap (23 yıldız, giyili), dolapson (51 yıldız, listenin sonu). Kayıt görüntüden sonra silinir.
    if (sc === "dolap" || sc === "dolapson") {
      var kAd = "Deneme", sonda = sc === "dolapson";
      dolapKayit(kAd, sonda ? 51 : 23, sonda ? { bas: "wizard-hat", yuz: "glasses", boyun: "scarf", sirt: "golden-cape", ayak: "boots", hayvan: "parrot" }
        : { bas: "crown", yuz: "glasses", boyun: "scarf", sirt: "backpack", hayvan: "cat" });
      Game._test.enterStudent(kAd, 2); Game._test.openDolap();
      step(30);
      if (sonda) { // pencere ölçüsü çekimden önce değişebilir: liste yeniden sona alınır
        var dl = document.getElementById("dolap-liste"), son = function () { dl.scrollTop = dl.scrollHeight; };
        son(); Ekran.onChange(son); requestAnimationFrame(son);
      }
      window.__r(Engine.ctx);
      SaveData.removeUser(kAd, 2);
      return;
    }
    // Kelime Canavarı: fightmap (haritadaki buton), fightsel (seviye seçimi; shot-N: ilk N-1 seviye geçilmiş), fight (N. seviyede dövüş anı). Ad etiketi "OYUNCU" yapılır.
    if (sc === "fightmap" || sc === "fightsel" || sc === "fight" || sc === "fightintro" || sc === "fightuyari") {
      Grades.set(2);
      document.getElementById("menu-student2").click();
      document.getElementById("student-name").value = STUDENTS_2[0];
      document.getElementById("student-form").dispatchEvent(new Event("submit", { cancelable: true }));
      document.getElementById("map-user").textContent = "· 👤 OYUNCU (2. Sınıf)";
      if (sc === "fightsel") for (var sg = 1; sg < idx + 1; sg++) SaveData.setFight(sg, 1 + sg % 3);
      if (sc !== "fightmap") Game._test.openFightSelect();
      if (sc === "fightintro") {
        for (var si = 1; si <= idx; si++) SaveData.setFight(si, 3);
        Game._test.startFight(idx, true);
        Fight.state.name = "OYUNCU";
      }
      if (sc === "fight" || sc === "fightuyari") {
        for (var sv = 1; sv <= idx; sv++) SaveData.setFight(sv, 3);
        Game._test.startFight(Math.max(0, idx));
        var F = Fight.state;
        F.name = "OYUNCU";
        step(200);
        Fight._calm();
        F.p.x = 380; F.p.y = Fight.GROUND - 60; F.p.vy = -100; F.p.onGround = false; F.p.punchT = 0.1; F.p.face = 1; F.p.invuln = 0;
        var c = F.sentences[0];
        F.learned = [c]; F.m.hp = Fight.MONSTER_HP * (1 - 1 / F.goal); F.built = 1;
        var kz = "wkmuyfb".split("").filter(function (x) { return c.tokens.indexOf(x) < 0; });
        F.shots = [{ text: kz[0], x: 560, y: Fight.GROUND - 40, vx: 0, vy: 0, g: 0, w: 66, h: 36, kind: "low", spin: 0 },
                   { text: kz[1], x: 500, y: Fight.GROUND - 190, vx: 0, vy: 0, g: 0, w: 66, h: 36, kind: "arc", spin: 0.6 },
                   { text: c.tokens[c.tokens.length - 1], token: c.tokens[c.tokens.length - 1], good: true, x: 270, y: Fight.GROUND - 130, vx: 0, vy: 0, g: 0, w: 66, h: 36, kind: "arc", spin: 0.4 }];
        F.drops = [{ token: c.tokens[1], x: 200, y: Fight.GROUND - 20, w: 66, h: 40, life: 9, gone: false }];
        if (sc === "fightuyari") { F.early = 1; F.warnT = 3; }
      }
      window.__r(Engine.ctx);
      return;
    }
    // Sokak Kahramanı: sokakintro, sokak (N. tur), sokakyanlis, sokakpark (park turu N), sokakmarket, sokakbaslik (N. kısım başı),
    // sokakpatron (N: 1 söyler, 2 dalga, 3 gölge, 4 nota, 5 yorgun, 6 vuruldu)
    if (/^sokak/.test(sc)) {
      Game._test.enterStudent('Deneme', 2);
      Kiyafet.sec({ bas: 'cap', boyun: 'scarf' });
      Game._test.startSokak(sc === 'sokakintro');
      var Sk = Sokak.state;
      Sokak._calm();
      function kisimaGit(k) { Sokak.start({ lives: 15, name: 'Deneme', kisim: k, para: 24 }); Sk = Sokak.state; Sokak._calm(); window.Input.right = true; step(70); window.Input.right = false; Sk.baslikT = 0; }
      if (sc === 'sokakbaslik') { Sk.tur = [5, 6, 11, 12][idx]; Sk.p.x = Sk.kisimlar[idx].bas - 20; Sk.cam = Sk.p.x - 360; if (!idx) { Sk.tur = 0; Sk.p.x = 120; Sk.cam = 0; } window.Input.right = true; step(8); window.Input.right = false; }
      else if (sc === 'sokakmarket') {
        kisimaGit(2); step(60);
        var yn = Sk.raf.filter(function (q) { return Sk.turlar[11].istek.indexOf(q.y) < 0; })[0];
        Sk.p.x = yn.x; Sk.p.face = 1; step(40);
        if (idx) { window.Input.punchPressed = true; step(3); }
      } else if (sc === 'sokakpatron') {
        kisimaGit(3); step(170);
        var Pb = Sk.boss; Pb.fiil = ['jump', 'jump', 'fly', 'sing', 'jump', 'sing'][idx]; Pb.soz = (idx === 4 ? "I can't " : 'I can ') + Pb.fiil + '!';
        Pb.durum = ['soyle', 'dinlen', 'hamle', 'hamle', 'yorgun', 'hamle'][idx]; Pb.dT = 3; Pb.x = Sk.turlar[12].x + 660; Pb.asama = 0; Sk.p.x = Sk.turlar[12].x + 300;
        if (idx === 1) Sk.dalga.push({ x: Pb.x - 180, v: -400 }, { x: Pb.x + 100, v: 400 });
        if (idx === 2) { Pb.asama = 1; Pb.y = -80; Pb.x = Sk.p.x + 60; }
        if (idx === 3 || idx === 5) { Pb.asama = 3; [0, 150].forEach(function (q) { Sk.nota.push({ x: Pb.x - 110 - q, y: Sokak.GROUND - 134, v: -340 }); }); }
        if (idx === 4) { Sk.p.x = Pb.x - 110; Pb.hp = 5; window.Input.punchPressed = true; }
        if (idx === 5) { Sk.ipucu = ['I can sing! = Şarkı söyleyebilirim!', 'Notalar yukarıdan geçer: zıplama!']; Sk.ipucuT = 3; }
        step(1);
      } else if (sc === 'sokakpark') {
        kisimaGit(1); Sk.tur = 6 + Math.min(4, idx); Sk.cam = Sk.turlar[Sk.tur].x; Sk.p.x = Sk.cam + 190; Sk.enemies = []; Sk.asama = 'yol'; step(170);
        var yk = Sk.enemies.filter(function (e) { return !e.hedef; })[0]; yk.laf = Sokak._cevap(yk, Sk.turlar[Sk.tur]); yk.lafT = 2;
      } else if (sc === 'sokakhareket') { // N 1-8: yumruk1, yumruk3, tekme1, tekme2, tekme3, uçan tekme, havada yumruk, havada tekme; 9: yere düştü; 10: rakip havada / yenildi
        Sk.tur = 2; Sk.cam = Sk.turlar[2].x; Sk.p.x = Sk.cam + 190; step(170);
        var hh = Sk.enemies.filter(function (e) { return e.hedef; })[0], ob = Sk.enemies.filter(function (e) { return !e.hedef; });
        var Mv = [['yumruk', 0], ['yumruk', 2], ['tekme', 0], ['tekme', 1], ['tekme', 2], ['tekme', 0, 'kos'], ['yumruk', 0, 'hava'], ['tekme', 0, 'hava']][idx];
        if (Mv) {
          Sk.p.x = hh.x - (Mv[2] === 'kos' ? 150 : 70); Sk.p.face = 1; Sk.combo = Mv[1] - 1; Sk.comboTus = Mv[1] ? Mv[0] : null; Sk.comboT = Mv[1] ? 0.5 : 0;
          if (Mv[2] === 'hava') { Sk.p.y = Sokak.GROUND - 70; Sk.p.vy = -200; Sk.p.onGround = false; }
          if (Mv[2] === 'kos') { window.Input.right = true; step(2); }
          window.Input[Mv[0] === 'tekme' ? 'kickPressed' : 'punchPressed'] = true; step(1);
          for (var g9 = 0; g9 < 40 && !Sk.p.hitDone; g9++) step(1);
          step(Mv[0] === 'tekme' ? 3 : 2); window.Input.right = false;
        } else if (idx === 8) {
          var at = ob[0]; at.x = Sk.p.x + 56; at.face = -1; at.durum = 'uyar'; at.dT = 0.01; step(1);
          at.seri = ['tekme1']; at.sira = 0; at.hamleAd = 'tekme1'; at.hamleT = 0;
          for (g9 = 0; g9 < 60 && !(Sk.p.yerdeT > 0); g9++) step(1);
          step(14); ob[1].durum = 'yaklas'; ob[1].taraf = -1; ob[1].dT = 2;
        } else {
          Sk.p.x = hh.x - 70; Sk.p.face = 1; Sk.combo = 1; Sk.comboTus = 'yumruk'; Sk.comboT = 0.5;
          window.Input.punchPressed = true; step(1); for (g9 = 0; g9 < 40 && !Sk.p.hitDone; g9++) step(1); step(12);
          ob[0].hp = 1; ob[0].durum = 'dus'; ob[0].dT = 0.6; ob[0].vy = -300; ob[0].y = Sokak.GROUND - 110; ob[0].itme = 300; ob[0].don2 = -2.2; ob[0].x = hh.x + 160;
        }
      } else if (sc !== 'sokakintro') {
        Sk.tur = Math.max(0, Math.min(5, idx)); Sk.cam = Sk.turlar[Sk.tur].x; Sk.p.x = Sk.cam + 190;
        step(170);
        var kt = Sk.enemies.filter(function (e) { return !e.hedef; })[0], he = Sk.enemies.filter(function (e) { return e.hedef; })[0];
        Sk.p.x = he.x - 62; Sk.p.face = 1; window.Input.punchPressed = true; step(2);
        kt.durum = 'uyar'; kt.dT = 1;
        if (sc === 'sokakyanlis') { Sk.hata = 1; Sk.warnT = 3; Sk.trGoster = true; kt.laf = "No! I've got " + Sokak._adi(kt, Sk.turlar[Sk.tur].renkli) + '!'; kt.lafT = 2; }
      }
      window.__r(Engine.ctx);
      return;
    }
    // Kıyafetli ve evcil hayvanlı sahneler: seçim bölümden önce yapılır
    if (sc === "hayvan" || /^yardim/.test(sc)) Kiyafet.sec({ bas: "cap", boyun: "scarf", sirt: "cape", ayak: "boots", hayvan: HAYVANLAR[sc === "yardim" ? 1 : sc === "yardimuzak" ? 3 : sc === "yardimharf" ? 2 : 0] });
    if (sc === "levelendyeni") { dolapKayit("Deneme", 4); Game._test.enterStudent("Deneme", 2); idx = idxId(3); } // 4 -> 7 yıldız: cat açılır
    Game.startLevel(idx);
    var run = Game.run, w = run.world, p = w.player;
    if (sc === "news") { UI.showNews({ items: YENILIKLER.slice(0, 4).map(function (n) { return n.metin; }), color: run.color }); window.__r(Engine.ctx); return; }
    if (sc === "ground") step(5);
    if (sc === "pause") { step(5); Game.pause(); }
    if (sc === "feedback") { // öneri sekmesi (ad etiketi yok)
      UI.showFeedback({ color: run.color });
      document.getElementById("feedback-text").value = "Müzik daha hızlı olsun. Daha çok bölüm olsun!";
      document.getElementById("feedback-text").dispatchEvent(new Event("input"));
      window.__r(Engine.ctx); return;
    }
    if (sc === "teacher" || sc === "card") {
      var tt = w.teachers[0];
      w.enemies = []; w.shots = []; window.__keepCard = true;
      p.x = sc === "card" ? tt.x + 6 : tt.x - 110; p.y = tt.baseY + (sc === "card" ? 0 : 2 * T) - p.h; p.avatar = Entities.makeAvatar("Deneme", "kiz");
      w.snapCamera(); step(60);
    }
    if (sc === "bonus") {
      var mb = run.bonus[0].bubbles[1];
      w.enemies = []; w.shots = []; p.x = mb.cx - 12; p.y = (Math.floor(mb.cy / T) + 4) * T - p.h; w.snapCamera(); step(40);
    }
    if (sc === "burger" || sc === "big") {
      for (var by = 0; by < w.rows; by++) for (var bx = 0; bx < w.cols; bx++) if (w.tiles[by][bx] === "M") { p.x = bx * T + 6; p.y = (by + 4) * T - p.h; }
      w.enemies = []; w.shots = []; w.snapCamera(); step(10);
      if (sc === "big") { I.jump = true; I.jumpPressed = true; step(30); I.reset(); step(50); }
    }
    if (sc === "flagjump") {
      w.enemies = []; w.shots = []; run.allFound = true; w.flag.open = true;
      p.x = w.flag.x - 92; p.y = w.flag.baseY - p.h; p.vx = 220; p.onGround = true; w.snapCamera();
      for (var fq = 0; fq < 120 && !w.entering; fq++) { I.right = true; I.jump = true; I.jumpPressed = fq === 0; step(1); }
      step(12);
    }
    if (sc === "vineleft") {
      w.enemies = []; w.shots = []; w.vine.state = "arrived"; p.x = 2 * T; p.y = run.level.map.length && 9 * T - p.h; w.snapCamera(); step(60);
    }
    if (sc === "vinebrick" || sc === "vinegrow" || sc === "vineclimb" || sc === "vinetop") {
      var vn = w.vine; w.enemies = []; w.shots = [];
      p.avatar = Entities.makeAvatar("Deneme", "kiz");
      p.x = vn.x - p.w / 2; p.y = vn.spec.step * T - p.h; w.snapCamera(); step(10);
      if (sc !== "vinebrick") { I.jump = true; I.jumpPressed = true; step(20); I.reset(); step(sc === "vinegrow" ? 22 : 100); }
      if (sc === "vineclimb" || sc === "vinetop") { I.jump = true; step(sc === "vineclimb" ? 130 : 400); I.reset(); step(200); }
    }
    if (sc === "avatars") {
      w.enemies = []; w.shots = []; w.bubbles = [];
      step(2);
      w.drawPlayer = function (ctx) {
        ["kiz", "erkek", ""].forEach(function (g, gi) {
          for (var k = 0; k < 8; k++) {
            var pl = new Entities.Player(120 + k * 100, w.pixelHeight - 420 + gi * 120);
            pl.anim = 1; pl.onGround = true; pl.avatar = Entities.makeAvatar("Deneme" + k * 7, g);
            ctx.save(); ctx.translate(pl.x, pl.y); ctx.scale(1.6, 1.6); ctx.translate(-pl.x, -pl.y); pl.draw(ctx); ctx.restore();
          }
        });
      };
    }
    // checkpoint: 1. aşamanın kontrol noktası; checkpoint2: geçilmiş (açık) hâli
    if (sc === "checkpoint" || sc === "checkpoint2") {
      var ck = w.checkpoints[0];
      w.enemies = []; w.shots = [];
      p.x = ck.x + (sc === "checkpoint" ? -T * 4 : T * 3); p.y = ck.footY - p.h; p.facing = 1; w.snapCamera(); step(60);
    }
    if (sc === "sky" || sc === "tower" || sc === "brick") {
      var best = null;
      for (var r = 0; r < w.rows; r++) for (var c = 0; c < w.cols; c++) {
        if (sc === "sky" && !best && w.tiles[r][c] === "-" && r < 12 && c > 12) best = [c + 1, r];
        if (sc === "tower" && w.tiles[r][c] === "-" && r > 18) best = [c, 25];
        if (sc === "brick" && !best && w.tiles[r][c] === "=" && r > 18) best = [c + 1, 25];
      }
      p.x = best[0] * T; p.y = best[1] * T - p.h; w.enemies = []; w.shots = []; w.snapCamera(); step(20);
      if (sc === "brick") { I.jump = true; I.jumpPressed = true; step(16); }
    }
    // Efektler: senlik (4. art arda doğrudan ~0,1 sn sonra), levelend (2. sınıfta kutlamalı), dans (okul kapısında dansın ortası)
    if (sc === "senlik") {
      w.enemies = []; w.shots = []; step(3);
      for (var sh = 0; sh < 4; sh++) {
        var sa = efBalon(run, true), sg = sa && groundUnder(w, sa.bubble);
        if (!sa) break;
        if (sg != null) { p.x = sa.bubble.cx - p.w / 2 - 60; p.y = sg - p.h; p.vx = p.vy = 0; w.snapCamera(); }
        efDokun(run, sa, false);
      }
      step(6);
    }
    if (sc === "levelend" || sc === "levelendyeni") {
      w.enemies = []; w.shots = [];
      run.learned = run.targets.slice();
      Game._test.winLevel(); step(50);
      // Kutlamasız yolda yıldızlar starIn ile görünür (temel opacity 0); animasyonlar kapalı olduğundan son hâli elle verilir
      var endSt = document.createElement("style");
      endSt.textContent = "#screen-levelend:not(.fx) .end-stars .star{opacity:1;transform:none}";
      document.head.appendChild(endSt);
      if (sc === "levelendyeni") SaveData.removeUser("Deneme", 2);
    }
    if (sc === "dans") {
      w.enemies = []; w.shots = [];
      p.x = w.flag.x - T * 5; p.y = w.flag.baseY - p.h; p.facing = 1; w.snapCamera();
      run.allFound = true; w.flag.open = true;
      step(60);
      for (var dq = 0; dq < 600 && !(w.entering && (w.entering.phase === "dance" ? w.entering.t >= 0.35 : w.entering.k > 0.35)); dq++) { I.right = !w.entering; step(1); }
    }
    // Kıyafet ve hayvan ızgaraları: HUD'suz düz zemin, ekran koordinatı (960x540). Ad: "Deneme"
    function dugmesiz() { ["touch-controls", "btn-pause"].forEach(function (id) { document.getElementById(id).style.display = "none"; }); }
    function izgara(ciz) {
      dugmesiz();
      w.enemies = []; w.shots = []; w.bubbles = []; step(2); UI.showHUD(false);
      w.drawPlayer = function (ctx) {
        ctx.save(); ctx.translate(Math.round(w.camera.x), Math.round(w.camera.y));
        ctx.fillStyle = "#CFEAF7"; ctx.fillRect(0, 0, 960, 540);
        ctx.font = "12px 'Segoe UI', Arial, sans-serif"; ctx.textAlign = "center";
        ciz(ctx); ctx.restore();
      };
    }
    function yazi(ctx, t, x, y) { ctx.fillStyle = "#1B1B24"; ctx.fillText(t, x, y); }
    // (x, y): ayak ortası, z: büyütme; e: Player alanları
    function figurKoy(ctx, x, y, z, avatar, secim, e) {
      var pl = new Entities.Player(0, 0);
      pl.onGround = true; pl.anim = 1; pl.avatar = avatar;
      Object.keys(e || {}).forEach(function (k) { pl[k] = e[k]; });
      pl.x = -pl.w / 2; pl.y = -pl.h;
      Kiyafet.giydir(pl, secim);
      ctx.save(); ctx.translate(x, y); ctx.scale(z, z); pl.draw(ctx); ctx.restore();
    }
    var KIZ = Entities.makeAvatar("Deneme", "kiz"), OGLAN = Entities.makeAvatar("Deneme3", "erkek");
    var DANS = { pose: { blink: false, wave: 0, waveT: 0, dance: 1, danceT: 0.3 } }, EL = { pose: { blink: false, wave: 1, waveT: 0.4, dance: 0, danceT: 0 } };
    var TAKIMLAR = [{ bas: "cap", boyun: "scarf", sirt: "backpack", ayak: "boots" }, { bas: "hat", yuz: "glasses", ayak: "boots" },
      { bas: "crown", sirt: "cape" }, { bas: "wizard-hat", yuz: "glasses", boyun: "scarf", sirt: "golden-cape", ayak: "boots" }, { boyun: "scarf", sirt: "cape", yuz: "glasses" }];
    if (sc === "kiyafet" || sc === "kiyafetkus") { // eşya (sütun) x duruş (satır)
      var satirlar = [["dur", {}], ["koş", { vx: 220, anim: 0.14 }], ["zıpla", { onGround: false, vy: -400 }], ["düş", { onGround: false, vy: 600, vx: -150, facing: -1 }], ["el salla", EL]];
      izgara(function (ctx) {
        PARCALAR.forEach(function (id, k) {
          satirlar.forEach(function (s, j) { figurKoy(ctx, 100 + k * 90, 102 + j * 103, 1.3, sc === "kiyafet" ? (j % 2 ? OGLAN : KIZ) : null, secimOf(id), s[1]); });
          yazi(ctx, Kiyafet.bul(id).tr, 100 + k * 90, 534);
        });
        satirlar.forEach(function (s, j) { yazi(ctx, s[0], 26, 70 + j * 102); });
      });
    }
    if (sc === "kiyafetbuyuk") { // yakından: üst sıra insan, alt sıra kuş; her takım ad etiketiyle
      izgara(function (ctx) {
        TAKIMLAR.forEach(function (t, k) {
          figurKoy(ctx, 110 + k * 185, 262, 2.3, k % 2 ? OGLAN : KIZ, t, { name: "Deneme", vx: k === 2 ? 220 : 0 });
          figurKoy(ctx, 110 + k * 185, 510, 2.5, null, t, { name: "Deneme", vx: k === 2 ? 220 : 0 });
        });
      });
    }
    if (sc === "kiyafettirman") { // arkadan görünüş; son sütun hepsi birden; alt sıra kuş
      izgara(function (ctx) {
        PARCALAR.map(secimOf).concat([TAKIMLAR[0], TAKIMLAR[3]]).forEach(function (t, k) {
          var x = 90 + (k % 6) * 155, y = 130 + Math.floor(k / 6) * 130;
          figurKoy(ctx, x, y, 1.6, k % 2 ? OGLAN : KIZ, t, { climbing: true, climbT: k * 0.13, onGround: false });
        });
        TAKIMLAR.forEach(function (t, k) { figurKoy(ctx, 110 + k * 185, 480, 1.9, null, t, { climbing: true, climbT: k * 0.13, onGround: false }); });
      });
    }
    if (sc === "kiyafetdans") { // üstte eşyalar, altta takımlar dans ederken
      izgara(function (ctx) {
        PARCALAR.forEach(function (id, k) { figurKoy(ctx, 60 + k * 93, 140, 1.5, k % 2 ? OGLAN : KIZ, secimOf(id), DANS); });
        TAKIMLAR.forEach(function (t, k) {
          figurKoy(ctx, 110 + k * 185, 330, 1.9, k % 2 ? OGLAN : KIZ, t, DANS);
          figurKoy(ctx, 110 + k * 185, 500, 1.9, null, t, DANS);
        });
      });
    }
    if (sc === "hayvanlar") { // tür (satır) x duruş (sütun)
      izgara(function (ctx) {
        ["dur", "kos", "zipla", "tirman", "sevin", "uzul", "goster"].forEach(function (z, k) {
          HAYVANLAR.forEach(function (t, j) {
            ctx.save(); ctx.translate(90 + k * 130, 115 + j * 128); ctx.scale(2.3, 2.3);
            Hayvan._figur(ctx, t, { poz: z, pozT: 0.25, t: 0.35, yol: 20, vy: z === "zipla" ? -200 : 0, yon: 1 });
            ctx.restore();
          });
          yazi(ctx, z, 90 + k * 130, 532);
        });
      });
    }
    // Oyun içi: hayvan (koşup durmuş), yardim (balon ekranda), yardimuzak (balon ekran dışında), yardimharf (Harfleri Topla)
    if (sc === "hayvan" || /^yardim/.test(sc)) {
      w.enemies = []; w.shots = []; p.avatar = KIZ; p.name = "Deneme";
      if (sc === "hayvan") { dugmesiz(); step(5); I.right = true; step(45); I.reset(); step(40); }
      else {
        var hz;
        if (sc === "yardimharf") { Game._test.setupPhase(2); hz = efBalon(run, true).bubble; }
        else {
          var ua = run.assign.slice().sort(function (a, b) { return a.bubble.cx - b.bubble.cx; });
          ua = sc === "yardim" ? ua[1] : ua[ua.length - 1];
          run.targets[run.qIndex] = ua.word; hz = ua.bubble;
        }
        var alt = sc === "yardimuzak" ? run.assign.slice().sort(function (a, b) { return a.bubble.cx - b.bubble.cx; })[0].bubble : hz;
        p.x = alt.cx - p.w / 2 - 90; p.y = groundUnder(w, alt) - p.h; p.vx = p.vy = 0; p.facing = 1; w.snapCamera(); step(20);
        dokun(efBalon(run, false).bubble); step(190);
      }
    }
    if (sc === "school" || sc === "schoolopen" || sc === "enter") {
      w.enemies = []; w.shots = [];
      p.x = w.flag.x - T * 5; p.y = w.flag.baseY - p.h; p.facing = 1; w.snapCamera();
      if (sc !== "school") { run.allFound = true; w.flag.open = true; }
      step(60);
      if (sc === "enter") { for (var q = 0; q < 400 && !(w.entering && w.entering.k > 0.35); q++) { I.right = true; step(1); } }
    }
    Engine.ctx.setTransform(Engine.dpr, 0, 0, Engine.dpr, 0, 0);
    window.__r(Engine.ctx);
  });
})();
