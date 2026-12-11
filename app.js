/* ポーズ帳™ — web app */
(function () {
  "use strict";
  var PD = window.PD, $app = document.getElementById("app");
  var BYID = {}, BYKAT = {};
  PD.kartlar.forEach(function (c, i) { c.i = i; BYID[c.id] = c; (BYKAT[c.k] = BYKAT[c.k] || []).push(c); });
  var KAT = {}; PD.kats.forEach(function (k) { KAT[k.slug] = k; });

  // ---------- 保存 ----------
  function oku(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function yaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var FAV = oku("pc_fav", []), SEQ = oku("pc_seq", []);
  function isFav(id) { return FAV.indexOf(id) >= 0; }
  function favToggle(id) { var i = FAV.indexOf(id); if (i >= 0) FAV.splice(i, 1); else FAV.push(id); yaz("pc_fav", FAV); return i < 0; }

  // ---------- 補助関数 ----------
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function norm(s) {
    return String(s).toLowerCase().normalize("NFKC");
  }
  function pk(n) { return n + "枚のポーズカード"; }
  function kk(n) { return n + "枚"; }
  function pz(n) { return n + "ポーズ"; }
  function img(id) { return "img/" + id + ".jpg"; }
  function sil(id) { return "sil/" + id + ".png"; }
  function foto(c, cls) {
    return '<img loading="lazy" alt="' + esc(c.ad) + '" src="' + img(c.id) + '" onerror="this.outerHTML=\'<div class=yok>' + esc(c.ad).replace(/'/g, "") + '</div>\'"' + (cls ? ' class="' + cls + '"' : "") + ">";
  }
  function toast(t) { var e = document.getElementById("toast"); e.textContent = t; e.classList.add("gor"); clearTimeout(e._t); e._t = setTimeout(function () { e.classList.remove("gor"); }, 1600); }
  var KEYS = [["sv", "レベル"], ["kd", "画角"], ["du", "姿勢"], ["me", "場所"], ["ki", "人数"]];
  var ORDER = {
    sv: ["初級", "中級", "上級"], kd: ["アップ", "ウエストアップ", "ニーショット", "全身", "引き"],
    du: ["立ちポーズ", "座りポーズ", "歩きポーズ", "動きのあるポーズ", "前かがみ", "ひざ立ち", "寝ポーズ"],
    me: ["場所を問わない", "スタジオ", "屋内", "屋外", "街なか", "自然", "水辺"], ki: ["1名", "2名", "3〜5名", "6名以上"]
  };

  // ---------- 一覧（カテゴリー / 検索 / お気に入り） ----------
  var F = { q: "", sel: {}, kat: null, n: 40 };
  function listeHTML(havuz, baslik, alt) {
    var q = norm(F.q.trim()), sonuc = havuz.filter(function (c) {
      for (var k in F.sel) { if (F.sel[k].length && F.sel[k].indexOf(c[k]) < 0) return false; }
      if (!q) return true;
      var t = c._n || (c._n = norm([c.id, c.ad, c.so, c.ip, c.va.join(" "), c.sv, c.kd, c.du, c.me, c.ki, KAT[c.k].ad].join(" ")));
      return q.split(/\s+/).every(function (w) { return t.indexOf(w) >= 0; });
    });
    var h = '<h1>' + esc(baslik) + '</h1><p class="alt">' + esc(alt) + '</p>';
    h += '<div class="ara"><input id="q" type="search" placeholder="検索：カップル 座り、階段、笑顔…" value="' + esc(F.q) + '"></div>';
    if (!F.kat && havuz.length > 200) {
      h += '<div class="filtre"><span class="et">カテゴリー</span>' + PD.kats.map(function (k) {
        return '<a class="chip" href="#/k/' + k.slug + '">' + esc(k.ad) + "</a>";
      }).join("") + "</div>";
    }
    KEYS.forEach(function (kv) {
      var k = kv[0], var_ = {}; havuz.forEach(function (c) { var_[c[k]] = 1; });
      var vals = ORDER[k].filter(function (v) { return var_[v]; }); if (vals.length < 2) return;
      h += '<div class="filtre"><span class="et">' + kv[1] + "</span>" + vals.map(function (v) {
        var on = (F.sel[k] || []).indexOf(v) >= 0;
        return '<button class="chip' + (on ? " on" : "") + '" data-f="' + k + '" data-v="' + esc(v) + '">' + esc(v) + "</button>";
      }).join("") + "</div>";
    });
    var aktif = Object.keys(F.sel).some(function (k) { return F.sel[k].length; }) || F.q;
    h += '<div class="sayac"><span>' + pk(sonuc.length) + "</span>" + (aktif ? '<button id="temizle">絞り込みを解除 ✕</button>' : "") + "</div>";
    h += '<div class="izgara">' + sonuc.slice(0, F.n).map(mini).join("") + "</div>";
    if (sonuc.length > F.n) h += '<button class="tobb" id="tobb">さらに表示（あと' + (sonuc.length - F.n) + "枚）</button>";
    if (!sonuc.length) h += '<p class="alt" style="text-align:center;padding:30px">この条件に合うカードはありません。絞り込みを1つ外してください。</p>';
    return h;
  }
  function mini(c) {
    return '<a class="mini" href="#/card/' + c.id + '"><div class="f">' + foto(c) + '</div><span class="fav' + (isFav(c.id) ? " on" : "") + '">♥</span><div class="t"><b>' + esc(c.ad) + "</b><small>" + c.id + " · " + esc(c.sv) + "</small></div></a>";
  }
  function listeBagla(render) {
    var q = document.getElementById("q");
    if (q) {
      var cmp = false;
      q.addEventListener("compositionstart", function () { cmp = true; });
      q.addEventListener("compositionend", function () { cmp = false; F.q = q.value; F.n = 40; render(); var qe = document.getElementById("q"); if (qe) { qe.focus(); var L = qe.value.length; try { qe.setSelectionRange(L, L); } catch (e) {} } });
      q.addEventListener("input", function (e) { F.q = q.value; if (cmp || (e && e.isComposing)) return; F.n = 40; var p = q.selectionStart; render(); var q2 = document.getElementById("q"); if (q2) { q2.focus(); try { q2.setSelectionRange(p, p); } catch (e2) {} } });
    }
    $app.querySelectorAll("[data-f]").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.dataset.f, v = b.dataset.v, a = F.sel[k] = F.sel[k] || [], i = a.indexOf(v);
        if (i >= 0) a.splice(i, 1); else a.push(v); F.n = 40; render();
      });
    });
    var t = document.getElementById("temizle"); if (t) t.onclick = function () { F.sel = {}; F.q = ""; render(); };
    var d = document.getElementById("tobb"); if (d) d.onclick = function () { F.n += 60; render(); };
    $app.querySelectorAll(".mini .fav").forEach(function (f) {
      f.addEventListener("click", function (e) { e.preventDefault(); var id = f.parentNode.getAttribute("href").split("/").pop(); f.classList.toggle("on", favToggle(id)); });
    });
  }

  // ---------- ページ ----------
  function ana() {
    var h = '<h1>もう撮影中に固まらない。</h1><p class="alt">15カテゴリー・1200枚のポーズカード · 開いて、絞り込んで、ひと言かけて、シャッターを切るだけ。</p>';
    h += '<form class="ara" id="araf"><input id="aq" type="search" placeholder="すべてのカードから検索…"></form>';
    h += '<div class="hizli"><a href="#/fav"><span>♥</span>お気に入り</a><a href="#/session"><span>▶</span>撮影モード</a><a href="#/cues"><span>💬</span>300のポーズ指示</a></div>';
    h += "<h2>カテゴリー</h2><div class=\"kats\">" + PD.kats.map(function (k) {
      var c = BYID[k.kapak] || BYKAT[k.slug][0];
      return '<a class="kat" href="#/k/' + k.slug + '">' + foto(c) + '<div class="ust"><b>' + esc(k.ad) + "</b><i>" + pk(BYKAT[k.slug].length) + "</i></div></a>";
    }).join("") + "</div>";
    h += '<h2>特典 & プレゼント</h2><a class="btn" href="#/bonus">特典8つ + プレゼント3つ → 開く</a>';
    h += '<div class="kutu"><b>オフラインで使うには：</b>アプリをホーム画面に追加して、一度インターネットにつないだ状態で開いてください。見たカードはスマホに保存されます。すべての写真を先にダウンロードしておくなら：<a href="#/offline" style="color:var(--cu2)">オフライン用ダウンロード</a></div>';
    $app.innerHTML = h;
    document.getElementById("araf").onsubmit = function (e) { e.preventDefault(); F.q = document.getElementById("aq").value; F.sel = {}; F.kat = null; F.n = 40; location.hash = "#/search"; };
  }
  function kategori(slug) {
    var k = KAT[slug]; if (!k) return ana();
    if (F.kat !== slug) { F = { q: "", sel: {}, kat: slug, n: 40 }; }
    function r() { $app.innerHTML = listeHTML(BYKAT[slug], k.ad, pk(BYKAT[slug].length) + " · 絞り込みは組み合わせできます"); listeBagla(r); }
    r();
  }
  function ara() {
    if (F.kat) { F = { q: F.q, sel: {}, kat: null, n: 40 }; }
    function r() { $app.innerHTML = listeHTML(PD.kartlar, "すべてのカード", "1200枚のポーズカードから検索・絞り込み"); listeBagla(r); }
    r();
  }
  function favoriler() {
    F = { q: "", sel: {}, kat: "__fav", n: 400 };
    var l = FAV.map(function (id) { return BYID[id]; }).filter(Boolean);
    if (!l.length) { $app.innerHTML = '<h1>お気に入り</h1><p class="alt">お気に入りはまだありません。カードの ♥ をタップすると、ここに集まります。</p>'; return; }
    function r() { $app.innerHTML = listeHTML(l, "お気に入り", kk(l.length)); listeBagla(r); }
    r();
  }
  function kart(id) {
    var c = BYID[id]; if (!c) return ana();
    var kk = BYKAT[c.k], j = kk.indexOf(c), on = kk[j - 1], son = kk[j + 1];
    var h = '<div class="kart"><div><div class="foto">' + foto(c) + '<div class="sil"><img alt="" src="' + sil(c.id) + '" onerror="this.parentNode.remove()"></div></div></div><div style="display:grid;gap:12px">';
    h += '<div><a class="etk" href="#/k/' + c.k + '">' + esc(KAT[c.k].ad) + " · #" + c.id.split("-")[1] + " · " + esc(c.sv) + "</a><h1>" + esc(c.ad) + "</h1></div>";
    h += '<div class="soyle"><small>こう言って</small>「' + esc(c.so) + "」</div>";
    h += '<div class="ipucu"><small>キレイに見せるコツ</small>' + esc(c.ip) + "</div>";
    h += '<div class="vary"><small>バリエーション</small><div class="chips">' + c.va.map(function (v) { return "<span>" + esc(v) + "</span>"; }).join("") + "</div></div>";
    h += '<div class="etiketler">' + [c.kd, c.du, c.me, c.sv, c.ki].map(function (v) { return "<span>" + esc(v) + "</span>"; }).join("") + "</div>";
    h += '<div class="dugmeler"><button class="btn' + (isFav(c.id) ? " on" : "") + '" id="bfav">♥ お気に入り</button><button class="btn" id="bek">+ 撮影に追加</button><a class="btn ana" href="#/model/' + c.id + '">⛶ モデル表示</a></div>';
    h += '<div class="gezin">' + (on ? '<a href="#/card/' + on.id + '">‹ ' + esc(on.ad) + "</a>" : "<span></span>") + (son ? '<a href="#/card/' + son.id + '">' + esc(son.ad) + " ›</a>" : "") + "</div></div></div>";
    $app.innerHTML = h;
    document.getElementById("bfav").onclick = function () { var x = favToggle(c.id); this.classList.toggle("on", x); toast(x ? "お気に入りに追加しました" : "お気に入りから削除しました"); };
    document.getElementById("bek").onclick = function () { cekimeEkle(c.id); };
    kaydir(on, son);
  }
  function kaydir(on, son) {
    var x0 = null, y0 = null;
    $app.ontouchstart = function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; };
    $app.ontouchend = function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) { var t = dx < 0 ? son : on; if (t) location.hash = "#/card/" + t.id; }
    };
  }
  function musteri(id) {
    var c = BYID[id]; if (!c) return ana();
    var d = document.createElement("div"); d.className = "musteri";
    d.innerHTML = '<img src="' + img(c.id) + '" alt=""><button class="kapat">✕</button><button class="dondur">シルエットを表示</button>';
    document.body.appendChild(d);
    var s = false; d.querySelector(".dondur").onclick = function () { s = !s; d.querySelector("img").src = s ? sil(c.id) : img(c.id); d.style.background = s ? "#F8F2E6" : "#000"; this.textContent = s ? "写真を表示" : "シルエットを表示"; };
    d.querySelector(".kapat").onclick = function () { d.remove(); history.back(); };
    try { if (d.requestFullscreen) d.requestFullscreen().catch(function () {}); } catch (e) {}
    window.addEventListener("hashchange", function x() { d.remove(); try { document.exitFullscreen && document.fullscreenElement && document.exitFullscreen(); } catch (e) {} window.removeEventListener("hashchange", x); });
  }

  // ---------- 撮影モード ----------
  function cekimeEkle(id) {
    var s = document.createElement("div"); s.className = "sec";
    var h = '<div class="ic"><h3>どの撮影に追加しますか？</h3>';
    SEQ.forEach(function (q, i) { h += '<button class="s" data-i="' + i + '">' + esc(q.ad) + " <small>（" + pz(q.k.length) + "）</small></button>"; });
    h += '<button class="s" data-i="yeni">+ 新しい撮影</button></div>';
    s.innerHTML = h; document.body.appendChild(s);
    s.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) { if (e.target === s) s.remove(); return; }
      var i = b.dataset.i;
      if (i === "yeni") { var ad = prompt("撮影の名前（例：美咲さん & 健太さん — 湘南）"); if (!ad) return; SEQ.push({ ad: ad, k: [id] }); }
      else SEQ[+i].k.push(id);
      yaz("pc_seq", SEQ); s.remove(); toast("撮影に追加しました");
    };
  }
  function cekim() {
    var h = '<h1>撮影モード</h1><p class="alt">撮影前にポーズの順番を組んでおけば、本番では1ステップずつ進めるだけです。</p>';
    h += '<h2>あなたの撮影</h2>';
    if (!SEQ.length) h += '<p class="alt">自分の撮影はまだありません。カードの「+ 撮影に追加」をタップするか、下のそのまま使える撮影シナリオをコピーしてください。</p>';
    h += '<div class="liste">' + SEQ.map(function (q, i) {
      return '<a class="akis" href="#/session/s' + i + '"><div><b>' + esc(q.ad) + "</b><small>" + pz(q.k.length) + '</small></div><span class="ok">›</span></a>';
    }).join("") + "</div>";
    h += '<button class="btn" id="yeni" style="margin-top:8px;width:100%">+ 空の撮影を新規作成</button>';
    h += '<h2>そのまま使える撮影シナリオ <small class="alt">（特典3）</small></h2><div class="liste">' + PD.akislar.map(function (a, i) {
      return '<a class="akis" href="#/session/h' + i + '"><div><b>' + esc(a.ad) + "</b><small>" + pz(a.kartlar.length) + " · " + esc(a.sure || "") + '</small></div><span class="ok">›</span></a>';
    }).join("") + "</div>";
    $app.innerHTML = h;
    document.getElementById("yeni").onclick = function () { var ad = prompt("撮影の名前"); if (!ad) return; SEQ.push({ ad: ad, k: [] }); yaz("pc_seq", SEQ); cekim(); };
  }
  function seqAl(key) {
    if (key[0] === "h") { var a = PD.akislar[+key.slice(1)]; return a && { ad: a.ad, k: a.kartlar, hazir: true, not: a.aciklama, asamalar: a.asamalar }; }
    var q = SEQ[+key.slice(1)]; return q && { ad: q.ad, k: q.k, hazir: false, ref: q };
  }
  function cekimDetay(key) {
    var q = seqAl(key); if (!q) return cekim();
    var h = '<a class="etk" href="#/session">‹ 撮影モード</a><h1>' + esc(q.ad) + '</h1><p class="alt">' + pz(q.k.length) + (q.not ? " · " + esc(q.not) : "") + "</p>";
    h += '<a class="btn ana" style="margin:12px 0" href="#/play/' + key + '/0">▶ 撮影を開始</a>';
    h += '<div class="liste">' + q.k.map(function (id, i) {
      var c = BYID[id]; if (!c) return "";
      return '<div class="satir"><img src="' + img(id) + '" onerror="this.className=\'bos\';this.removeAttribute(\'src\')"><a class="ad" href="#/card/' + id + '"><b>' + (i + 1) + ". " + esc(c.ad) + "</b><small>" + id + " · " + esc(c.kd) + "</small></a>" +
        (q.hazir ? "" : '<div class="k"><button data-a="u" data-i="' + i + '">↑</button><button data-a="d" data-i="' + i + '">↓</button><button data-a="x" data-i="' + i + '">✕</button></div>') + "</div>";
    }).join("") + "</div>";
    h += q.hazir ? '<button class="btn" id="kopya" style="margin-top:10px;width:100%">コピーして編集</button>' : '<button class="btn" id="sil" style="margin-top:10px;width:100%;color:#ff8b8b">この撮影を削除</button>';
    $app.innerHTML = h;
    $app.querySelectorAll("[data-a]").forEach(function (b) {
      b.onclick = function () {
        var i = +b.dataset.i, k = q.ref.k;
        if (b.dataset.a === "x") k.splice(i, 1);
        if (b.dataset.a === "u" && i > 0) k.splice(i - 1, 0, k.splice(i, 1)[0]);
        if (b.dataset.a === "d" && i < k.length - 1) k.splice(i + 1, 0, k.splice(i, 1)[0]);
        yaz("pc_seq", SEQ); cekimDetay(key);
      };
    });
    var kp = document.getElementById("kopya"); if (kp) kp.onclick = function () { SEQ.push({ ad: q.ad, k: q.k.slice() }); yaz("pc_seq", SEQ); location.hash = "#/session/s" + (SEQ.length - 1); toast("コピーしました"); };
    var sl = document.getElementById("sil"); if (sl) sl.onclick = function () { if (confirm("本当に削除しますか？")) { SEQ.splice(+key.slice(1), 1); yaz("pc_seq", SEQ); location.hash = "#/session"; } };
  }
  function oynat(key, n) {
    var q = seqAl(key); if (!q || !q.k.length) return cekim(); n = Math.max(0, Math.min(+n || 0, q.k.length - 1));
    var c = BYID[q.k[n]];
    var h = '<div class="oynat"><div class="ilerleme"><a class="etk" href="#/session/' + key + '">✕ ' + esc(q.ad) + '</a><span class="sayi">ポーズ ' + (n + 1) + " <small>/ " + q.k.length + "</small></span></div>";
    h += '<div class="bar"><i style="width:' + ((n + 1) / q.k.length * 100) + '%"></i></div>';
    h += '<div class="kart"><div class="foto">' + foto(c) + '<div class="sil"><img alt="" src="' + sil(c.id) + '" onerror="this.parentNode.remove()"></div></div><div style="display:grid;gap:10px"><h1>' + esc(c.ad) + '</h1><div class="soyle"><small>こう言って</small>「' + esc(c.so) + '」</div><div class="ipucu"><small>キレイに見せるコツ</small>' + esc(c.ip) + "</div>" +
      '<a class="btn" href="#/model/' + c.id + '">⛶ モデル表示</a></div></div>';
    h += '<div class="alt-bar"><a class="btn" href="#/play/' + key + "/" + Math.max(0, n - 1) + '">‹ 前へ</a>' + (n < q.k.length - 1 ? '<a class="btn ana" href="#/play/' + key + "/" + (n + 1) + '">次へ ›</a>' : '<a class="btn ana" href="#/session/' + key + '">✓ 完了</a>') + "</div></div>";
    $app.innerHTML = h;
    kaydir(n > 0 ? { id: null } : null, null);
    var x0 = null;
    $app.ontouchstart = function (e) { x0 = e.touches[0].clientX; };
    $app.ontouchend = function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 70) location.hash = "#/play/" + key + "/" + (dx < 0 ? Math.min(n + 1, q.k.length - 1) : Math.max(n - 1, 0)); };
    if (q.k[n + 1]) { var pre = new Image(); pre.src = img(q.k[n + 1]); }
  }

  // ---------- ポーズ指示 & 特典 ----------
  function komutlar() {
    var K = PD.komut, h = '<a class="etk" href="#/bonus">‹ 特典</a><h1>「こう言って」台本</h1><p class="alt">300のポーズ指示 · ' + esc(K.giris) + "</p>";
    h += '<div class="ara"><input id="kq" type="search" placeholder="ポーズ指示を検索：笑顔、手、子ども…"></div><div id="kl"></div>';
    $app.innerHTML = h;
    function r(q) {
      q = norm(q || ""); var n = 0;
      document.getElementById("kl").innerHTML = K.bolumler.map(function (b) {
        var l = b.komutlar.filter(function (k) { return !q || norm(k.c + " " + (k.not || "")).indexOf(q) >= 0; }); n += l.length; if (!l.length) return "";
        return '<div class="bolum-k"><h2>' + esc(b.baslik) + ' <small class="alt">(' + b.komutlar.length + ")</small></h2><p class=\"alt\" style=\"margin:-6px 0 8px\">" + esc(b.aciklama) + "</p>" +
          l.map(function (k) { return '<div class="kmt">「' + esc(k.c) + "」" + (k.not ? "<small>" + esc(k.not) + "</small>" : "") + "</div>"; }).join("") + "</div>";
      }).join("") || '<p class="alt">見つかりませんでした。</p>';
    }
    r(); document.getElementById("kq").oninput = function () { r(this.value); };
  }
  function bonuslar() {
    var h = "<h1>特典 & プレゼント</h1><p class=\"alt\">すべてプレミアムに含まれています。PDFはスマホにダウンロードして、オフラインでも使えます。</p><h2>はじめに</h2>";
    h += '<a class="bonus" href="pdf/' + PD.basla + '" target="_blank"><span class="no">▶</span><div><b>まずはここから</b><small>2ページのクイックスタートガイド</small></div></a>';
    h += '<a class="bonus" href="pdf/' + PD.dizin + '" target="_blank"><span class="no">≡</span><div><b>全目次</b><small>1200枚すべてのカードをカテゴリー別に</small></div></a>';
    h += "<h2>限定特典8つ</h2>" + PD.bonuslar.filter(function (b) { return b.tur === "Bonus"; }).map(bonusHTML).join("");
    h += "<h2>プレゼント3つ</h2>" + PD.bonuslar.filter(function (b) { return b.tur === "Ajandek"; }).map(bonusHTML).join("");
    h += "<h2>カテゴリー別PDF（15）</h2>" + PD.kats.map(function (k, i) { return '<a class="bonus" href="pdf/' + k.pdf + '" target="_blank"><span class="no">' + (i + 1) + "</span><div><b>" + esc(k.ad) + "</b><small>" + pk(BYKAT[k.slug].length) + " · PDF</small></div></a>"; }).join("");
    $app.innerHTML = h;
  }
  function bonusHTML(b) {
    var href = b.ic ? "#/" + b.ic : (b.dosya ? "pdf/" + b.dosya : "#");
    return '<a class="bonus" href="' + href + '"' + (b.ic ? "" : ' target="_blank"') + '><span class="no">' + esc(b.no) + "</span><div><b>" + esc(b.ad) + "</b><small>" + esc(b.alt) + "</small></div></a>" +
      (b.ekler || []).map(function (e) { return '<a class="bonus" style="margin-left:24px" href="pdf/' + e.dosya + '" target="_blank"><span class="no" style="background:var(--bg3);color:var(--cu2)">↳</span><div><b>' + esc(e.ad) + "</b><small>" + esc(e.alt || "") + "</small></div></a>"; }).join("");
  }

  // ---------- offline ----------
  function ayarlar() {
    var h = "<h1>オフライン用ダウンロード</h1><p class=\"alt\">撮影場所にネット環境がなくても、すべての写真をスマホに入れておけます。Wi-Fiにつないだ状態でカテゴリーをタップしてください。</p>";
    h += '<div class="liste" style="margin-top:12px">' + PD.kats.map(function (k) {
      return '<button class="akis" data-k="' + k.slug + '"><div style="text-align:left"><b>' + esc(k.ad) + "</b><small>" + kk(BYKAT[k.slug].length) + '</small></div><span class="ok" id="d_' + k.slug + '">↓</span></button>';
    }).join("") + '</div><button class="btn ana" id="hepsi" style="margin-top:12px;width:100%">すべてダウンロード（1200枚）</button>';
    $app.innerHTML = h;
    function indir(slug) {
      if (!("caches" in window)) { toast("お使いのブラウザは対応していません"); return Promise.resolve(); }
      var el = document.getElementById("d_" + slug), l = BYKAT[slug], i = 0, ok = 0;
      return caches.open("pc-img-v1").then(function (cache) {
        function next() {
          if (i >= l.length) { el.textContent = "✓"; return; }
          var id = l[i++], urls = [img(id), sil(id)];
          return Promise.all(urls.map(function (u) { return cache.match(u).then(function (m) { return m || fetch(u).then(function (r) { if (r.ok) return cache.put(u, r); }).catch(function () {}); }); }))
            .then(function () { ok++; el.textContent = Math.round(ok / l.length * 100) + "%"; return next(); });
        }
        return next();
      });
    }
    $app.querySelectorAll("[data-k]").forEach(function (b) { b.onclick = function () { indir(b.dataset.k).then(function () { toast("ダウンロードしました"); }); }; });
    document.getElementById("hepsi").onclick = function () {
      var p = Promise.resolve(); PD.kats.forEach(function (k) { p = p.then(function () { return indir(k.slug); }); }); p.then(function () { toast("1200枚をダウンロードしました ✓"); });
    };
  }

  // ---------- ルーティング ----------
  function yol() {
    var p = (location.hash || "#/").slice(2).split("/");
    window.scrollTo(0, 0); $app.ontouchstart = $app.ontouchend = null;
    switch (p[0]) {
      case "k": return kategori(p[1]);
      case "search": return ara();
      case "card": return kart(p[1]);
      case "model": kart(p[1]); return musteri(p[1]);
      case "fav": return favoriler();
      case "session": return p[1] ? cekimDetay(p[1]) : cekim();
      case "play": return oynat(p[1], p[2]);
      case "cues": return komutlar();
      case "bonus": return bonuslar();
      case "offline": return ayarlar();
      default: return ana();
    }
  }
  window.addEventListener("hashchange", yol); yol();
  if ("serviceWorker" in navigator && location.protocol.indexOf("http") === 0) navigator.serviceWorker.register("sw.js").catch(function () {});
})();
