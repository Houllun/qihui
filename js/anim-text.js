/* 文字动效：标题 / 导语 / 眉标 进入视口时上浮淡入（一次，不重复）
   - 会补抓后来注入的内容（文章页、详情页由 JS 渲染）
   - 首页大标题走 .line 逐行遮罩（css/pages/home.css），这里跳过 .hero */
(function () {
  "use strict";
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!("IntersectionObserver" in window)) return;

  var SEL = ".h1, .h2, .h3, .lede, .eyebrow, .standfirst, .article-head h1, .page-head .h1";

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });

  function apply() {
    var els = Array.prototype.slice.call(document.querySelectorAll(SEL)).filter(function (el) {
      if (el.classList.contains("tx-anim")) return false;
      if (el.hasAttribute("data-no-anim")) return false;
      if (el.closest("yx-nav, yx-footer, .hero")) return false;
      return true;
    });
    if (!els.length) return;

    /* 首屏可见的文字直接显示，不做淡入（避免主内容依赖动画） */
    var vh = window.innerHeight;
    els = els.filter(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) return false;
      return true;
    });
    if (!els.length) return;
    els.forEach(function (el) { el.classList.add("tx-anim"); io.observe(el); });

    /* 同一屏里一起出现的，按顺序错开 70ms */
    requestAnimationFrame(function () {
      var seen = 0;
      els.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) {
          el.style.setProperty("--tx-d", Math.min(seen++, 5) * 70 + "ms");
        }
      });
    });

    /* 兜底：2.5 秒后还没显示的直接放出来，避免文字永久隐身 */
    setTimeout(function () {
      els.forEach(function (el) { el.classList.add("in"); });
    }, 2500);
  }

  apply();

  if (window.MutationObserver) {
    var t = null;
    new MutationObserver(function () {
      clearTimeout(t);
      t = setTimeout(apply, 120);
    }).observe(document.body, { childList: true, subtree: true });
  }
})();
