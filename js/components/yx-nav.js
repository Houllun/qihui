/* <yx-nav current="home"> — 玻璃导航 + 抽屉 + 搜索/主题开关 */
(function () {
  if (customElements.get("yx-nav")) return;

  var ICON = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16.2 16.2L21 21"/></svg>',
    sun: '<svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8"/></svg>',
    moon: '<svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h18M3 16h18"/></svg>'
  };
  var uid = 0;

  class YxNav extends HTMLElement {
    connectedCallback() {
      if (this._built) return;
      this._built = true;

      var site = YX.site;
      var current = this.getAttribute("current") || "";
      var drawerId = "yx-drawer-" + (++uid);
      var self = this;


      var links = site.nav.map(function (n) {
        return '<a href="' + YX.u(n.href) + '"' + (n.key === current ? ' aria-current="page"' : "") + ">" + YX.esc(n.label) + "</a>";
      }).join("");

      var drawerLinks = site.nav.map(function (n, i) {
        return '<a class="drawer-link" href="' + YX.u(n.href) + '">' + YX.esc(n.label) +
          "<span>0" + (i + 1) + "</span></a>";
      }).join("");

      this.innerHTML =
        '<header class="nav">' +
          '<div class="nav-inner">' +
            '<a class="brand" href="' + YX.u("") + '" aria-label="' + YX.esc(site.name) + ' 首页">' +
              '<yx-logo class="brand-mark" size="30" aria-hidden="true"></yx-logo>' +
              '<span class="brand-cn">' + YX.esc(site.name) + "</span>" +
              '<span class="brand-en">' + YX.esc(site.latin) + "</span>" +
            "</a>" +
            '<div class="nav-now" aria-hidden="true">' +
              '<span class="n-place">—</span>' +
              '<span class="n-weather"></span>' +
              '<span class="n-time">--:--:--</span>' +
            "</div>" +
            '<nav class="nav-links" aria-label="主导航">' + links + "</nav>" +
            '<div class="nav-tools">' +
              '<button class="icon-btn" type="button" data-act="search" aria-label="搜索（按 / 键）">' + ICON.search + "</button>" +
              '<button class="icon-btn theme-btn" type="button" data-act="theme" aria-label="切换深浅色">' + ICON.sun + ICON.moon + "</button>" +
              '<button class="icon-btn menu-btn" type="button" data-act="menu" aria-label="打开菜单" aria-expanded="false" aria-controls="' + drawerId + '">' + ICON.menu + "</button>" +
            "</div>" +
          "</div>" +
        "</header>";

      /* 导航栏：地点 · 天气 · 本地时间（取不到定位就退回温州） */
      (function () {
        var place = this.querySelector(".n-place"),
            weather = this.querySelector(".n-weather"),
            timeEl = this.querySelector(".n-time");
        if (!place || !timeEl) return;

        var DEFAULT = { city: "温州", lat: 27.9938, lon: 120.6994 };
        var CN = {
          Wenzhou: "温州", Hangzhou: "杭州", Shanghai: "上海", Beijing: "北京",
          Shenzhen: "深圳", Guangzhou: "广州", Chengdu: "成都", Chongqing: "重庆",
          Ningbo: "宁波", Nanjing: "南京", Suzhou: "苏州", Xiamen: "厦门",
          Wuhan: "武汉", Changsha: "长沙", "Xi'an": "西安", Tianjin: "天津",
          Qingdao: "青岛", Zhengzhou: "郑州", Kunming: "昆明", Fuzhou: "福州",
          Luzhou: "泸州", Yiwu: "义乌", Taizhou: "台州", Jiaxing: "嘉兴"
        };
        function cn(city) {
          if (!city) return "";
          return CN[city] || (/^[\x00-\x7F]+$/.test(city) ? city : city.replace(/市$/, ""));
        }
        var cacheKey = "yx-wx2";

        function pad(n) { return String(n).padStart(2, "0"); }
        function tick() {
          var d = new Date();
          timeEl.textContent = pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
        }
        tick(); setInterval(tick, 1000);

        var CODE = {
          0: "晴", 1: "晴间多云", 2: "多云", 3: "阴", 45: "雾", 48: "雾凇",
          51: "毛毛雨", 53: "毛毛雨", 55: "毛毛雨", 61: "小雨", 63: "中雨", 65: "大雨",
          66: "冻雨", 67: "冻雨", 71: "小雪", 73: "中雪", 75: "大雪", 77: "雪粒",
          80: "阵雨", 81: "阵雨", 82: "强阵雨", 85: "阵雪", 86: "阵雪",
          95: "雷雨", 96: "雷雨冰雹", 99: "雷雨冰雹"
        };

        function paint(city, t, code) {
          place.textContent = city || DEFAULT.city;
          weather.textContent = (typeof t === "number" && CODE.hasOwnProperty(code))
            ? CODE[code] + " " + Math.round(t) + "°" : "";
        }

        var cached = null;
        try { cached = JSON.parse(localStorage.getItem(cacheKey) || "null"); } catch (e) {}
        if (cached && Date.now() - cached.at < 30 * 60 * 1000) {
          paint(cached.city, cached.t, cached.code);
          return;
        }

        function getJSON(url, ms) {
          return new Promise(function (resolve, reject) {
            var ctrl = window.AbortController ? new AbortController() : null;
            var timer = setTimeout(function () { if (ctrl) ctrl.abort(); reject(new Error("timeout")); }, ms);
            fetch(url, ctrl ? { signal: ctrl.signal } : {})
              .then(function (r) { return r.json(); })
              .then(function (j) { clearTimeout(timer); resolve(j); })
              .catch(function (e) { clearTimeout(timer); reject(e); });
          });
        }

        function weatherFor(city, lat, lon) {
          return getJSON("https://api.open-meteo.com/v1/forecast?latitude=" + lat + "&longitude=" + lon +
            "&current=temperature_2m,weather_code&timezone=auto", 5000)
            .then(function (w) {
              var cur = (w && w.current) || {};
              paint(city, cur.temperature_2m, cur.weather_code);
              try {
                localStorage.setItem(cacheKey, JSON.stringify({
                  at: Date.now(), city: city, t: cur.temperature_2m, code: cur.weather_code
                }));
              } catch (e) {}
            });
        }

        /* 先用温州占位，天气立刻出来；定位成功再替换城市 */
        paint(DEFAULT.city);
        weatherFor(DEFAULT.city, DEFAULT.lat, DEFAULT.lon).catch(function () { paint(DEFAULT.city); });

        /* 固定温州：IP 定位会跟着代理出口跑到别的城市，不如写死
           要换城市，改上面 DEFAULT 的 city / lat / lon 就行 */
      }).call(this);

      var drawer = document.createElement("div");
      drawer.className = "drawer";
      drawer.id = drawerId;
      drawer.dataset.open = "false";
      drawer.innerHTML = drawerLinks +
        '<div class="drawer-foot">' + site.social.map(function (s) {
          return '<a href="' + s.href + '"' + (s.href.indexOf("http") === 0 ? ' rel="noopener"' : "") + ">" + YX.esc(s.label) + "</a>";
        }).join("") + "</div>";
      document.body.appendChild(drawer);

      this._nav = this.querySelector(".nav");
      this._drawer = drawer;
      this._menuBtn = this.querySelector('[data-act="menu"]');

      this._setDrawer = function (open) {
        drawer.dataset.open = open ? "true" : "false";
        self._menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
        self._menuBtn.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
        document.body.style.overflow = open ? "hidden" : "";
      };

      this._onClick = function (e) {
        var btn = e.target.closest("[data-act]");
        if (!btn) return;
        var act = btn.dataset.act;
        if (act === "menu") self._setDrawer(drawer.dataset.open !== "true");
        if (act === "search") {
          self._setDrawer(false);
          document.dispatchEvent(new CustomEvent("yx:search-open"));
        }
        if (act === "theme") YX.toggleTheme();
      };
      this.addEventListener("click", this._onClick);
      drawer.addEventListener("click", function (e) { if (e.target.closest("a")) self._setDrawer(false); });

      this._onKey = function (e) {
        if (e.key === "Escape") self._setDrawer(false);
        var tag = (e.target && e.target.tagName) || "";
        var typing = tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable);
        if (!typing && (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k"))) {
          e.preventDefault();
          document.dispatchEvent(new CustomEvent("yx:search-open"));
        }
      };
      document.addEventListener("keydown", this._onKey);

      this._onScroll = function () { self._nav.classList.toggle("is-stuck", window.scrollY > 6); };
      this._onScroll();
      window.addEventListener("scroll", this._onScroll, { passive: true });

      this._mq = window.matchMedia("(min-width:861px)");
      this._onMq = function (m) { if (m.matches) self._setDrawer(false); };
      if (this._mq.addEventListener) this._mq.addEventListener("change", this._onMq);
    }

    disconnectedCallback() {
      window.removeEventListener("scroll", this._onScroll);
      document.removeEventListener("keydown", this._onKey);
      if (this._drawer && this._drawer.parentNode) this._drawer.parentNode.removeChild(this._drawer);
    }
  }

  customElements.define("yx-nav", YxNav);
})();
