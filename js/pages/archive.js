/* 归档页：分类 / 标签筛选 */
(function () {
  "use strict";

  var list = document.getElementById("archiveList");
  var chips = document.getElementById("filters");
  var meta = document.getElementById("archiveMeta");
  if (!list || !chips) return;

  var columns = YX.columns;
  var categories = YX.categories;
  var tags = YX.allTags().slice(0, 6);
  var current = YX.param("cat") || "全部";
  var known = ["全部"].concat(categories, tags);
  if (known.indexOf(current) < 0) current = "全部";
  var note = document.getElementById("filterNote");

  function noteFor(tag) {
    for (var i = 0; i < columns.length; i++) {
      if (columns[i].name === tag) return columns[i].note || "";
    }
    return "";
  }

  function renderColDir() {
    var box = document.getElementById("colDir");
    if (!box || !columns.length) return;
    box.innerHTML = columns.map(function (c) {
      var n = YX.posts.filter(function (p) { return p.category === c.name; }).length;
      var href = c.href ? YX.u(c.href) : YX.u("archive/?cat=" + encodeURIComponent(c.name));
      return '<a href="' + href + '">' +
        '<span class="n">' + YX.esc(c.name) + "</span>" +
        '<span class="t">' + YX.esc(c.note || "") + "</span>" +
        '<span class="c">' + n + " 篇</span>" +
      "</a>";
    }).join("");
  }

  function renderChips() {
    chips.innerHTML = known.map(function (name) {
      return '<button class="chip" type="button" data-tag="' + YX.esc(name) + '" aria-pressed="' +
        (name === current ? "true" : "false") + '">' + YX.esc(name) + "</button>";
    }).join("");
  }

  function apply(tag, push) {
    current = tag;
    list.setFilter(tag === "全部" ? "" : tag);
    renderChips();
    var n = tag === "全部" ? YX.posts.length : YX.sorted().filter(function (p) {
      return p.category === tag || (p.tags || []).indexOf(tag) >= 0;
    }).length;
    meta.textContent = (tag === "全部" ? "全部" : tag) + " · " + n + " 篇";
    if (note) {
      var text = noteFor(tag);
      note.textContent = text;
      note.hidden = !text;
    }
    if (push !== false) {
      var url = YX.u("archive/") + (tag === "全部" ? "" : "?cat=" + encodeURIComponent(tag));
      history.replaceState(null, "", url);
    }
  }

  chips.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-tag]");
    if (!btn) return;
    apply(btn.dataset.tag);
    /* 分类在列表下方，点完把视线带回列表顶部 */
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var top = list.getBoundingClientRect().top + window.pageYOffset - 78;
    window.scrollTo({ top: top, behavior: reduce ? "auto" : "smooth" });
  });

  renderColDir();
  apply(current, false);
  YX.initReveal();
})();
