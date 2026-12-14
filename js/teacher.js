// Adem Hoca: 2. sınıf bölümlerinde her aşamada, yerden biraz yukarıda kendi bulutunda bekleyen yardımcı öğretmen.
// Öğrenci buluta çıkıp durunca ya da hocaya dokununca Game bir ipucu kartı açar (docs/OYUN-AKISI.md). entities.js'ten sonra yüklenir.
(function () {
  "use strict";
  var C = window.CONFIG, T = C.TILE;
  var NAME = (window.Birlestir && window.Birlestir.HOCA_NAME) || "Adem Hoca";

  function ell(ctx, x, y, rx, ry) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  }
  // pts: [x, y] ya da [kontrolX, kontrolY, x, y]
  function poly(ctx, pts, fill, stroke, lw) {
    ctx.beginPath();
    pts.forEach(function (p, i) {
      if (i === 0) ctx.moveTo(p[0], p[1]);
      else if (p.length === 2) ctx.lineTo(p[0], p[1]);
      else ctx.quadraticCurveTo(p[0], p[1], p[2], p[3]);
    });
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1.2; ctx.stroke(); }
  }

  // Adem Hoca: uzun boylu (~102 px; öğrenci ~52 px), hafif tombul, kısa kır saçlı, önü açık beyaz önlüklü, güler yüzlü erkek öğretmen.
  // (cx, by): ayakların ortası. wave: 0-1, el sallama.
  function drawTeacher(ctx, cx, by, t, facing, wave) {
    var skin = "#F0C8A4", shade = "#CB9670";
    var hair = "#7B828C", hairDark = "#5F6670", hairLight = "#C9CED5", hairWhite = "#E9ECEF";
    var coat = "#FFFFFF", coatShade = "#E3E9F0", line = "#9FADBC";
    var shirt = "#8DBBE6", shirtDark = "#6A9BCB", tie = "#27487F", pants = "#46506A", pantsDark = "#353D53";
    var br = Math.sin(t * 2) * 0.5; // nefes
    ctx.save();
    ctx.translate(cx, by);
    ctx.scale(facing < 0 ? -1 : 1, 1);
    ctx.lineJoin = "round"; ctx.lineCap = "round";

    // Ayakkabılar ve pantolon
    poly(ctx, [[-11, -0.4], [-11.6, -5.4, -6, -5.4], [-0.6, -5, -0.4, -0.4]], "#4A3228", "#33211A", 0.8);
    poly(ctx, [[2, -0.4], [1.6, -5.4, 6.6, -5.4], [13, -4.6, 13.2, -0.4]], "#4A3228", "#33211A", 0.8);
    poly(ctx, [[-10.5, -38], [1.5, -38], [0.2, -4], [-9.6, -4]], pants, pantsDark, 1);
    poly(ctx, [[0, -38], [12, -38], [10.6, -4], [1.4, -4]], pants, pantsDark, 1);

    // Arkadaki kol
    poly(ctx, [[-9, -70], [-18, -66, -19.5, -46], [-13, -42], [-8, -56]], coatShade, line);

    // Gömlek ve kemer: yuvarlak karın kemerin üstüne hafifçe iner
    poly(ctx, [[-7, -72 + br], [7, -72 + br], [13, -60, 14, -46], [13, -38, 10, -36], [-9, -36], [-12, -48, -7, -72 + br]], shirt);
    ctx.fillStyle = "#3B2A22"; ctx.fillRect(-8, -37.4, 19, 3);
    ctx.fillStyle = "#D9B45A"; ctx.fillRect(0.6, -37.6, 4, 3.2);
    ctx.strokeStyle = shirtDark; ctx.lineWidth = 1;
    poly(ctx, [[-7.6, -42], [12, -42], [10.6, -38, 8.6, -37.4], [2.4, -35, -5, -37.4], [-7, -38.4, -7.6, -42]], shirt);
    ctx.beginPath(); ctx.moveTo(-6.4, -38.2); ctx.quadraticCurveTo(2.4, -34.6, 10, -38.2); ctx.stroke();
    // Kravat: karnın üstünden kıvrılır
    poly(ctx, [[-0.6, -68], [2.2, -68], [5.4, -54, 4.8, -45], [2.6, -41.5], [-0.4, -45], [0.2, -56, -0.6, -68]], tie);
    ctx.strokeStyle = "#7FA3D8"; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0.6, -60); ctx.lineTo(3, -62); ctx.moveTo(0.6, -54); ctx.lineTo(4.1, -56.4); ctx.moveTo(0.4, -48); ctx.lineTo(4.6, -50.6);
    ctx.stroke();

    // Önlük: önü açık iki parça, yanlarda karınla birlikte genişler, dize iner
    poly(ctx, [[-5, -73 + br], [-10, -72 + br, -11.6, -67], [-17.4, -55, -16, -42], [-14.8, -32, -14.4, -22], [-10, -20, -6, -21], [-6, -32, -7.4, -44], [-7.4, -58, -5, -73 + br]], coat, line, 1.3);
    poly(ctx, [[5, -73 + br], [10, -72 + br, 12, -67], [20, -56, 18.8, -44], [17.6, -32, 15.4, -22], [12.6, -20, 9.6, -21], [10, -32, 11.8, -44], [11.4, -58, 5, -73 + br]], coat, line, 1.3);
    poly(ctx, [[13, -64], [19, -54, 18.1, -44], [17, -32, 14.8, -22.2], [13, -21, 12.2, -21.2], [16, -40, 13, -64]], coatShade);
    // Önlük yakaları
    poly(ctx, [[-5, -74 + br], [-8.6, -66], [-6.4, -64.6], [-7, -63], [-4.4, -55], [-2.6, -66, -3, -73]], coat, line, 1.1);
    poly(ctx, [[5, -74 + br], [9, -66], [7.2, -64.6], [8, -63], [7.6, -55], [5.2, -64, 3.6, -73]], coat, line, 1.1);
    // Cep ve kalemler, alt cep
    ctx.fillStyle = "#2F6FD6"; ctx.fillRect(-11.4, -61.6, 1.5, 5);
    ctx.fillStyle = "#E2574C"; ctx.fillRect(-9.2, -61, 1.5, 4.4);
    ctx.strokeStyle = line; ctx.lineWidth = 1.1;
    ctx.fillStyle = coat; ctx.fillRect(-12.2, -57.6, 5.6, 6); ctx.strokeRect(-12.2, -57.6, 5.6, 6);
    ctx.beginPath(); ctx.moveTo(12, -35); ctx.lineTo(16, -36.2); ctx.stroke();

    // Arkadaki elde kitap
    poly(ctx, [[-22, -50], [-10, -47.5], [-12, -32], [-24, -34.5]], "#C8553D", "#8E3726", 1);
    poly(ctx, [[-22, -50], [-20, -49.6], [-22, -34.1], [-24, -34.5]], "#FFF6E0");
    ctx.fillStyle = skin; ell(ctx, -13, -39.5, 3.4, 2.9); ctx.fill();
    ctx.strokeStyle = shade; ctx.lineWidth = 0.7; ctx.stroke();

    // Boyun ve gömlek yakası
    var hy = -86 + br * 0.5;
    poly(ctx, [[-4, -78], [5.6, -78], [5, -71], [0.8, -68], [-3.6, -71]], shade);
    poly(ctx, [[-4.6, -74.5], [0.8, -69.6], [-2.6, -65.6], [-5.4, -71]], "#B5D5F2", shirtDark, 0.9);
    poly(ctx, [[6.2, -74.5], [0.8, -69.6], [4.2, -65.6], [6.6, -71]], "#B5D5F2", shirtDark, 0.9);
    poly(ctx, [[-0.8, -69.6], [2.4, -69.6], [2, -66.4], [-0.4, -66.4]], tie);

    // Saçın arkası ve şakak
    poly(ctx, [[-9.6, hy + 4], [-13.6, hy - 2, -11.4, hy - 8], [-8, hy - 15.8, 1.5, hy - 15.4], [11, hy - 15, 11.8, hy - 5], [11, hy], [-6, hy + 2]], hair, hairDark, 1);
    // Yüz: yuvarlak, yanakları dolgun
    poly(ctx, [[-8.6, hy - 4], [-8, hy - 12, 1.6, hy - 12], [10.6, hy - 12, 11, hy - 3], [14.2, hy + 3.4, 11.2, hy + 7], [8, hy + 12, 1.8, hy + 12], [-5.4, hy + 12, -8.4, hy + 7], [-10.6, hy + 3, -8.6, hy - 4]], skin, shade, 0.8);
    // Kısa saç: koyu gri taban, açık tutamlar, beyaz şakak
    poly(ctx, [[-9.4, hy + 2.4], [-12.6, hy - 2, -11, hy - 8], [-7.6, hy - 16, 2, hy - 15.6], [10.6, hy - 15.2, 11.6, hy - 5.4], [10.6, hy - 8, 8.6, hy - 9], [5, hy - 7.6, 1, hy - 9], [-3, hy - 9.6, -5.8, hy - 7], [-6.6, hy - 3, -7, hy + 1]], hair);
    poly(ctx, [[-9.4, hy + 2.6], [-12, hy - 1, -11, hy - 6.4], [-9, hy - 8, -6.6, hy - 6], [-6.4, hy - 2, -7, hy + 1.4]], hairWhite);
    poly(ctx, [[11.6, hy - 5], [11.4, hy - 8, 9.6, hy - 9.6], [9.4, hy - 6, 10.8, hy - 2.6]], hairWhite);
    ctx.strokeStyle = hairLight; ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-8.4, hy - 9); ctx.quadraticCurveTo(-5.4, hy - 13.4, -1, hy - 14);
    ctx.moveTo(-5, hy - 9); ctx.quadraticCurveTo(-2, hy - 12.2, 2.4, hy - 12.8);
    ctx.moveTo(-0.6, hy - 9.8); ctx.quadraticCurveTo(2.4, hy - 12, 6, hy - 11.8);
    ctx.moveTo(4.4, hy - 9.4); ctx.quadraticCurveTo(6.6, hy - 10.8, 8.6, hy - 10.4);
    ctx.stroke();
    // Kulak
    ctx.fillStyle = skin; ell(ctx, -8.6, hy + 1.6, 2.3, 3.2); ctx.fill();
    ctx.strokeStyle = shade; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.beginPath(); ctx.arc(-8.4, hy + 1.6, 1.2, 0.6 * Math.PI, 1.6 * Math.PI); ctx.stroke();

    // Yanaklar ve kır kaşlar
    ctx.fillStyle = "rgba(228,112,96,0.30)";
    ell(ctx, -3.8, hy + 4, 2.4, 1.8); ctx.fill();
    ell(ctx, 8.4, hy + 4, 2.2, 1.8); ctx.fill();
    ctx.strokeStyle = "#8A9099"; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-4, hy - 4); ctx.quadraticCurveTo(-2, hy - 5.8, 0.2, hy - 4.6);
    ctx.moveTo(5, hy - 4.6); ctx.quadraticCurveTo(7, hy - 5.8, 8.8, hy - 4);
    ctx.stroke();
    // Göz
    ctx.fillStyle = "#3A2417";
    if (Math.floor(t * 10) % 37 === 0) {
      ctx.fillRect(-3.4, hy - 0.8, 3, 1); ctx.fillRect(5, hy - 0.8, 3, 1);
    } else {
      ell(ctx, -1.8, hy - 0.8, 1.4, 1.8); ctx.fill();
      ell(ctx, 6.6, hy - 0.8, 1.4, 1.8); ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ell(ctx, -1.3, hy - 1.4, 0.5, 0.5); ctx.fill();
      ell(ctx, 7.1, hy - 1.4, 0.5, 0.5); ctx.fill();
    }
    // Burun ve sıcak gülümseme
    ctx.strokeStyle = shade; ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(2.8, hy + 0.2); ctx.quadraticCurveTo(5, hy + 3, 2.2, hy + 3.2); ctx.stroke();
    poly(ctx, [[-1.6, hy + 5], [2.4, hy + 6.4, 6.4, hy + 5], [5.6, hy + 9.2, 2.4, hy + 9.2], [-0.8, hy + 9.2, -1.6, hy + 5]], "#FFFFFF", "#A8483E", 1);

    // Öndeki kol: yaklaşınca el sallar
    ctx.save();
    ctx.translate(11.5, -66);
    ctx.rotate(-0.16 - (wave || 0) * (2.2 + Math.sin(t * 7) * 0.25));
    ctx.fillStyle = skin; ell(ctx, 0.3, 23, 3.2, 3.8); ctx.fill();
    ctx.strokeStyle = shade; ctx.lineWidth = 0.7; ctx.stroke();
    poly(ctx, [[-4, -1], [0, -5, 4.2, -1], [4.4, 20], [0.4, 21, -3.8, 20]], coat, line, 1.2);
    ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-3.7, 16.8); ctx.quadraticCurveTo(0.4, 17.8, 4.3, 16.8); ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  function Teacher(cx, baseY) {
    this.w = 34;
    this.h = 100;
    this.x = cx - this.w / 2;
    this.y = baseY - this.h;
    this.baseY = baseY;
    this.t = cx % 7;
    this.facing = -1;
    this.wave = 0;
    this.platform = { x: cx - T * 1.5, w: T * 3 }; // durduğu bulut (3 karo)
    this.touched = false;   // oyuncu şu an bulutun üstünde mi
    this.armed = true;      // kart açıldıktan sonra oyuncu buluttan inene dek yeniden açılmaz (Game false yapar)
    this.still = 0;         // bulutta hareketsiz geçen süre (sn)
  }

  Teacher.prototype.update = function (dt, world) {
    this.t += dt;
    var p = world.player, dx = p.x + p.w / 2 - (this.x + this.w / 2);
    if (Math.abs(dx) > 6) this.facing = dx < 0 ? -1 : 1;
    this.wave += ((Math.abs(dx) < 260 ? 1 : 0) - this.wave) * Math.min(1, dt * 5);
    // Yalnız bulutun üstünde duran oyuncu sayılır: altından geçen ya da önünden zıplayan kartı açmaz
    var pl = this.platform;
    this.touched = p.onGround && Math.abs(p.y + p.h - this.baseY) < 3 && p.x + p.w > pl.x && p.x < pl.x + pl.w;
    if (this.touched) this.still = Math.abs(p.vx) < 10 ? this.still + dt : 0;
    else {
      this.still = 0;
      if (p.onGround) this.armed = true; // bulutta zıplamak ayrılmak sayılmaz
    }
  };

  Teacher.prototype.draw = function (ctx) {
    var cx = this.x + this.w / 2;
    drawTeacher(ctx, cx, this.baseY, this.t, this.facing, this.wave);
    ctx.save();
    ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    var label = "💡 " + NAME, w = ctx.measureText(label).width + 16;
    var y = this.baseY - 128 + Math.sin(this.t * 2.4) * 2;
    ctx.fillStyle = "rgba(39,72,127,0.95)";
    ctx.fillRect(cx - w / 2, y, w, 21);
    ctx.strokeStyle = "#FFFFFF"; ctx.lineWidth = 2; ctx.lineJoin = "round";
    ctx.strokeRect(cx - w / 2, y, w, 21);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(label, cx, y + 11);
    ctx.restore();
  };

  // Yerler ve bulutlar haritada hazırdır (js/grades.js, addTeacherSpots)
  function placeTeachers(world) {
    world.teachers = ((world.level && world.level.teacherSpots) || []).map(function (s) {
      var t = new Teacher(s.col * T + T / 2, s.row * T);
      t.col = s.col;
      return t;
    });
    return world.teachers;
  }

  // İpucu kartındaki portre
  function drawPortrait(canvas) {
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    var k = canvas.height / 112;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    drawTeacher(ctx, canvas.width / k / 2 - 3, 109, 1.2, 1, 0.8);
  }

  window.Entities.Teacher = Teacher;
  window.Entities.teacherName = NAME;
  window.Entities.placeTeachers = placeTeachers;
  window.Entities.drawTeacherPortrait = drawPortrait;
})();
