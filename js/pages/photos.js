/* 影像页 */
(function () {
  "use strict";

  /* 标题里的张数跟着数据走，不用手改 */
  var eyebrow = document.querySelector(".gallery-head .eyebrow");
  if (eyebrow && window.YX && YX.photos) eyebrow.textContent = "影像 · " + YX.photos.length + " 张";

  YX.initReveal();
})();
