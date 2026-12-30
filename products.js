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
