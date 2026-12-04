/* 文章页：按 ?slug= 渲染 */
(function () {
  "use strict";

  var slug = YX.param("slug");
  var post = slug ? YX.bySlug(slug) : null;
  var head = document.getElementById("articleHead");
  var cover = document.getElementById("articleCover");
  var prose = document.getElementById("prose");
  var toc = document.getElementById("toc");
  var foot = document.getElementById("articleFoot");
  var commentsWrap = document.getElementById("commentsWrap");

  if (!post) {
    document.title = "没有这篇文章 — " + YX.site.name;
    head.innerHTML =
      '<p class="eyebrow">404</p>' +
      '<h1 class="h1">这篇文章不在了。</h1>' +
      '<p class="lede">可能链接抄错了一个字，也可能是它被换了个名字。去文章列表里找找看。</p>' +
      '<div class="cta-row"><a class="btn" href="' + YX.u("archive/") + '">全部文章</a></div>';
    cover.remove();
    document.querySelector(".article-grid").remove();
    foot.remove();
    commentsWrap.remove();
    YX.initReveal();
    return;
  }

  document.title = post.title + " — " + YX.site.name;

  var col = null;
  YX.columns.forEach(function (c) { if (c.name === post.category) col = c; });
  var target = col && col.href ? col : null;
  var backHref = target ? YX.u(target.href) : YX.u("archive/");
  var backLabel = target ? target.name : "文章";

  var back = document.getElementById("postBack");
  if (back) {
    back.setAttribute("href", backHref);
    back.innerHTML = '<span class="back-arrow" aria-hidden="true">←</span>返回' + YX.esc(backLabel);
  }

  var bar = document.getElementById("readingBar");
  if (bar) {
    bar.setAttribute("href", backHref);
    bar.setAttribute("label", backLabel);
  }

  head.innerHTML =
    '<span class="topic">' + YX.esc(post.category) + "</span>" +
    "<h1>" + YX.esc(post.title) + "</h1>" +
    '<p class="standfirst">' + YX.esc(post.excerpt) + "</p>" +
    '<div class="meta">' +
      "<span>" + YX.dateCN(post.date) + "</span>" +
      '<span class="dot"></span><span>约 ' + YX.readingTime(post) + " 分钟</span>" +
      '<span class="dot"></span><span>期会 · 第 ' + String(YX.sorted().indexOf(post) + 1).padStart(3, "0") + " 篇</span>" +
    "</div>" +
    '<div class="tag-row">' + (post.tags || []).map(function (t) {
      return '<a class="chip" href="' + YX.u("archive/?cat=" + encodeURIComponent(t)) + '">' + YX.esc(t) + "</a>";
    }).join("") + "</div>";

  if (post.inlineCover || !post.cover) {
    cover.remove();
  } else {
    cover.innerHTML =
      "<figure><img src=\"" + YX.esc(post.cover) + "\" alt=\"" + YX.esc(post.coverAlt || "") + "\">" +
      "<figcaption>" + YX.esc(post.coverCaption || post.coverAlt || "") + "</figcaption></figure>";
  }

  prose.innerHTML = YX.renderBlocks(post.blocks);

  if (post.inlineCover) {
    var lead = prose.querySelector("img");
    if (lead) {
      lead.removeAttribute("loading");
      lead.setAttribute("fetchpriority", "high");
    }
  }

  var items = YX.tocItems(post.blocks);
  toc.innerHTML = items.length
    ? "<h4>本文目录</h4><ol>" + items.map(function (it) {
        return '<li><a href="#' + it.id + '">' + YX.esc(it.text) + "</a></li>";
      }).join("") + "</ol>"
    : "";

  /* 上一篇 / 下一篇：只留左右箭头，悬停显示标题 */
  var all = YX.sorted();
  var i = all.indexOf(post);
  var newer = i > 0 ? all[i - 1] : null;
  var older = i < all.length - 1 ? all[i + 1] : null;

  var ICON = {
    "←": '<svg class="pager-ico" viewBox="0 0 27 27" aria-hidden="true"><path d="M16.6 5.2 9.4 13.5l7.2 8.3"/></svg>',
    "→": '<svg class="pager-ico" viewBox="0 0 27 27" aria-hidden="true"><path d="M10.4 5.2l7.2 8.3-7.2 8.3"/></svg>'
  };

  function arrow(post, glyph, label) {
    if (!post) return '<span class="pager-arrow is-empty" aria-hidden="true">' + ICON[glyph] + "</span>";
    return '<a class="pager-arrow" href="' + YX.postUrl(post) + '" data-title="' + YX.esc(post.title) +
      '" aria-label="' + label + "：" + YX.esc(post.title) + '">' + ICON[glyph] + "</a>";
  }

  foot.innerHTML =
    '<div class="chip-row">' + (post.tags || []).map(function (t) {
      return '<a class="chip" href="' + YX.u("archive/?cat=" + encodeURIComponent(t)) + '">#' + YX.esc(t) + "</a>";
    }).join("") + "</div>" +
    '<nav class="post-nav" aria-label="文章导航">' +
      arrow(newer, "←", "更新的一篇") +
      arrow(older, "→", "更早的一篇") +
    "</nav>";

  /* 留言：先设属性再插入，保证组件拿到 slug */
  var c = document.createElement("yx-comments");
  c.setAttribute("slug", post.slug);
  commentsWrap.appendChild(c);

  /* 阅读进度 */
  var bar = document.getElementById("progress");
  var onScroll = function () {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, h.scrollTop / max)) : 0;
    bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* 目录高亮 */
  if (items.length && "IntersectionObserver" in window) {
    var links = Array.prototype.slice.call(toc.querySelectorAll("a"));
    var map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) { a.classList.remove("is-current"); });
          var a = map[e.target.id];
          if (a) a.classList.add("is-current");
        }
      });
    }, { rootMargin: "-18% 0px -70% 0px", threshold: 0 });
    items.forEach(function (it) {
      var el = document.getElementById(it.id);
      if (el) io.observe(el);
    });
  }

  YX.initReveal();
})();
