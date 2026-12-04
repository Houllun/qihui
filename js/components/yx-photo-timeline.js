/* <yx-photo-timeline> — 影像时间线：左右交替、尺寸递减、点击看大图
   照片多了分段加载：一次 12 张，底部「看更早的照片」；跨年时顶部给年份筛选 */
(function () {
  if (customElements.get("yx-photo-timeline")) return;

  var BATCH = 12;
  var uid = 0;

  class YxPhotoTimeline extends HTMLElement {
    connectedCallback() {
      if (this._built) return;
      this._built = true;

      var pool = (YX.photos || []).slice();
      pool.sort(function (a, b) { return String(b.date || "").localeCompare(String(a.date || "")); });
      this._items = pool;

      this._years = [];
      pool.forEach(function (p) {
        var y = String(p.date || "").slice(0, 4);
        if (y && this._years.indexOf(y) < 0) this._years.push(y);
      }, this);

      this._year = "";          // 空 = 全部
      this._limit = BATCH;

      this._paint();
      this._bindOnce();
    }

    /* ── 渲染：年份条 + 时间线 + 底部按钮 ── */
    _paint() {
      var self = this;
      var pool = this._items.filter(function (p) {
        return !self._year || String(p.date || "").indexOf(self._year) === 0;
      });
      var shown = pool.slice(0, this._limit);
      var rest = pool.length - shown.length;

      var rows = shown.map(function (p) {
        var i = self._items.indexOf(p);
        var w = Math.max(58, 100 - i * 4.5).toFixed(1) + "%";
        var right = i % 2 === 1;
        var dateSide = right ? "l" : "r";
        return '<div class="tl-row" style="--w:' + w + '">' +
            '<div class="tl-axis">' +
              '<span class="tl-dot"></span>' +
              '<span class="tl-date ' + dateSide + '">' + YX.esc(YX.dateDot(p.date)) + '</span>' +
            '</div>' +
            '<div class="tl-side' + (right ? ' r' : '') + '">' +
              '<figure class="tl-card">' +
                '<button class="tl-media" type="button" data-i="' + i + '" aria-label="查看大图：' + YX.esc(p.caption || "") + '">' +
                  '<img src="' + YX.esc(p.thumb || p.src) + '" alt="' + YX.esc(p.alt || "") + '"' +
                  ' width="486" height="364" loading="lazy" decoding="async">' +
                '</button>' +
                '<figcaption class="tl-cap">' +
                  '<h3>' + YX.esc(p.caption || "") + '</h3>' +
                  '<p>' + YX.esc(YX.dateDot(p.date) + " · " + (p.alt || "")) + '</p>' +
                '</figcaption>' +
              '</figure>' +
            '</div>' +
          '</div>';
      }).join("");

      var yearsBar = this._years.length > 1
        ? '<div class="tl-years" role="group" aria-label="按年份筛选">' +
            '<button class="tl-year' + (this._year ? "" : " is-on") + '" type="button" data-year="">全部 ' + this._items.length + '</button>' +
            this._years.map(function (y) {
              var n = self._items.filter(function (p) { return String(p.date || "").indexOf(y) === 0; }).length;
              return '<button class="tl-year' + (self._year === y ? " is-on" : "") + '" type="button" data-year="' + y + '">' +
                y + " " + n + '</button>';
            }).join("") +
          '</div>'
        : "";

      var foot = rest > 0
        ? '<div class="tl-foot"><button class="tl-more" type="button">看更早的照片 · 还有 ' + rest + ' 张</button></div>'
        : (pool.length > BATCH ? '<p class="tl-end">已经是最早的一张了。</p>' : "");

      this.innerHTML = yearsBar +
        '<div class="tl">' +
          '<div class="tl-spine"><i></i></div>' +
          '<div class="tl-rows">' + rows + '</div>' +
        '</div>' + foot;

      this._rows = Array.prototype.slice.call(this.querySelectorAll(".tl-rows .tl-row"));
      this._setGaps();
      Array.prototype.forEach.call(this.querySelectorAll(".tl-media img"), function (img) {
        img.addEventListener("load", self._setGaps);
      });
      setTimeout(this._setGaps, 400);
      this._update();
    }

    /* ── 行距：后一张从前一张下沿往下排，留 18–34px ── */
    _setGaps() {
      var rows = this._rows || [];
      rows.forEach(function (r, i) {
        var m = r.querySelector(".tl-media");
        var ph = m ? m.getBoundingClientRect().height : 0;
        r.style.marginBottom = (i === rows.length - 1) ? "0px"
          : Math.round(Math.min(34, Math.max(18, ph * 0.16))) + "px";
      });
    }

    /* ── 滚动到中间时轻轻放大 ── */
    _update() {
      var rows = this._rows || [];
      var vh = window.innerHeight, mid = vh * 0.5, span = vh * 0.92;
      rows.forEach(function (r) {
        var b = r.getBoundingClientRect();
        var s = Math.max(0, Math.min(1, 1 - Math.abs(b.top + b.height / 2 - mid) / span));
        r.style.setProperty("--s", s.toFixed(3));
        r.classList.toggle("near", s > 0.55);
      });
      var tl = this.querySelector(".tl"), sp = tl && tl.querySelector(".tl-spine i");
      if (sp) {
        var box = tl.getBoundingClientRect();
        var prog = Math.max(0, Math.min(1, (vh * 0.55 - box.top) / box.height));
        sp.style.transform = "scaleY(" + prog.toFixed(3) + ")";
      }
    }

    _bindOnce() {
      var self = this;
      var ticking = false;
      this._onScroll = function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () { self._update(); ticking = false; });
      };
      window.addEventListener("scroll", this._onScroll, { passive: true });
      window.addEventListener("resize", this._onScroll);
      window.addEventListener("resize", function () { self._setGaps(); });

      /* ── 灯箱 ── */
      var box = document.createElement("div");
      box.className = "lightbox";
      box.id = "yx-timeline-box-" + (++uid);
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
        '<img alt=""><p class="lightbox-cap"></p>';
      document.body.appendChild(box);
      this._box = box;

      var boxImg = box.querySelector("img"),
          boxCap = box.querySelector(".lightbox-cap"),
          boxCount = box.querySelector(".lightbox-count"),
          index = 0;

      function show(i) {
        var n = self._items.length;
        index = ((i % n) + n) % n;
        var p = self._items[index];
        boxImg.src = p.src;
        boxImg.alt = p.alt || "";
        boxCap.textContent = p.caption + (p.date ? " · " + YX.dateDot(p.date) : "");
        boxCount.textContent = String(index + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0");
      }
      this._show = show;
      function openBox(i) { show(i); box.dataset.open = "true"; document.body.style.overflow = "hidden"; }
      function closeBox() { box.dataset.open = "false"; document.body.style.overflow = ""; }
      this._closeBox = closeBox;

      /* ── 点击：看图 / 加载更多 / 切年份 ── */
      this.addEventListener("click", function (e) {
        var media = e.target.closest(".tl-media");
        if (media) { openBox(parseInt(media.dataset.i, 10)); return; }

        var more = e.target.closest(".tl-more");
        if (more) { self._limit += BATCH; self._paint(); return; }

        var chip = e.target.closest(".tl-year");
        if (chip) {
          self._year = chip.dataset.year || "";
          self._limit = BATCH;
          self._paint();
          var top = self.getBoundingClientRect().top + window.pageYOffset - 90;
          window.scrollTo({ top: top, behavior: "smooth" });
        }
      });

      box.querySelector(".lb-close").addEventListener("click", closeBox);
      box.querySelector(".lb-prev").addEventListener("click", function () { show(index - 1); });
      box.querySelector(".lb-next").addEventListener("click", function () { show(index + 1); });
      box.addEventListener("click", function (e) { if (e.target === box) closeBox(); });

      this._onKey = function (e) {
        if (box.dataset.open !== "true") return;
        if (e.key === "Escape") closeBox();
        if (e.key === "ArrowLeft") show(index - 1);
        if (e.key === "ArrowRight") show(index + 1);
      };
      document.addEventListener("keydown", this._onKey);
    }

    disconnectedCallback() {
      document.removeEventListener("keydown", this._onKey);
      window.removeEventListener("scroll", this._onScroll);
      window.removeEventListener("resize", this._onScroll);
      if (this._box && this._box.parentNode) this._box.parentNode.removeChild(this._box);
    }
  }

  customElements.define("yx-photo-timeline", YxPhotoTimeline);
})();
