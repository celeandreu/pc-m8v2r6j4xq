/* ポーズ帳™ — ポーズマップ（フローモード） */
(function () {
  var D = window.PT, app = document.getElementById("app"), F = {}, lock = null;
  D.fl.forEach(function (f) { F[f.f] = f; });
  var E = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var img = function (id) { return "../img/" + id + ".jpg"; };
  var VZ = D.vz;
  function chip(v) { var z = VZ[v] || VZ.start; return '<span class="vz ' + v + '">' + z.i + " " + E(z.ad) + "</span>"; }
  function sekme(t) { document.querySelectorAll(".tabs a").forEach(function (a) { a.classList.toggle("on", a.dataset.t === t); }); }
  function uyanik(on) {
    try {
      if (on && !lock && navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { lock = l; }, function () {});
      if (!on && lock) { lock.release(); lock = null; }
    } catch (e) {}
  }

  function liste() {
    sekme("f");
    app.innerHTML = '<h1>15のシグネチャーフロー</h1><p class="alt">カテゴリーごとに、8つのポーズをつなぐ完成済みの流れ。</p>' +
      '<div class="giris">各ステップで<b>変えるのはひとつだけ</b>：向き、手、目線、高さのどれか。フローを開いて<b>フローモード</b>を始めれば、スマホが1ステップずつ案内します。あなたはセリフを読んで撮るだけです。</div>' +
      D.fl.map(function (f) {
        return '<a class="fl" href="#/' + f.f + '"><div class="kp">' + f.lepesek.map(function (s) { return '<i style="background-image:url(' + img(s.card) + ')"></i>'; }).join("") +
          '</div><div class="t"><em>' + f.f + " · " + E(f.katad) + "</em><b>" + E(f.nev) + "</b><small>" + E(f.alcim) + " · " + E(f.hossz) + "</small></div></a>";
      }).join("");
  }

  function detay(f) {
    sekme("f");
    var h = '<a class="alt" href="#/">‹ すべてのフロー</a><p class="alt" style="margin-top:8px">' + f.f + " · " + E(f.katad) + "</p><h1>" + E(f.nev) + '</h1><p class="alt">' + E(f.alcim) + "</p>" +
      '<a class="btn" href="#/' + f.f + '/1">▶ フローモードを開始</a>' +
      '<div class="meta2"><div><small>所要時間</small>' + E(f.hossz) + "</div><div><small>レンズ</small>" + E(f.objektiv) + "</div><div><small>場所</small>" + E(f.helyszin) + "</div><div><small>光</small>" + E(f.feny) + "</div></div>" +
      '<div class="giris"><b>使う場面：</b>' + E(f.mikor) + "</div>";
    h += f.lepesek.map(function (s, i) {
      return '<div class="lp"><a class="th" href="#/' + f.f + "/" + (i + 1) + '" style="background-image:url(' + img(s.card) + ')"><span>' + (i + 1) + "</span></a><div>" + chip(s.valtozas) +
        "<b style=\"display:block\">" + E(s.cad) + ' <small class="alt">' + s.card + "</small></b><p>" + E(s.mit) + '</p><div class="mondd">' + E(s.mondd) + "</div>" +
        '<p><span class="alt">ここを見る：</span> ' + E(s.figyeld) + '</p><p class="alt">📷 ' + E(s.kepek) + "</p></div></div>";
    }).join("");
    h += '<div class="bl"><h3>締めくくり</h3><p>' + E(f.zaro) + '</p><div class="hiba"><b>よくある失敗：</b> ' + E(f.hiba) + "</div></div>" +
      '<a class="btn" href="#/' + f.f + '/1">▶ フローモードを開始</a>';
    app.innerHTML = h;
  }

  function mod(f, n) {
    sekme("f"); uyanik(true);
    var s = f.lepesek[n - 1], nx = f.lepesek[n], N = f.lepesek.length;
    var h = '<div class="fm"><div class="ust"><a href="#/' + f.f + '">✕ ' + E(f.nev) + "</a><span>ステップ <b>" + n + "</b> / " + N + "</span></div>" +
      '<div class="nok">' + f.lepesek.map(function (x, i) { return '<i class="' + (i < n ? "on" : "") + '"></i>'; }).join("") + "</div>" +
      '<div class="buyuk" style="background-image:url(' + img(s.card) + ')"><span class="no">' + n + '</span><button class="tam" data-tam="' + s.card + '">⛶ モデル表示</button></div>' +
      '<div style="margin-top:10px">' + chip(s.valtozas) + ' <b>' + E(s.cad) + '</b> <small class="alt">' + s.card + "</small></div>" +
      '<p style="font-size:14px;margin:6px 0">' + E(s.mit) + '</p><div class="mondd"><small>こう言って</small>' + E(s.mondd) + "</div>" +
      '<p style="font-size:13px;margin-top:8px"><span class="alt">ここを見る：</span> ' + E(s.figyeld) + '</p><p class="alt" style="font-size:13px">📷 ' + E(s.kepek) + "</p>";
    if (nx) h += '<a class="sonraki" href="#/' + f.f + "/" + (n + 1) + '"><i style="background-image:url(' + img(nx.card) + ')"></i><span>次：' + chip(nx.valtozas) + " " + E(nx.cad) + "</span></a>";
    else h += '<div class="bl" style="margin-top:10px"><h3>✓ フロー完了</h3><p>' + E(f.zaro) + "</p></div>";
    h += '<div class="bar"><a href="#/' + f.f + "/" + Math.max(1, n - 1) + '">‹ 前へ</a>' + (nx ? '<a class="ana" href="#/' + f.f + "/" + (n + 1) + '">次へ ›</a>' : '<a class="ana" href="#/' + sonrakiF(f) + '">次のフロー ›</a>') + "</div></div>";
    app.innerHTML = h;
    var x0 = null;
    app.ontouchstart = function (e) { x0 = e.touches[0].clientX; };
    app.ontouchend = function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 70) location.hash = "#/" + f.f + "/" + (dx < 0 ? Math.min(n + 1, N) : Math.max(n - 1, 1)); };
  }
  function sonrakiF(f) { var i = D.fl.indexOf(f); return D.fl[(i + 1) % D.fl.length].f; }

  function modszer() {
    sekme("m");
    var M = D.modszer;
    app.innerHTML = "<h1>" + E(M.cim) + '</h1><div class="giris">' + E(M.bevezeto) + "</div>" +
      "<h2>4つの切り替え</h2>" + Object.keys(VZ).filter(function (k) { return k !== "start"; }).map(function (k) {
        return '<div class="bl"><h3>' + chip(k) + "</h3><p>" + E(VZ[k].mit) + '</p><p class="alt">例：' + E(VZ[k].pelda) + "</p></div>";
      }).join("") +
      M.reszek.map(function (r) { return "<h2>" + E(r.cim) + '</h2><ul class="liste">' + r.pontok.map(function (p) { return "<li>" + E(p) + "</li>"; }).join("") + "</ul>"; }).join("");
  }

  var T = null;
  function bemelegito() {
    sekme("b");
    var B = D.bm;
    app.innerHTML = '<p class="alt">プレゼント</p><h1>' + E(B.cim) + '</h1><div class="giris">' + E(B.bevezeto) + "</div>" +
      '<div class="sayac" id="sy">3:00</div><button class="btn" id="bas">▶ スタート（3分）</button>' +
      '<div style="margin-top:12px">' + B.lepesek.map(function (s, i) {
        return '<div class="bm" id="bm' + i + '"><small>' + E(s.ido) + "</small><b>" + E(s.nev) + "</b><p>" + E(s.mit) + '</p><div class="mondd" style="margin-top:6px"><small>こう言って</small>' + E(s.mondd) + '</div><p class="alt">' + E(s.miert) + "</p></div>";
      }).join("") + '</div><p class="alt" style="margin:10px 0">' + E(B.zaro) + "</p>";
    var sec = B.lepesek.map(function (s) { var m = /(\d+):(\d+)/.exec(s.ido); return m ? (+m[1]) * 60 + (+m[2]) : 0; });
    document.getElementById("bas").onclick = function () {
      if (T) { clearInterval(T); T = null; }
      var t0 = Date.now(); uyanik(true); this.textContent = "↺ もう一度";
      T = setInterval(function () {
        var el = Math.floor((Date.now() - t0) / 1000), kal = Math.max(0, 180 - el), sy = document.getElementById("sy");
        if (!sy) { clearInterval(T); T = null; return; }
        sy.textContent = Math.floor(kal / 60) + ":" + ("0" + (kal % 60)).slice(-2);
        var akt = 0; sec.forEach(function (s, i) { if (el >= s) akt = i; });
        B.lepesek.forEach(function (x, i) { var b = document.getElementById("bm" + i); if (b) b.classList.toggle("on", i === akt && kal > 0); });
        if (kal === 0) { clearInterval(T); T = null; sy.textContent = "完了！🎉"; try { navigator.vibrate && navigator.vibrate(300); } catch (e) {} }
      }, 250);
    };
  }

  function pdf() {
    sekme("p");
    app.innerHTML = '<h1>PDF</h1><p class="alt">完全ガイドと、印刷できるフロー・ストリップ。</p><div class="pdfs" style="margin-top:12px">' +
      D.pdf.map(function (p) { return '<a href="' + p.dosya + '" target="_blank" rel="noopener">' + E(p.ad) + "<span>PDF ↓</span></a>"; }).join("") + "</div>" +
      '<div class="giris"><b>ヒント：</b>このページをホーム画面に追加しておけば（共有 → ホーム画面に追加）、撮影中もワンタップで開けます。</div>';
  }

  function yenile() {
    var p = location.hash.replace(/^#\/?/, "").split("/");
    window.scrollTo(0, 0); app.ontouchstart = app.ontouchend = null; uyanik(false);
    if (p[0] === "modszer") modszer();
    else if (p[0] === "bemelegito") bemelegito();
    else if (p[0] === "pdf") pdf();
    else if (F[p[0]] && p[1]) mod(F[p[0]], Math.min(Math.max(1, +p[1] || 1), F[p[0]].lepesek.length));
    else if (F[p[0]]) detay(F[p[0]]);
    else liste();
  }

  app.addEventListener("click", function (ev) {
    var t = ev.target.closest("[data-tam]");
    if (t) {
      var d = document.createElement("div"); d.className = "tamekran"; d.style.backgroundImage = "url(" + img(t.dataset.tam) + ")";
      d.innerHTML = "<span>タップして閉じる</span>"; document.body.appendChild(d);
      try { d.requestFullscreen && d.requestFullscreen(); } catch (e) {}
      d.onclick = function () { try { document.fullscreenElement && document.exitFullscreen(); } catch (e) {} d.remove(); };
    }
  });
  window.addEventListener("hashchange", yenile);
  yenile();
})();
