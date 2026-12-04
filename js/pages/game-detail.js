(function () {
  "use strict";

  var id = new URLSearchParams(window.location.search).get("id") || "";
  var game = YX.byGameId(id);

  var head = document.getElementById("gdHead");
  var shot = document.getElementById("gdShot");
  var body = document.getElementById("gdBody");
  var prose = document.getElementById("gdProse");

  function node(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  if (!game) {
    document.title = "未找到该游戏记录 — " + YX.site.name;
    head.appendChild(node("p", "eyebrow", "404"));
    head.appendChild(node("h1", "h1", "未找到该游戏记录"));
    head.appendChild(node("p", "lede", "链接里的编号可能抄错了一个字，也可能这条记录已经撤下。回游戏列表里再找找看。"));
    var cta = node("div", "cta-row");
    var btn = node("a", "btn", "返回游戏列表");
    btn.href = YX.u("game/");
    cta.appendChild(btn);
    head.appendChild(cta);
    shot.remove();
    body.remove();
    return;
  }

  document.title = game.title + " — " + YX.site.name;

  head.appendChild(node("span", "topic", game.kicker || "游戏记录"));
  head.appendChild(node("h1", "", game.title));
  if (game.excerpt) head.appendChild(node("p", "standfirst", game.excerpt));

  var meta = node("div", "meta");
  meta.appendChild(node("span", "", YX.dateCN(game.date)));
  if (game.series) {
    meta.appendChild(node("span", "dot", ""));
    meta.appendChild(node("span", "", game.series));
  }
  head.appendChild(meta);

  var fig = node("figure", "gd-figure");
  var img = node("img");
  img.src = game.cover;
  img.alt = game.alt || game.title;
  fig.appendChild(img);
  shot.appendChild(fig);

  (game.content || []).forEach(function (block) {
    if (block.type === "h2") {
      prose.appendChild(node("h2", "", block.text));
    } else if (block.type === "quote") {
      var bq = node("blockquote");
      bq.appendChild(node("p", "", block.text));
      if (block.cite) bq.appendChild(node("cite", "", block.cite));
      prose.appendChild(bq);
    } else {
      prose.appendChild(node("p", "", block.text || ""));
    }
  });
})();
