/* ============================================================
   lib.js — 数据访问、日期、阅读时长、正文渲染、主题、渐显
   ============================================================ */
window.YX = (function () {
  "use strict";

  var D = window.YX_DATA || { site: {}, posts: [], photos: [], games: [] };

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function parts(iso) {
    var m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return { y: "", m: "", d: "" };
    return { y: m[1], m: m[2], d: m[3] };
  }

  function dateDot(iso) {
    var p = parts(iso);
    return p.y ? p.y + "." + p.m + "." + p.d : "";
  }
  function dateCN(iso) {
    var p = parts(iso);
    return p.y ? p.y + "年" + Number(p.m) + "月" + Number(p.d) + "日" : "";
  }
  function monthDay(iso) {
    var p = parts(iso);
    return p.m ? Number(p.m) + " / " + Number(p.d) : "";
  }

  function sorted() {
    return D.posts.slice().sort(function (a, b) {
      return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
    });
  }

  function bySlug(slug) {
    for (var i = 0; i < D.posts.length; i++) if (D.posts[i].slug === slug) return D.posts[i];
    return null;
  }

  function plainText(post) {
    var s = post.title + post.excerpt;
    (post.blocks || []).forEach(function (b) {
      s += b.text || "";
      if (b.items) s += b.items.join("");
    });
    return s;
  }

  function readingTime(post) {
    var len = plainText(post).replace(/\s/g, "").length;
    return Math.max(1, Math.round(len / 320));
  }

  /* 站内链接基址：根页 data-base="./"，一层目录页 data-base="../"。 */
  var BASE = document.documentElement.getAttribute("data-base") || "./";
  function u(h) {
    if (h == null || h === "") return BASE;
    if (/^(https?:|mailto:|tel:|#|\/)/.test(h)) return h;
    return BASE + h;
  }

  function postUrl(post) {
    return u("post/?slug=" + encodeURIComponent(post.slug));
  }

  function byGameId(id) {
    var list = D.games || [];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  function gameUrl(game) {
    return u("game-detail/?id=" + encodeURIComponent(game.id));
  }

  function renderBlocks(blocks) {
    var h2 = 0;
    return (blocks || []).map(function (b) {
      switch (b.type) {
        case "h2":
          h2 += 1;
          return '<h2 id="sec-' + h2 + '">' + esc(b.text) + "</h2>";
        case "h3":
          return "<h3>" + esc(b.text) + "</h3>";
        case "quote":
          return "<blockquote><p>" + esc(b.text) + "</p>" +
            (b.cite ? "<cite>" + esc(b.cite) + "</cite>" : "") + "</blockquote>";
        case "figure":
          return '<figure><img src="' + esc(uSrc(b.src)) + '" alt="' + esc(b.alt || "") +
            '" loading="lazy"><figcaption>' + esc(b.caption || "") + "</figcaption></figure>";
        case "list":
          return "<ul>" + (b.items || []).map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>";
        default:
          return "<p>" + esc(b.text || "") + "</p>";
      }
    }).join("");
  }

  function tocItems(blocks) {
    var h2 = 0, out = [];
    (blocks || []).forEach(function (b) {
      if (b.type === "h2") {
        h2 += 1;
        out.push({ id: "sec-" + h2, text: b.text });
      }
    });
    return out;
  }

  function allTags() {
    var map = {};
    D.posts.forEach(function (p) {
      (p.tags || []).forEach(function (t) { map[t] = (map[t] || 0) + 1; });
    });
    return Object.keys(map).sort(function (a, b) { return map[b] - map[a]; });
  }

  function search(q) {
    q = (q || "").trim().toLowerCase();
    if (!q) return [];
    return sorted().filter(function (p) {
      var hay = (p.title + " " + p.excerpt + " " + p.category + " " + (p.tags || []).join(" ") +
        " " + plainText(p)).toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }

  function param(name) {
    var m = new RegExp("[?&]" + name + "=([^&]*)").exec(window.location.search);
    return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : "";
  }

  /* ---------- 主题 ---------- */
  function theme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }
  function setTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem("yx-theme", t); } catch (e) {}
    document.dispatchEvent(new CustomEvent("yx:theme", { detail: t }));
  }
  function toggleTheme() {
    setTheme(theme() === "dark" ? "light" : "dark");
  }

  /* ---------- 渐显 ---------- */
  function initReveal() {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var els = document.querySelectorAll(".reveal");
    if (reduce || !("IntersectionObserver" in window)) {
      Array.prototype.forEach.call(els, function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.06 });
    var watch = function (root) {
      Array.prototype.forEach.call(root.querySelectorAll(".reveal:not(.in)"), function (el) { io.observe(el); });
    };
    watch(document);
    new MutationObserver(function () { watch(document); })
      .observe(document.body, { childList: true, subtree: true });

    /* 兜底：某些环境（后台标签页、无头浏览器）不会触发首帧观察，
       700ms 后把已经在视口里的元素直接显示出来。 */
    setTimeout(function () {
      Array.prototype.forEach.call(document.querySelectorAll(".reveal:not(.in)"), function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight * 0.96) el.classList.add("in");
      });
    }, 700);
  }

  /* 数据里的图片路径写的是相对站点根（assets/...），页面进了目录后要补基址。 */
  function uSrc(s) { return s ? (/^(https?:|\/|data:)/.test(s) ? s : BASE + s) : s; }
  (function normalizeAssets() {
    (D.posts || []).forEach(function (p) {
      p.cover = uSrc(p.cover);
      p.coverThumb = uSrc(p.coverThumb) || p.cover;
    });
    (D.photos || []).forEach(function (p) {
      p.src = uSrc(p.src);
      p.thumb = uSrc(p.thumb) || p.src;
    });
    (D.games || []).forEach(function (g) { g.cover = uSrc(g.cover); });
    (D.gameShots || []).forEach(function (s) {
      s.src = uSrc(s.src);
      s.thumb = uSrc(s.thumb) || s.src;
    });
  })();

  return {
    get site() { return D.site; },
    get columns() { return (D.site && D.site.columns) || []; },
    get categories() { return ((D.site && D.site.columns) || []).map(function (c) { return c.name; }); },
    get posts() { return D.posts; },
    get photos() { return D.photos; },
    get games() { return D.games || []; },
    get gameShots() { return D.gameShots || []; },
    esc: esc, parts: parts, dateDot: dateDot, dateCN: dateCN, monthDay: monthDay,
    u: u, base: BASE,
    sorted: sorted, bySlug: bySlug, readingTime: readingTime, postUrl: postUrl,
    byGameId: byGameId, gameUrl: gameUrl,
    renderBlocks: renderBlocks, tocItems: tocItems, allTags: allTags, search: search,
    param: param, theme: theme, setTheme: setTheme, toggleTheme: toggleTheme,
    initReveal: initReveal
  };
})();

/* 生日那一页的暗门：敲 1115，或连点页脚五下。 */
(function () {
  var TARGET = "birthday.html";
  var here = location.pathname.split("/").pop() || "index.html";
  if (here === TARGET) return;

  function go() { location.href = TARGET; }

  /* 1) 键盘敲 1115 */
  var buf = "";
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    if (!e.key || e.key.length !== 1) return;
    if (!/\d/.test(e.key)) { buf = ""; return; }
    buf = (buf + e.key).slice(-4);
    if (buf === "1115") { buf = ""; go(); }
  });

  /* 2) 页脚连点五下 */
  var taps = 0, timer = null;
  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    if (!(e.target.closest(".footer") || e.target.closest("footer"))) return;
    taps++;
    clearTimeout(timer);
    timer = setTimeout(function () { taps = 0; }, 900);
    if (taps >= 5) { taps = 0; go(); }
  }, true);
})();
