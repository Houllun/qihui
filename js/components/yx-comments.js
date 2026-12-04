/* <yx-comments slug="..."> — 存在浏览器本地的留言（纯前端演示） */
(function () {
  if (customElements.get("yx-comments")) return;

  class YxComments extends HTMLElement {
    connectedCallback() {
      if (this._built) return;
      this._built = true;

      var slug = this.getAttribute("slug") || "default";
      var key = "yx-comments:" + slug;
      var self = this;

      this.innerHTML =
        '<section class="comments">' +
          '<div class="comments-head">' +
            "<h2>留言</h2>" +
            '<span class="count"></span>' +
          "</div>" +
          '<ul class="comment-list"></ul>' +
          '<form class="comment-form">' +
            '<input class="c-name" name="name" maxlength="24" placeholder="称呼" aria-label="称呼" required>' +
            '<input class="c-body" name="body" maxlength="600" placeholder="说点什么…" aria-label="留言内容" required>' +
            '<button class="btn" type="submit">留下</button>' +
          "</form>" +
        "</section>";

      var list = this.querySelector(".comment-list");
      var count = this.querySelector(".count");
      var form = this.querySelector(".comment-form");

      function load() {
        try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (e) { return []; }
      }
      function save(items) {
        try { localStorage.setItem(key, JSON.stringify(items)); } catch (e) {}
      }
      function stamp(iso) {
        var d = new Date(iso);
        if (isNaN(d)) return "";
        var pad = function (n) { return String(n).padStart(2, "0"); };
        return d.getFullYear() + "." + pad(d.getMonth() + 1) + "." + pad(d.getDate()) +
          " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
      }

      function render() {
        var items = load();
        count.textContent = items.length ? items.length + " 条" : "还没有人说话";
        list.innerHTML = items.map(function (c, i) {
          return '<li class="comment">' +
            '<span class="avatar">' + YX.esc((c.name || "匿").slice(0, 1)) + "</span>" +
            "<div>" +
              '<div class="who"><b>' + YX.esc(c.name || "匿名") + "</b><time>" + stamp(c.date) + "</time></div>" +
              "<p>" + YX.esc(c.body) + "</p>" +
              '<button class="del" type="button" data-i="' + i + '">删除</button>' +
            "</div>" +
          "</li>";
        }).join("");
      }

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var data = new FormData(form);
        var name = (data.get("name") || "").toString().trim();
        var body = (data.get("body") || "").toString().trim();
        if (!name || !body) return;
        var items = load();
        items.unshift({ name: name, body: body, date: new Date().toISOString() });
        save(items);
        form.reset();
        render();
        count.focus && count.focus();
      });

      list.addEventListener("click", function (e) {
        var btn = e.target.closest(".del");
        if (!btn) return;
        var items = load();
        items.splice(parseInt(btn.dataset.i, 10), 1);
        save(items);
        render();
      });

      render();
    }
  }

  customElements.define("yx-comments", YxComments);
})();
