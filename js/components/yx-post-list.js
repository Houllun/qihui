/* <yx-post-list mode="latest|archive" limit="5" filter="全部"> */
(function () {
  if (customElements.get("yx-post-list")) return;

  class YxPostList extends HTMLElement {
    connectedCallback() {
      if (this._built) return;
      this._built = true;
      this._filter = this.getAttribute("filter") || "";
      this._batch = 12;
      this._limit = this._batch;
      this.render();
      this.addEventListener("click", function (e) {
        if (!e.target.closest(".arc-more")) return;
        this._limit += this._batch;
        this.render();
      });
    }

    setFilter(tag) {
      this._filter = tag || "";
      this._limit = this._batch;
      this.render();
    }

    get filter() { return this._filter || ""; }

    render() {
      var mode = this.getAttribute("mode") || "latest";
      var limit = parseInt(this.getAttribute("limit") || "0", 10);
      var posts = YX.sorted();

      if (this._filter && this._filter !== "全部" && this._filter !== "all") {
        posts = posts.filter(function (p) {
          return p.category === this._filter || (p.tags || []).indexOf(this._filter) >= 0;
        }, this);
      }
      if (limit > 0) posts = posts.slice(0, limit);

      if (!posts.length) {
        this.innerHTML = '<p class="empty">这个分类下还没有文章。</p>';
        return;
      }

      var layout = this.getAttribute("layout") || "";
      if (mode === "archive") {
        var total = posts.length;
        var shown = posts.slice(0, this._limit);
        var rest = total - shown.length;
        this.innerHTML = this._archive(shown) +
          (rest > 0
            ? '<div class="arc-foot"><button class="arc-more" type="button">更早的文章 · 还有 ' + rest + ' 篇</button></div>'
            : (total > this._batch ? '<p class="arc-end">已经是最早的一篇了。</p>' : ""));
        return;
      }
      this.innerHTML = layout === "arc" ? this._arcFlat(posts) : this._latest(posts);
    }

    _latest(posts) {
      var i = 0;
      return '<ul class="post-list">' + posts.map(function (p) {
        i += 1;
        return '<li><a class="post-row' + (p.cover ? "" : " no-thumb") + '" href="' + YX.postUrl(p) + '">' +
          '<span class="idx">' + String(i).padStart(2, "0") + "</span>" +
          '<span class="row-date"><b>' + YX.monthDay(p.date) + "</b>" +
            '<span class="row-cat">' + YX.esc(p.category) + "</span></span>" +
          "<span>" +
            "<h3>" + YX.esc(p.title) + "</h3>" +
            '<span class="excerpt">' + YX.esc(p.excerpt) + "</span>" +
          "</span>" +
          (p.cover ? '<span class="thumb"><img src="' + YX.esc(p.coverThumb || p.cover) + '" alt="' + YX.esc(p.coverAlt || "") + '" loading="lazy"></span>' : "") +
        "</a></li>";
      }).join("") + "</ul>";
    }

    /* 首页用的扁平原时间线：不按年分组 */
    _arcFlat(posts) {
      var list = posts.map(function (p) {
        return '<li class="arc-item">' +
          '<a class="arc-row" href="' + YX.postUrl(p) + '">' +
            '<time class="arc-date">' + YX.dateDot(p.date) + "</time>" +
            '<span class="arc-node" aria-hidden="true"></span>' +
            '<span class="arc-body">' +
              '<span class="arc-title">' + YX.esc(p.title) + "</span>" +
              '<span class="arc-excerpt">' + YX.esc(p.excerpt || "") + "</span>" +
              '<span class="arc-cat">' + YX.esc(p.category) + "</span>" +
            "</span>" +
          "</a></li>";
      }).join("");
      return '<ol class="arc-list">' + list + "</ol>";
    }

    _archive(posts) {
      var byYear = {};
      posts.forEach(function (p) {
        var y = YX.parts(p.date).y;
        (byYear[y] = byYear[y] || []).push(p);
      });
      return Object.keys(byYear).sort(function (a, b) { return b - a; }).map(function (y, i) {
        var list = byYear[y].map(function (p) {
          return '<li class="arc-item">' +
            '<a class="arc-row" href="' + YX.postUrl(p) + '">' +
              '<time class="arc-date">' + YX.dateDot(p.date) + "</time>" +
              '<span class="arc-node" aria-hidden="true"></span>' +
              '<span class="arc-body">' +
                '<span class="arc-title">' + YX.esc(p.title) + "</span>" +
                '<span class="arc-excerpt">' + YX.esc(p.excerpt || "") + "</span>" +
                '<span class="arc-cat">' + YX.esc(p.category) + "</span>" +
              "</span>" +
            "</a></li>";
        }).join("");
        return '<div class="year-group">' +
          '<div class="year-head"><strong>' + y + "</strong><span>" + byYear[y].length + " 篇</span></div>" +
          '<ol class="arc-list">' + list + "</ol>" +
        "</div>";
      }).join("");
    }
  }

  customElements.define("yx-post-list", YxPostList);
})();
