(function () {
  "use strict";

  var host = document.getElementById("columnGrid");
  if (!host) return;

  var name = host.getAttribute("data-column") || "";
  var meta = document.getElementById("columnMeta");
  var posts = YX.sorted().filter(function (p) { return p.category === name; });

  if (meta) meta.textContent = posts.length ? name + " · " + posts.length + " 篇" : name + " · 还没写";

  if (!posts.length) {
    host.innerHTML = '<p class="empty">这一栏还没写第一篇。</p>';
    YX.initReveal();
    return;
  }

  host.innerHTML = posts.map(function (p) {
    return '<a class="card' + (p.cover ? "" : " no-media") + '" href="' + YX.postUrl(p) + '">' +
      (p.cover ? '<div class="card-media"><img src="' + YX.esc(p.coverThumb || p.cover) +
        '" alt="' + YX.esc(p.coverAlt || "") + '" loading="lazy"></div>' : "") +
      '<div class="card-body">' +
        '<div class="meta"><span>' + YX.esc(p.category) + "</span>" +
          '<span class="dot"></span><span>' + YX.monthDay(p.date) + "</span></div>" +
        '<h3 class="card-title">' + YX.esc(p.title) + "</h3>" +
        '<p class="card-excerpt">' + YX.esc(p.excerpt) + "</p>" +
      "</div>" +
    "</a>";
  }).join("");

  YX.initReveal();
})();
