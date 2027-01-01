// 商品価格の共通管理（1か所で直すと全ページの価格表示に反映される）
// 価格を変える時は、ここの数字だけを書き換えること。
// 注意: meta description / OGP / 構造化データ / 特商法ページ（日付入り表記）は
// 静的な文章のため対象外。価格改定時はそちらも合わせて直すこと。
window.SJ_PRODUCTS = {
  unmei: 3580,  // 超詳細・個別運命鑑定書
  reki: 2580,   // 年間開運バイオリズム暦
  aisho: 2980,  // あの人との相性完全版（近日公開）
  family: 4580  // 六親宮・家庭相性＆対処法（近日公開）
};
(function () {
  function fill() {
    document.querySelectorAll("[data-price]").forEach(function (el) {
      var v = window.SJ_PRODUCTS[el.getAttribute("data-price")];
      if (v != null) el.textContent = v.toLocaleString("en-US");
    });
    document.querySelectorAll(".buy-box[data-product]").forEach(function (box) {
      var v = window.SJ_PRODUCTS[box.getAttribute("data-product")];
      if (v != null) box.setAttribute("data-price", String(v));
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fill);
  } else {
    fill();
  }
})();

// ===== 見本PDFの保存（2026-12-30） =====
// iPhone Safariでは、PDFへの通常リンクや download 属性だけでは
// PDFが画面に表示されるだけで保存にならないことがある。そのため
// 見本PDFボタンは、PDFを受け取ってから共有シート（iPhoneは
// 「ファイルに保存」）またはダウンロードで保存する形にする。
// 有料結果のPDF保存（作成→保存の2段階）と同じ考え方で、受け取りに
// 時間がかかり共有シートを開けなかった時は、準備済みの状態で
// もう一度押してもらう（2回目はその場で保存先を選べる）。
(function () {
  var MSG = {
    ja: {
      preparing: "PDFを準備しております…",
      ready: "準備できました。もう一度ボタンを押すと保存先を選べます（iPhoneでは「ファイルに保存」を選ぶと「ファイル」アプリに入ります）。",
      saved: "保存の操作が終わりました。選んだ保存先（「ファイルに保存」なら「ファイル」アプリ）をご確認ください。",
      downloaded: "ダウンロードを開始しました。「ダウンロード」フォルダ（iPhoneは「ファイル」アプリのダウンロード）をご確認ください。",
      cancelled: "保存をキャンセルしました。もう一度ボタンを押すと保存できます。",
      failed: "PDFを準備できませんでした。少し時間を置いて、もう一度お試しくださいませ。"
    },
    en: {
      preparing: "Preparing the PDF…",
      ready: "Ready. Tap the button once more to choose where to save it (on iPhone, choose “Save to Files”).",
      saved: "Done. Please check the place you chose (the Files app if you chose “Save to Files”).",
      downloaded: "Download started. Please check your Downloads folder.",
      cancelled: "Saving was cancelled. Tap the button again to save.",
      failed: "The PDF could not be prepared. Please wait a moment and try again."
    },
    "zh-tw": {
      preparing: "正在準備PDF…",
      ready: "準備完成。請再按一次按鈕選擇保存位置（iPhone請選擇「儲存到檔案」）。",
      saved: "保存完成。請確認您選擇的保存位置（選擇「儲存到檔案」時在「檔案」App中）。",
      downloaded: "已開始下載。請確認「下載」資料夾。",
      cancelled: "已取消保存。再按一次按鈕即可保存。",
      failed: "PDF準備失敗。請稍候再試一次。"
    }
  };
  function msg() {
    var lang = (document.documentElement.lang || "ja").toLowerCase();
    if (lang.indexOf("zh") === 0) return MSG["zh-tw"];
    return MSG[lang] || MSG.ja;
  }
  function statusEl(btn) {
    var el = document.querySelector("[data-server-pdf-status]");
    if (!el) {
      el = document.createElement("p");
      el.className = "center sample-pdf-status";
      el.setAttribute("data-server-pdf-status", "");
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      btn.insertAdjacentElement("afterend", el);
    }
    return el;
  }
  function setStatus(btn, text) {
    statusEl(btn).textContent = text;
  }
  function saveFile(btn, file) {
    var m = msg();
    if (navigator.canShare && navigator.share && navigator.canShare({ files: [file] })) {
      return navigator.share({ files: [file] }).then(function () {
        setStatus(btn, m.saved);
      }).catch(function (err) {
        if (err && err.name === "AbortError") {
          setStatus(btn, m.cancelled);
          return;
        }
        if (err && err.name === "NotAllowedError") {
          // 受け取りに時間がかかり、押した操作の有効期限が切れた場合。
          // 準備済みなので、もう一度押せばその場で保存先を選べる。
          setStatus(btn, m.ready);
          return;
        }
        downloadFile(btn, file);
      });
    }
    downloadFile(btn, file);
    return Promise.resolve();
  }
  function downloadFile(btn, file) {
    var url = URL.createObjectURL(file);
    var a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 120000);
    setStatus(btn, msg().downloaded);
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(
      "a[data-server-pdf], a[data-pdf-download], #print-result");
    if (!btn) return;
    // 有料結果ページでは有料側の保存処理が受け持つため、ここでは触らない
    if (btn.id === "print-result" && typeof window.__SHIBITO_PDF_API__ === "function") return;
    var href = btn.getAttribute("href") || "sample-unmei.pdf";
    var name = btn.getAttribute("download") ||
      "紫微斗JAPAN_運命鑑定書_見本7枚.pdf";
    e.preventDefault();
    if (btn.__pdfFile) {
      saveFile(btn, btn.__pdfFile);
      return;
    }
    if (btn.__pdfPreparing) return;
    btn.__pdfPreparing = true;
    setStatus(btn, msg().preparing);
    fetch(href).then(function (r) {
      if (!r.ok) throw new Error("pdf " + r.status);
      return r.blob();
    }).then(function (blob) {
      return blob.slice(0, 5).text().then(function (head) {
        if (head !== "%PDF-") throw new Error("invalid pdf");
        btn.__pdfFile = new File([blob], name, { type: "application/pdf" });
        try {
          if (typeof gtag === "function")
            gtag("event", "sample_pdf_download", { file: href });
        } catch (err) {}
        return saveFile(btn, btn.__pdfFile);
      });
    }).catch(function () {
      setStatus(btn, msg().failed);
    }).finally(function () {
      btn.__pdfPreparing = false;
    });
  });
})();

// ===== 販売促進カードの購入ボタン（2026-12-31） =====
// 無料診断下のカードから直接購入できる。確認ダイアログ→Stripe決済は
// 有料案内ページの購入ボタンと同じ導線。価格は SJ_PRODUCTS を正とする。
document.addEventListener("click", function (e) {
  var btn = e.target.closest && e.target.closest(".buy-box[data-funnel] .buy-btn");
  if (!btn || btn.disabled) return;
  var box = btn.closest(".buy-box");
  var qty = Number(box.querySelector(".buy-qty").value);
  var unit = (window.SJ_PRODUCTS && window.SJ_PRODUCTS[box.dataset.product]) || Number(box.dataset.price);
  var total = unit * qty;
  if (!confirm(box.dataset.name + "を" + qty + "点、合計" + total.toLocaleString() + "円で購入いたします。\n決済画面へ進みます。よろしいですか？")) return;
  btn.disabled = true; btn.textContent = "決済画面へ進んでおります…";
  fetch("https://shibitojapan-api.shibitojapan.workers.dev/api/checkout", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ product: box.dataset.product, quantity: qty, token: (location.pathname.endsWith("/hub.html") ? (new URLSearchParams(location.search).get("token") || sessionStorage.getItem("shibito-hub-auth") || undefined) : undefined) }) })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { location.href = d.url; })
    .catch(function () { btn.disabled = false; btn.textContent = "購入する"; var m = box.querySelector(".buy-msg"); m.hidden = false; m.textContent = "申し訳ございません。決済画面を開けませんでした。もう一度お試しください。"; });
});
