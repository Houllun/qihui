(function () {
  if (customElements.get("yx-reading-bar")) return;

  class YxReadingBar extends HTMLElement {
    static get observedAttributes() { return ["href", "label"]; }

    connectedCallback() {
      if (this._built) return;
      this._built = true;
      this.render();
      this.watch();
    }

    attributeChangedCallback() {
      if (this._built) this.render();
    }

    render() {
      var href = this.getAttribute("href") || YX.u("archive/");
      var label = this.getAttribute("label") || "文章";
      this.innerHTML =
        '<div class="rbar" role="group" aria-label="页面操作">' +
          '<a class="rbar-btn" href="' + YX.esc(href) + '" aria-label="返回' + YX.esc(label) + '">' +
            '<span class="rbar-ico" aria-hidden="true">←</span>返回' + YX.esc(label) +
          "</a>" +
          '<span class="rbar-div" aria-hidden="true"></span>' +
          '<a class="rbar-btn" href="#top" aria-label="回到顶部">' +
            '<span class="rbar-ico" aria-hidden="true">↑</span>顶部' +
          "</a>" +
        "</div>";
      this._bar = this.querySelector(".rbar");
      this._sync();
    }

    watch() {
      var self = this;
      var footer = document.querySelector("yx-footer");

      this._onScroll = function () { self._sync(); };
      window.addEventListener("scroll", this._onScroll, { passive: true });

      if (footer && "IntersectionObserver" in window) {
        this._io = new IntersectionObserver(function (entries) {
          self._footerVisible = entries[0].isIntersecting;
          self._sync();
        }, { rootMargin: "0px 0px -40px 0px" });
        this._io.observe(footer);
      }
      this._sync();
    }

    _sync() {
      if (!this._bar) return;
      var on = window.scrollY > 240 && !this._footerVisible;
      this._bar.classList.toggle("is-on", !!on);
      this._bar.setAttribute("aria-hidden", on ? "false" : "true");
    }

    disconnectedCallback() {
      window.removeEventListener("scroll", this._onScroll);
      if (this._io) this._io.disconnect();
    }
  }

  customElements.define("yx-reading-bar", YxReadingBar);
})();
