/* 首页：精选卡片 + 此刻 */
(function () {
  "use strict";

  function card(post, big) {
    return '<a class="card ' + (big ? "card-big" : "card-small") + (post.cover ? "" : " no-media") + '" href="' + YX.postUrl(post) + '">' +
      (post.cover ? '<div class="card-media"><img src="' + YX.esc(big ? post.cover : post.coverThumb || post.cover) +
        '" alt="' + YX.esc(post.coverAlt || "") + '" loading="lazy"></div>' : "") +
      '<div class="card-body">' +
        '<div class="meta"><span>' + YX.esc(post.category) + '</span><span class="dot"></span><span>' + YX.monthDay(post.date) + "</span></div>" +
        '<h3 class="card-title">' + YX.esc(post.title) + "</h3>" +
        '<p class="card-excerpt">' + YX.esc(post.excerpt) + "</p>" +
      "</div>" +
    "</a>";
  }

  /* 精选：四张并排，图在上、字在下 */
  function featCard(p) {
    return '<a class="feat' + (p.cover ? "" : " no-media") + '" href="' + YX.postUrl(p) + '">' +
      (p.cover ? '<div class="feat-media"><img src="' + YX.esc(p.coverThumb || p.cover) +
        '" alt="' + YX.esc(p.coverAlt || "") + '" loading="lazy"></div>' : "") +
      '<div class="feat-body">' +
        '<h3 class="feat-title">' + YX.esc(p.title) + "</h3>" +
        '<div class="feat-meta"><span>' + YX.esc(p.category) + '</span><span class="dot"></span><span>' +
          YX.monthDay(p.date) + "</span></div>" +
      "</div>" +
    "</a>";
  }

  function renderFeatured() {
    var box = document.getElementById("featuredGrid");
    if (!box) return;
    /* 四列都是图，优先挑有封面的 */
    var posts = YX.sorted().filter(function (p) { return p.cover; }).slice(5, 9);
    if (posts.length < 4) posts = YX.sorted().filter(function (p) { return p.cover; }).slice(0, 4);
    box.innerHTML = posts.map(featCard).join("");
  }

  function renderNow() {
    var box = document.getElementById("nowStrip");
    if (!box) return;
    box.innerHTML = (YX.site.now || []).map(function (n) {
      return '<div class="now-item"><div class="k">' + YX.esc(n.k) + "</div><p>" + YX.esc(n.v) + "</p></div>";
    }).join("");
  }

  function renderStats(){
    var box = document.getElementById("heroStats");
    if (!box) return;
    var n = {
      posts: (YX.posts || []).length,
      photos: (YX.photos || []).length,
      games: (YX.games || YX.gameShots || []).length
    };
    box.innerHTML =
      '<div class="stat"><b data-n="' + n.posts + '">0</b>篇文章</div>' +
      '<div class="stat"><b data-n="' + n.photos + '">0</b>张照片</div>' +
      '<div class="stat"><b data-n="' + n.games + '">0</b>个游戏</div>' +
      '<div class="stat"><b>' + (YX.site.since || "") + '</b>写到现在</div>';

    /* 数字滚动：先把最终值写上，动画只是锦上添花 */
    Array.prototype.forEach.call(box.querySelectorAll("[data-n]"), function (el) {
      var to = parseInt(el.getAttribute("data-n"), 10) || 0;
      el.textContent = to;
      if (document.hidden) return;
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var t0 = performance.now();
      el.textContent = "0";
      (function step(t){
        var k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(to * e);
        if (k < 1) requestAnimationFrame(step);
        else el.textContent = to;
      })(t0);
      /* 万一 rAF 被挂起，1.2 秒后强制落到最终值 */
      setTimeout(function(){ el.textContent = to; }, 1200);
    });
  }

  renderFeatured();
  renderNow();
  renderStats();
  YX.initReveal();
})();
