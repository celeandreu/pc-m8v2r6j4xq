/* ポーズ帳™ — ミニ撮影会パック */
(function () {
  var D = window.MF, app = document.getElementById("app"), P = {}, KEY = "pc-mf-v1";
  D.pk.forEach(function (p) { P[p.p] = p; });
  var E = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var img = function (id) { return "../img/" + id + ".jpg"; };
  var ft = function (n) { return "¥" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); };
  function st() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function kay(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function sekme(t) { document.querySelectorAll(".tabs a").forEach(function (a) { a.classList.toggle("on", a.dataset.t === t); }); }
  function toast(t) { var d = document.createElement("div"); d.className = "toast"; d.textContent = t; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 1600); }
  function kopyala(t) {
    var ok = function () { toast("コピーしました ✓"); };
    if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { prompt("コピーしてください：", t); }); else prompt("コピーしてください：", t);
  }
  var SEK = [["diszlet", "セット"], ["kellekek", "小物"], ["menet", "進行 & 料金"], ["fotok", "撮影リスト"], ["posztok", "投稿"], ["uzenetek", "メッセージ"], ["tippek", "コツ"]];

  function liste() {
    sekme("c");
    app.innerHTML = '<h1>すぐ使えるミニ撮影会パック6つ</h1><p class="alt">セットの配置図、日本の価格入り小物リスト、10カットの撮影リスト、投稿文とメッセージ。</p>' +
      '<div class="giris">パックを開いて<b>小物をそろえ</b>（リストでチェックできます）、配置図どおりに<b>セットを組み</b>、<b>投稿文とメッセージ</b>をコピーして、予約枠を埋めましょう。</div>' +
      D.pk.map(function (p) {
        return '<a class="pk" href="#/' + p.p + '"><div class="sw">' + p.szinek.map(function (c) { return '<i style="background:' + c + '"></i>'; }).join("") + '</div><div class="kp">' +
          p.fotolista.slice(0, 5).map(function (f) { return '<i style="background-image:url(' + img(f.card) + ')"></i>'; }).join("") +
          '</div><div class="t"><b>' + E(p.nev) + "</b><small>" + E(p.alcim) + "</small><br><small>📅 " + E(p.mikor) + "</small></div></a>";
      }).join("");
  }

  function sar(t, n) {
    t = String(t);
    if (!/\s/.test(t.trim())) { var o = [], m = Math.max(3, Math.floor(n / 2)); for (var j = 0; j < t.length; j += m) o.push(t.slice(j, j + m)); return o; }
    var out = [], cur = "";
    t.split(/\s+/).forEach(function (w) { if (cur && cur.length + 1 + w.length > n) { out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); });
    if (cur) out.push(cur); return out;
  }
  function plan(p) {
    var R = { hatter: "#8A4E2C", kellek: "#C97A4A", ugyfel: "#E8B98F", kamera: "#161616", feny: "#F2C94C", ablak: "#7FB3D5", butor: "#A07855", novenyzet: "#6FA36F" };
    var s = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="100" height="100" fill="#f4ede3"/>';
    for (var i = 1; i < 10; i++) s += '<line x1="' + i * 10 + '" y1="0" x2="' + i * 10 + '" y2="100" stroke="#e3d6c6" stroke-width=".3"/><line x1="0" y1="' + i * 10 + '" x2="100" y2="' + i * 10 + '" stroke="#e3d6c6" stroke-width=".3"/>';
    p.alaprajz.forEach(function (a) {
      var c = R[a.t] || "#999", x = a.x * 10, y = a.y * 10, w = Math.max(a.w, .6) * 10, h = Math.max(a.h, .6) * 10;
      var dark = /kamera|hatter|butor/.test(a.t);
      s += (a.t === "ugyfel" || a.t === "feny") ? '<ellipse cx="' + (x + w / 2) + '" cy="' + (y + h / 2) + '" rx="' + w / 2 + '" ry="' + h / 2 + '" fill="' + c + '" opacity=".9"/>'
        : '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1.5" fill="' + c + '" opacity=".92"/>';
      var L = sar(a.nev, Math.max(7, Math.floor(w / 1.45))), y0 = y + h / 2 + 1 - (L.length - 1) * 1.6;
      s += '<text font-size="2.6" text-anchor="middle" font-family="Yu Gothic,YuGothic,Meiryo,Hiragino Sans,Noto Sans JP,Segoe UI,Arial" font-weight="700" fill="' + (dark ? "#fff" : "#1d1a18") + '">' +
        L.map(function (l, i) { return '<tspan x="' + (x + w / 2) + '" y="' + (y0 + i * 3.2) + '">' + E(l) + "</tspan>"; }).join("") + "</text>";
    });
    return s + "</svg>";
  }

  function paket(p, sec) {
    sekme("c");
    sec = sec || "diszlet";
    var h = '<a class="alt" href="#/">‹ すべてのパック</a><h1 style="margin-top:8px">' + E(p.nev) + '</h1><p class="alt">' + E(p.alcim) + "</p>" +
      '<div class="alt-tabs">' + SEK.map(function (x) { return '<a href="#/' + p.p + "/" + x[0] + '" class="' + (x[0] === sec ? "on" : "") + '">' + x[1] + "</a>"; }).join("") + "</div>";
    var S = st(), ks = (S[p.p] = S[p.p] || {});
    if (sec === "diszlet") {
      h += '<div class="meta2"><div><small>時期</small>' + E(p.mikor) + "</div><div><small>対象</small>" + E(p.kinek) + "</div><div><small>場所</small>" + E(p.helyszin) + "</div><div><small>光</small>" + E(p.feny) + "</div></div>" +
        '<div class="giris">' + E(p.hangulat) + "</div><h2>カラーパレット</h2><div class=\"renkler\">" +
        p.szinek.map(function (c, i) { return '<div><i style="background:' + c + '"></i>' + E((p.szin_nevek || [])[i] || c) + "</div>"; }).join("") + "</div>" +
        '<h2>配置図（真上から）</h2><div class="plan">' + plan(p) + '</div><p class="alt">マス目1つは約30cm。下側がカメラ位置です。</p>' +
        '<h2>セットの組み方</h2><ol class="liste">' + p.epites.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ol>";
    } else if (sec === "kellekek") {
      var tot = 0, kesz = 0;
      h += '<p class="alt">価格は目安です（2026年）。そろえたものにチェックを入れると、スマホが覚えておきます。</p><div style="margin-top:8px">' +
        p.kellekek.map(function (k, i) {
          var t = (k.ar || 0) * (k.db || 1); tot += t; if (ks[i]) kesz += t;
          return '<label class="kl' + (ks[i] ? " ok" : "") + '"><input type="checkbox" data-k="' + i + '"' + (ks[i] ? " checked" : "") + "><span>" + E(k.nev) + " <small>" + (k.db || 1) + "個 · " + E(k.hol) + '</small></span><b class="ar">' + ft(t) + "</b></label>";
        }).join("") + '</div><div class="toplam"><span>合計</span><span>' + ft(tot) + '</span></div><p class="alt">そろえた分：' + ft(kesz) + "</p>" +
        '<div class="bl" style="margin-top:10px"><h3>節約のコツ</h3><p>' + E(p.koltseg_megjegyzes) + "</p></div>";
    } else if (sec === "menet") {
      var m = p.menet, a = p.arazas;
      h += '<div class="meta2"><div><small>1枠あたり</small>' + E(m.hossz) + " + 予備 " + E(m.puffer) + "</div><div><small>1日</small>" + m.napi + "枠</div></div><p>" + E(m.beosztas) + "</p>" +
        '<h2>タイムテーブル作成</h2><div class="ctl">開始 <input type="time" id="t0" value="' + (S._t0 || "09:00") + '"> お昼休憩は <input type="number" id="eb" min="0" max="20" value="' + Math.ceil(m.napi / 2) + '" style="width:60px"> 枠目のあと</div><div class="saat" id="saat"></div>' +
        '<button class="btn ikinci" id="kps">時間割をコピー</button>' +
        '<h2>料金設定</h2><div class="bl"><h3>' + E(a.ar) + "</h3><p>" + E(a.tartalom) + '</p><ul class="liste">' + (a.extra || []).map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + '</ul><p class="alt">予約金：' + E(a.foglalo) + "</p></div>" +
        '<div class="giris"><b>売上：</b>' + E(a.bevetel) + "</div>";
    } else if (sec === "fotok") {
      var fk = (S[p.p + "_f"] = S[p.p + "_f"] || {});
      h += '<p class="alt">ポーズ帳のカードをもとに、お客様ごとに10カット。撮影しながらチェックしましょう。</p>' +
        p.fotolista.map(function (f, i) {
          return '<div class="lp"><div class="th" style="background-image:url(' + img(f.card) + ')"><span>' + (i + 1) + "</span></div><div><b>" + E(f.cad) + ' <small class="alt">' + f.card + "</small></b><p>" + E(f.mit) + '</p><label class="alt"><input type="checkbox" data-f="' + i + '"' + (fk[i] ? " checked" : "") + "> 撮影済み</label></div></div>";
        }).join("") + '<button class="btn ikinci" data-reset="f">チェックをリセット</button>';
    } else if (sec === "posztok" || sec === "uzenetek") {
      var L = p[sec];
      h += '<p class="alt">' + (sec === "posztok" ? "Instagram と Facebook に、この順番で投稿します。" : "LINE、Instagram DM、メールで送れます。") + "[ ] の部分を書き換えてください。</p>" +
        L.map(function (x, i) { return '<div class="metin"><h3>' + E(x.cim) + "</h3>" + (x.mikor ? '<small class="alt">' + E(x.mikor) + "</small>" : "") + "<pre>" + E(x.szoveg) + '</pre><button data-cp="' + sec + ":" + i + '">コピー</button></div>'; }).join("");
    } else if (sec === "tippek") {
      h += '<h2>成功のコツ</h2><ul class="liste">' + p.tippek.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>" +
        '<h2>よくある失敗</h2><ul class="liste">' + p.hibak.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>";
    }
    kay(S);
    app.innerHTML = h;
    if (sec === "menet") { saatler(p); }
  }

  function saatler(p) {
    var t0 = document.getElementById("t0"), eb = document.getElementById("eb"), box = document.getElementById("saat");
    var dur = (parseInt(p.menet.hossz, 10) || 15) + (parseInt(p.menet.puffer, 10) || 5);
    function cizdir() {
      var S = st(); S._t0 = t0.value; kay(S);
      var hm = (t0.value || "09:00").split(":"), t = (+hm[0]) * 60 + (+hm[1]), out = [], txt = [];
      for (var i = 0; i < p.menet.napi; i++) {
        if (i === +eb.value && i > 0) { out.push('<div class="mola">お昼休憩 45分</div>'); t += 45; }
        var s = ("0" + Math.floor(t / 60)).slice(-2) + ":" + ("0" + (t % 60)).slice(-2);
        out.push("<div>" + s + "</div>"); txt.push((i + 1) + ". " + s); t += dur;
      }
      box.innerHTML = out.join(""); box.dataset.txt = txt.join("\n");
    }
    t0.oninput = eb.oninput = cizdir; cizdir();
    document.getElementById("kps").onclick = function () { kopyala(box.dataset.txt); };
  }

  function hirdetes() {
    sekme("h");
    var H = D.hd;
    var h = '<p class="alt">プレゼント</p><h1>' + E(H.cim) + '</h1><div class="giris">' + E(H.bevezeto) + "</div>" +
      '<div class="bl"><h3>予算</h3><p>' + E(H.keret) + "</p></div>" +
      '<h2>準備</h2><ul class="liste">' + H.elokeszites.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>" +
      "<h2>ターゲティング</h2><div class=\"bl\"><p><b>地域：</b>" + E(H.celzas.hely) + "</p><p><b>年齢：</b>" + E(H.celzas.kor) + "</p><p><b>興味・関心：</b>" + E((H.celzas.erdeklodes || []).join(", ")) + "</p><p><b>カスタムオーディエンス：</b>" + E((H.celzas.egyeni || []).join(", ")) + "</p></div>" +
      "<h2>7日間プラン</h2>" + H.napok.map(function (n) { return '<div class="gun"><b>' + E(n.nap) + "</b> · " + E(n.cel) + (n.keret ? ' <small class="alt">(' + E(n.keret) + ")</small>" : "") + "<ul>" + n.teendok.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul></div>"; }).join("") +
      "<h2>すぐ使える広告3本</h2>" + H.hirdetesek.map(function (x, i) { return '<div class="metin"><h3>' + E(x.cim) + '</h3><small class="alt">' + E(x.tipus) + " · " + E(x.kreativ) + "</small><pre>" + E(x.szoveg) + '</pre><p class="alt">見出し：' + E(x.cim_sor) + " · ボタン：" + E(x.cta) + '</p><button data-cp="hd:' + i + '">本文をコピー</button></div>'; }).join("") +
      '<h2>チェックする数値</h2><ul class="liste">' + H.meres.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>" +
      '<h2>4日目でまだ半分空いていたら</h2><ul class="liste">' + H.ha_nem_megy.map(function (x) { return "<li>" + E(x) + "</li>"; }).join("") + "</ul>";
    app.innerHTML = h;
  }

  function pdf() {
    sekme("p");
    app.innerHTML = '<h1>PDF</h1><p class="alt">全パックをまとめた印刷用バージョン。</p><div class="pdfs" style="margin-top:12px">' +
      D.pdf.map(function (p) { return '<a href="' + p.dosya + '" target="_blank" rel="noopener">' + E(p.ad) + "<span>PDF ↓</span></a>"; }).join("") + "</div>" +
      '<div class="giris"><b>ヒント：</b>このページをホーム画面に追加しておけば、撮影当日も撮影リストをワンタップで開けます。</div>';
  }

  function yenile() {
    var p = location.hash.replace(/^#\/?/, "").split("/");
    window.scrollTo(0, 0);
    if (p[0] === "hirdetes") hirdetes();
    else if (p[0] === "pdf") pdf();
    else if (P[p[0]]) paket(P[p[0]], p[1]);
    else liste();
  }

  app.addEventListener("click", function (ev) {
    var t = ev.target;
    var k = t.closest("[data-k]");
    if (k && k.tagName === "INPUT") { var p = location.hash.split("/")[1], S = st(); S[p] = S[p] || {}; S[p][k.dataset.k] = k.checked; kay(S); paket(P[p], "kellekek"); return; }
    var f = t.closest("[data-f]");
    if (f) { var p2 = location.hash.split("/")[1], S2 = st(); S2[p2 + "_f"] = S2[p2 + "_f"] || {}; S2[p2 + "_f"][f.dataset.f] = f.checked; kay(S2); return; }
    var r = t.closest("[data-reset]");
    if (r) { var p3 = location.hash.split("/")[1], S3 = st(); S3[p3 + "_f"] = {}; kay(S3); paket(P[p3], "fotok"); return; }
    var c = t.closest("[data-cp]");
    if (c) {
      var a = c.dataset.cp.split(":"), x;
      if (a[0] === "hd") x = D.hd.hirdetesek[+a[1]].szoveg; else x = P[location.hash.split("/")[1]][a[0]][+a[1]].szoveg;
      kopyala(x);
    }
  });
  window.addEventListener("hashchange", yenile);
  yenile();
})();
