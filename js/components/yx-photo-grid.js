/* <yx-photo-grid limit="4"> — 影像栅格 + 灯箱（← → Esc） */
(function () {
  if (customElements.get("yx-photo-grid")) return;

  var uid = 0;

  class YxPhotoGrid extends HTMLElement {
    connectedCallback() {
      if (this._built) return;
      this._built = true;

      var source = this.getAttribute("source") || "photos";
      var layout = this.getAttribute("layout") || "";
      var pool = source === "game" ? (YX.gameShots || []) : YX.photos;
      var limit = parseInt(this.getAttribute("limit") || "0", 10);
      var items = pool.slice(0, limit > 0 ? limit : pool.length);
      this._items = items;
      var self = this;

      this.innerHTML = '<div class="photo-grid' + (layout === "roster" ? " photo-grid--roster" : "") + '">' + items.map(function (p, i) {
        var label = (p.name ? p.name + " · " : "") + p.caption;
        return '<button class="photo-tile" type="button" data-i="' + i + '" aria-label="查看：' + YX.esc(label) + '">' +
          '<img src="' + YX.esc(p.thumb) + '" alt="' + YX.esc(p.alt) + '" loading="lazy"' +
          (p.pos ? ' style="object-position:' + YX.esc(p.pos) + '"' : "") + ">" +
          '<span class="photo-cap">' + (p.name ? "<b>" + YX.esc(p.name) + "</b>" : "") + YX.esc(p.caption) + "</span>" +
        "</button>";
      }).join("") + "</div>";

      var box = document.createElement("div");
      box.className = "lightbox";
      box.id = "yx-lightbox-" + (++uid);
      box.dataset.open = "false";
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      box.innerHTML =
        '<span class="lightbox-count"></span>' +
        '<button class="lb-btn lb-close" type="button" aria-label="关闭">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '<button class="lb-btn lb-prev" type="button" aria-label="上一张">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
        '<button class="lb-btn lb-next" type="button" aria-label="下一张">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
        '<img alt="">' +
        '<p class="lightbox-cap"></p>';
      document.body.appendChild(box);
      this._box = box;

      this._img = box.querySelector("img");
      this._cap = box.querySelector(".lightbox-cap");
      this._count = box.querySelector(".lightbox-count");

      this._show = function (i) {
        var n = self._items.length;
        self._index = ((i % n) + n) % n;
        var p = self._items[self._index];
        self._img.src = p.src;
        self._img.alt = p.alt;
        self._cap.textContent = (p.name ? p.name + " · " : "") + p.caption +
          (p.date ? " · " + YX.dateDot(p.date) : "");
        self._count.textContent = String(self._index + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0");
      };
      this._open = function (i) {
        self._show(i);
        box.dataset.open = "true";
        document.body.style.overflow = "hidden";
      };
      this._close = function () {
        box.dataset.open = "false";
        document.body.style.overflow = "";
      };

      this.addEventListener("click", function (e) {
        var tile = e.target.closest(".photo-tile");
        if (tile) self._open(parseInt(tile.dataset.i, 10));
      });
      box.querySelector(".lb-close").addEventListener("click", this._close);
      box.querySelector(".lb-prev").addEventListener("click", function () { self._show(self._index - 1); });
      box.querySelector(".lb-next").addEventListener("click", function () { self._show(self._index + 1); });
      box.addEventListener("click", function (e) { if (e.target === box) self._close(); });

      this._onKey = function (e) {
        if (box.dataset.open !== "true") return;
        if (e.key === "Escape") self._close();
        if (e.key === "ArrowLeft") self._show(self._index - 1);
        if (e.key === "ArrowRight") self._show(self._index + 1);
      };
      document.addEventListener("keydown", this._onKey);
    }

    disconnectedCallback() {
      document.removeEventListener("keydown", this._onKey);
      if (this._box && this._box.parentNode) this._box.parentNode.removeChild(this._box);
    }
  }

  customElements.define("yx-photo-grid", YxPhotoGrid);
})();
