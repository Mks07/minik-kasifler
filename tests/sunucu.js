// api/kayit.js'i tarayıcıda çalıştırmak için sahte Node ortamı ve bellekte Redis (yalnız test).
// Gerçek öğrenci adları testte kullanılmaz: data/students2.js yüklenince yalnız sayıları alınır, liste uydurma adlarla değişir (uydur).
// Şifre deneme değeridir (dosyaya yazılmış bir şifre geçersiz sayılmalı).
(function () {
  "use strict";
  var srv = window.__srv = { password: "Deneme.Sifre9", ogretmen: "Hoca.Deneme7", off: false, offline: false, handler: null };
  var db = {}, env = { KV_REST_API_URL: "https://sahte", KV_REST_API_TOKEN: "t", TEACHER_PASSWORD: srv.password, OGRETMEN_PASSWORD: srv.ogretmen };

  function run(c) {
    var k = c[1], h;
    switch (c[0]) {
      case "GET": return db[k] == null ? null : String(db[k]);
      case "INCR": db[k] = (+db[k] || 0) + 1; return db[k];
      case "EXPIRE": return 1;
      case "HGET": h = db[k] || {}; return h[c[2]] == null ? null : h[c[2]];
      case "HSET": h = db[k] || (db[k] = {}); for (var i = 2; i + 1 < c.length; i += 2) h[c[i]] = c[i + 1]; return 1;
      case "HDEL": h = db[k] || {}; c.slice(2).forEach(function (x) { delete h[x]; }); return 1;
      case "HGETALL": h = db[k] || {}; return Object.keys(h).reduce(function (a, f) { a.push(f, h[f]); return a; }, []);
      case "LPUSH": h = db[k] || (db[k] = []); h.unshift.apply(h, c.slice(2).reverse()); return h.length;
      case "LTRIM": h = db[k] || []; db[k] = h.slice(+c[2], +c[3] + 1); return "OK";
      case "LRANGE": h = db[k] || []; return h.slice(+c[2], +c[3] + 1);
    }
    throw new Error("sahte redis: " + c[0]);
  }
  srv.redis = run;
  srv.anahtarlar = function () { return Object.keys(db); };
  // data/students<n>.js'ten hemen sonra (calistir.sh): gerçek listenin özeti srv.gercek (3. sınıf srv.gercek3) kalır, adlar silinir
  srv.uydur = function (n) {
    n = n || 2;
    var S = window["STUDENTS_" + n] || [], G = window["STUDENT_GENDERS_" + n] || {}, E = window["ENEMY_NAMES_" + n] || [], ayri = {};
    S.forEach(function (s) { ayri[String(s).toLocaleLowerCase("tr-TR")] = 1; });
    srv[n === 2 ? "gercek" : "gercek" + n] = { sayi: S.length, tekrar: S.length - Object.keys(ayri).length,
      bicim: S.every(function (s) { return typeof s === "string" && s === s.trim() && !/\s\s/.test(s) && s === s.toLocaleUpperCase("tr-TR"); }),
      tursuz: S.filter(function (s) { return G[s] !== "kiz" && G[s] !== "erkek"; }).length,
      fazla: Object.keys(G).filter(function (g) { return S.indexOf(g) < 0; }).length,
      canavar: E.length > 0 && E.every(function (e) { return S.indexOf(e) >= 0; }) };
    var no = ["BİR", "İKİ", "ÜÇ", "DÖRT", "BEŞ", "ALTI", "YEDİ", "SEKİZ", "DOKUZ"], on = ["", "ON ", "YİRMİ ", "OTUZ "], g2 = {};
    var ad = S.map(function (_, i) { return "ÖĞRENCİ " + on[Math.floor(i / 9)] + no[i % 9]; });
    ad.forEach(function (x, i) { g2[x] = i % 2 ? "erkek" : "kiz"; });
    window["STUDENTS_" + n] = ad; window["STUDENT_GENDERS_" + n] = g2; window["ENEMY_NAMES_" + n] = ad.slice();
  };
  srv.setPassword = function (p) { if (p) env.TEACHER_PASSWORD = p; else delete env.TEACHER_PASSWORD; };
  srv.fetch = function (url, opt) {
    var r = run(JSON.parse(opt.body));
    return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve({ result: r }); } });
  };

  srv.begin = function () {
    window.fetch = function (u, o) { return srv.fetch(u, o); };
    window.module = { exports: null };
    window.__dirname = "/api";
    window.process = { get env() { return srv.off ? {} : env; } };
    window.require = function (name) {
      if (name === "fs") return {
        readFileSync: function (f) {
          var m = /\/data\/students([23])\.js$/.exec(f);
          if (!m) throw new Error("beklenmeyen dosya: " + f);
          return "window.STUDENTS_" + m[1] + " = " + JSON.stringify(window["STUDENTS_" + m[1]] || []) + "; window.ADMIN_PASSWORD = \"EskiSifre\"";
        }
      };
      if (name === "path") return { join: function () { return [].slice.call(arguments).join("/"); } };
      return window.Birlestir;
    };
  };
  srv.end = function () {
    srv.handler = window.module.exports;
    delete window.module; // öbür betikler tarayıcıda sanmayı sürdürsün
  };
})();
