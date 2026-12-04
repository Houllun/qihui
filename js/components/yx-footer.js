/* <yx-footer message="…"> — 极简页脚
   默认只有一行：左版权、右回到顶部。
   传入 message 属性时，才在上方居中显示一句寄语（目前仅 game.html 使用）。 */
(function () {
  if (customElements.get("yx-footer")) return;

  class YxFooter extends HTMLElement {
    connectedCallback() {
      if (this._built) return;
      this._built = true;

      var site = YX.site;
      var message = (this.getAttribute("message") || "").trim();

      this.innerHTML =
        '<footer class="footer' + (message ? " footer--message" : "") + '">' +
          '<div class="wrap">' +
            (message ? '<p class="footer-message footer-message--breathe">' + YX.esc(message) + "</p>" : "") +
            '<div class="footer-bottom">' +
              "<span>© 2026 " + YX.esc(site.author) + "</span>" +
              '<a href="#top">回到顶部 ↑</a>' +
            "</div>" +
          "</div>" +
        "</footer>";
    }
  }

  customElements.define("yx-footer", YxFooter);
})();
