/* <yx-search> — 全屏搜索（/ 或 Ctrl+K 打开） */
(function () {
  if (customElements.get("yx-search")) return;

  class YxSearch extends HTMLElement {
    connectedCallback() {
      if (this._built) return;
      this._built = true;

      var self = this;
      var panel = document.createElement("div");
      panel.className = "search-panel";
      panel.dataset.open = "false";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-modal", "true");
      panel.setAttribute("aria-label", "站内搜索");
      panel.innerHTML =
        '<div class="search-inner">' +
          '<div class="search-field">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16.2 16.2L21 21"/></svg>' +
            '<input type="search" placeholder="搜标题、标签或正文…" aria-label="搜索关键词" autocomplete="off">' +
            '<button class="search-close" type="button">ESC</button>' +
          "</div>" +
          '<p class="search-hint">回车打开第一条结果 · Esc 关闭</p>' +
          '<ul class="search-results"></ul>' +
        "</div>";
      document.body.appendChild(panel);

      this._panel = panel;
      this._input = panel.querySelector("input");
      this._list = panel.querySelector(".search-results");

      this._render = function (q) {
        var hits = YX.search(q);
        if (!q.trim()) {
          self._list.innerHTML = "";
          return;
        }
        if (!hits.length) {
          self._list.innerHTML = '<li class="search-empty">没有找到相关文章。</li>';
          return;
        }
        self._list.innerHTML = hits.map(function (p) {
          return '<li><a href="' + YX.postUrl(p) + '">' +
            "<h3>" + YX.esc(p.title) + "</h3>" +
            '<span class="m">' + YX.dateDot(p.date) + " · " + YX.esc(p.category) + "</span>" +
            '<span class="c">' + YX.esc(p.excerpt) + "</span>" +
            "</a></li>";
        }).join("");
      };

      this._open = function () {
        panel.dataset.open = "true";
        document.body.style.overflow = "hidden";
        setTimeout(function () { self._input.focus(); }, 40);
        self._render(self._input.value);
      };
      this._close = function () {
        panel.dataset.open = "false";
        document.body.style.overflow = "";
      };

      this._onOpen = function () { self._open(); };
      document.addEventListener("yx:search-open", this._onOpen);

      this._input.addEventListener("input", function () { self._render(self._input.value); });
      panel.querySelector(".search-close").addEventListener("click", this._close);
      panel.addEventListener("click", function (e) {
        if (e.target === panel) self._close();
      });

      this._onKey = function (e) {
        if (panel.dataset.open !== "true") return;
        if (e.key === "Escape") { self._close(); return; }
        if (e.key === "Enter") {
          var first = self._list.querySelector("a");
          if (first) window.location.href = first.getAttribute("href");
        }
      };
      document.addEventListener("keydown", this._onKey);

      this._onNavKey = function (e) {
        var tag = (e.target && e.target.tagName) || "";
        var typing = tag === "INPUT" || tag === "TEXTAREA";
        if (!typing && (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k"))) {
          e.preventDefault();
          self._open();
        }
      };
      document.addEventListener("keydown", this._onNavKey);
    }
  }

  customElements.define("yx-search", YxSearch);
})();
