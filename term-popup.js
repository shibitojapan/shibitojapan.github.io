// 用語ポップアップ共通部品（2027-01-01 本実装）
// 使い方: ページ末尾に terms-ja.js（英語ページは terms-en.js）と term-popup.js をこの順で読み込む。
// 静的な本文は公開前に inject-terms.py が手書きと同じ <a class="term" href="用語集#id">
// として書き込む（検索エンジンにも内部リンクとして見える）。この部品はそのタップを
// 飛ばさずポップアップにし、鑑定結果など後から入る本文には初出だけ点々下線（.term）を付け、
// タップしてもページ遷移せず、説明ポップアップが出る。用語集へはポップアップ内の
// リンクから飛ぶ。既存の手書き .term リンクも、この部品を読み込んだページでは
// 同じく飛ばずにポップアップになる（見た目は今までの表記のまま）。
// 誤爆防止: 初出のみ／長い語優先／英語は単語区切りのみ／
// 見出し・リンク・ボタン・ナビ・フッター・ヘッダー・用語集カード・販促ボックス・
// data-no-term の中は対象外。対象は main の中の p / li だけ。
// [data-term-scope] を付けた範囲は初出の数え直し単位になる（鑑定結果など）。
(function () {
  "use strict";
  var lang = (document.documentElement.lang || "ja").indexOf("en") === 0 ? "en" : "ja";
  var terms = (window.SJ_TERMS || []).map(function (t) {
    return {
      id: t.id, names: t.names || [], href: t.href, tip: t.tip,
      label: (t.names && t.names[0]) || t.kanji || t.id, kanji: t.kanji || ""
    };
  }).filter(function (t) { return t.names.length && t.tip; });
  var byId = {};
  terms.forEach(function (t) { byId[t.id] = t; });
  var flat = [];
  terms.forEach(function (t) { t.names.forEach(function (n) { flat.push({ name: n, term: t }); }); });
  flat.sort(function (a, b) { return b.name.length - a.name.length; });

  // 見た目は今までの .term（金色・点々下線）のまま。ここではボタン化の
  // リセットとポップアップの器だけを足す。色は既存の .term-tip と同じ。
  var style = document.createElement("style");
  style.textContent =
    "body.has-term-popup .term:hover::after,body.has-term-popup .term:focus-visible::after{content:none}" +
    "button.term-auto{background:none;border:0;padding:0;margin:0;font:inherit;cursor:pointer;text-align:inherit}" +
    ".term-pop{position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));" +
    "z-index:90;max-width:560px;margin:0 auto;max-height:min(55dvh,430px);display:flex;flex-direction:column;" +
    "background:#0f0b21;color:var(--paper,#f3ead2);border:1px solid var(--gold,#d4af37);border-radius:12px;" +
    "padding:12px 16px 14px;box-shadow:0 14px 34px rgba(0,0,0,.55);box-sizing:border-box}" +
    ".term-pop[hidden]{display:none}" +
    ".term-pop-head{display:flex;align-items:flex-start;gap:10px}" +
    ".term-pop-title{margin:2px 0 4px;font-weight:bold;color:var(--gold2,#e8c766);font-size:16px;line-height:1.5;flex:1;overflow-wrap:anywhere}" +
    ".term-pop-x{flex:none;min-height:36px;padding:4px 12px;background:none;border:1px solid rgba(212,175,55,.55);" +
    "border-radius:999px;color:var(--paper,#f3ead2);font:inherit;font-size:13px;cursor:pointer}" +
    ".term-pop-tip{margin:0 0 10px;font-size:14px;line-height:1.75;overflow-y:auto;overflow-wrap:anywhere;-webkit-overflow-scrolling:touch}" +
    ".term-pop-more{color:var(--gold2,#e8c766);font-size:14px}";
  document.head.appendChild(style);
  document.body.classList.add("has-term-popup");

  var SKIP = "a,button,h1,h2,h3,h4,h5,h6,nav,footer,header,script,style,code," +
    ".term,.glossary-term,.paid-funnel,.actions,[data-no-term]";
  var doneByScope = new WeakMap();
  var countByScope = new WeakMap();
  // 上限（SEO・読みやすさ）: 日本語は本文約250字に1件、英語は約120語に1件、
  // 1ページ最大12件・最低3件（鑑定結果など動的範囲は最大24件）。同じ語は初出のみ。
  function capFor(scope) {
    var el = scope === document ? document.querySelector("main") : scope;
    var text = el ? el.textContent : "";
    var n = lang === "en" ? (text.match(/[A-Za-z']+/g) || []).length
                          : text.replace(/\s/g, "").length;
    var per = lang === "en" ? 120 : 250;
    var max = scope === document ? 12 : 24;
    return Math.max(3, Math.min(max, Math.floor(n / per)));
  }
  function doneFor(scope) {
    if (!doneByScope.has(scope)) doneByScope.set(scope, {});
    return doneByScope.get(scope);
  }
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function findIn(text, done) {
    var best = null;
    for (var i = 0; i < flat.length; i++) {
      var f = flat[i];
      var idx = -1;
      if (/^[A-Za-z0-9]/.test(f.name)) {
        var m = new RegExp("\\b" + esc(f.name) + "\\b").exec(text);
        if (m) idx = m.index;
      } else {
        idx = text.indexOf(f.name);
      }
      if (idx < 0) continue;
      if (!best || idx < best.idx || (idx === best.idx && f.name.length > best.name.length)) {
        best = { idx: idx, name: f.name, term: f.term };
      }
    }
    return best;
  }
  var currentScope = document;
  function linkifyTextNode(node, done) {
    if ((countByScope.get(currentScope) || 0) >= capFor(currentScope)) return;
    var text = node.nodeValue, hit, plain = "";
    while (text && (countByScope.get(currentScope) || 0) < capFor(currentScope)
           && (hit = findIn(text, done))) {
      var head = text.slice(0, hit.idx + hit.name.length);
      if (done[hit.term.id]) {
        // 既出の用語は素の文字のまま。中の短い語も拾わないよう丸ごと飛ばす
        plain += head;
        text = text.slice(hit.idx + hit.name.length);
        continue;
      }
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "term term-auto";
      btn.textContent = hit.name;
      btn.setAttribute("data-term-id", hit.term.id);
      btn.setAttribute("aria-haspopup", "dialog");
      btn.setAttribute("aria-expanded", "false");
      done[hit.term.id] = true;
      countByScope.set(currentScope, (countByScope.get(currentScope) || 0) + 1);
      var before = document.createTextNode(plain + text.slice(0, hit.idx));
      var rest = document.createTextNode(text.slice(hit.idx + hit.name.length));
      node.parentNode.insertBefore(before, node);
      node.parentNode.insertBefore(btn, node);
      node.parentNode.insertBefore(rest, node);
      node.parentNode.removeChild(node);
      node = rest;
      text = rest.nodeValue;
      plain = "";
    }
    if (plain && node.parentNode) node.nodeValue = plain + text;
  }
  function apply(root) {
    var scopeEls = [document];
    root.querySelectorAll("[data-term-scope]").forEach(function (el) { scopeEls.push(el); });
    // 結果が作り直されて用語ボタンが消えた範囲は、初出を数え直す
    scopeEls.forEach(function (s) {
      var el = s === document ? document.body : s;
      if (el && !el.querySelector(".term-auto")) doneByScope.delete(s);
    });
    scopeEls.forEach(function (s) { countByScope.set(s, 0); });
    root.querySelectorAll("main a.term, main button.term-auto").forEach(function (a) {
      var scope = a.closest("[data-term-scope]") || document;
      countByScope.set(scope, (countByScope.get(scope) || 0) + 1);
    });
    root.querySelectorAll("main a.term").forEach(function (a) {
      var scope = a.closest("[data-term-scope]") || document;
      var done = doneFor(scope);
      var tid = a.getAttribute("data-term-id");
      if (tid) done[tid] = true;
      flat.forEach(function (f) {
        if (f.name === a.textContent.trim()) done[f.term.id] = true;
      });
    });
    root.querySelectorAll("main p, main li").forEach(function (el) {
      if (el.closest(SKIP)) return;
      var scope = el.closest("[data-term-scope]") || document;
      currentScope = scope;
      var done = doneFor(scope);
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) {
          return n.parentElement.closest(SKIP)
            ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
        }
      });
      var nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      nodes.forEach(function (n) { linkifyTextNode(n, done); });
    });
  }

  // ポップアップ（画面下に固定。説明が長くても中だけスクロールし、
  // 閉じるボタンと用語集リンクは常に見える。画面端の用語でもはみ出さない）
  var pop = document.createElement("div");
  pop.className = "term-pop";
  pop.hidden = true;
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-modal", "false");
  document.body.appendChild(pop);
  var openFor = null;
  function close(restoreFocus) {
    if (openFor) openFor.setAttribute("aria-expanded", "false");
    pop.hidden = true;
    var prev = openFor;
    openFor = null;
    if (restoreFocus && prev && prev.focus) prev.focus();
  }
  function open(el, title, tip, href) {
    var closeLabel = lang === "en" ? "× Close" : "× 閉じる";
    var more = lang === "en" ? "Read in the glossary →" : "用語集で詳しく読む →";
    pop.innerHTML =
      '<div class="term-pop-head"><p class="term-pop-title"></p>' +
      '<button type="button" class="term-pop-x"></button></div>' +
      '<p class="term-pop-tip"></p><a class="term-pop-more"></a>';
    pop.querySelector(".term-pop-title").textContent = title;
    var x = pop.querySelector(".term-pop-x");
    x.textContent = closeLabel;
    x.setAttribute("aria-label", lang === "en" ? "Close explanation" : "説明を閉じる");
    x.addEventListener("click", function () { close(true); });
    pop.querySelector(".term-pop-tip").textContent = tip;
    var m = pop.querySelector(".term-pop-more");
    m.href = href;
    m.textContent = more;
    pop.setAttribute("aria-label", title);
    if (openFor) openFor.setAttribute("aria-expanded", "false");
    pop.hidden = false;
    openFor = el;
    el.setAttribute("aria-expanded", "true");
  }
  document.addEventListener("click", function (e) {
    var auto = e.target.closest ? e.target.closest("button.term-auto") : null;
    if (auto) {
      if (openFor === auto) { close(false); return; }
      var t = byId[auto.getAttribute("data-term-id")];
      if (!t) return;
      var title = lang === "en" && t.kanji && auto.textContent.indexOf(t.kanji) < 0
        ? t.label + " (" + t.kanji + ")" : auto.textContent;
      open(auto, title, t.tip, t.href);
      return;
    }
    // 既存の手書き .term リンクも飛ばずにポップアップ（説明は data-tip、飛び先は href）
    var manual = e.target.closest ? e.target.closest("a.term") : null;
    if (manual && !manual.closest(".term-pop")) {
      e.preventDefault();
      if (openFor === manual) { close(false); return; }
      open(manual, manual.textContent,
        manual.getAttribute("data-tip") || manual.textContent,
        manual.getAttribute("href") || (lang === "en" ? "glossary-en.html" : "glossary.html"));
      return;
    }
    if (!e.target.closest || !e.target.closest(".term-pop")) close(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !pop.hidden) close(true);
  });

  apply(document);
  // 鑑定結果など、後から本文が入る範囲にも自動で付ける
  var main = document.querySelector("main");
  if (main && window.MutationObserver) {
    var queued = false;
    new MutationObserver(function () {
      if (queued) return;
      queued = true;
      setTimeout(function () { queued = false; apply(document); }, 30);
    }).observe(main, { childList: true, subtree: true });
  }
  window.SJTermPopup = { apply: function () { apply(document); }, close: close };

  // 確認画像用: ?term-demo=用語id でその用語のポップアップを開いた状態にする
  var demo = /[?&]term-demo=([^&]+)/.exec(location.search);
  if (demo) {
    var target = document.querySelector(
      '[data-term-id="' + decodeURIComponent(demo[1]) + '"]') ||
      document.querySelector("button.term-auto, a.term");
    if (target) target.click();
  }
})();
