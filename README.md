# 期会 · QIHUI

一个安静的中文个人博客模板：纸色底、衬线标题、照片与随笔。
从上一版「拟苹果官网」的骨架改的：保留玻璃吸顶导航、超大标题、胶囊按钮、深浅两套主题，
换了排版语言（衬线叙事 + 无衬线界面）、配色（纸白 / 墨黑 / 陶土红）和内容。

- 纯静态：无框架、无构建、无后端。因为用了目录式地址，本地预览请起一个服务器：
  `python -m http.server 8077`，然后打开 `http://127.0.0.1:8077/`（双击文件时页面间的跳转走不通）。
- 站内链接统一走 `YX.u()`（`js/lib.js`），前缀由 `<html data-base>` 决定：根页 `./`，目录页 `../`。
  新增页面时记得把 `data-base` 写对，否则导航和图片会 404。
- 全部内容在一个文件里：`js/data.js`。
- 照片来自你给的 `Pictures\webM`，已压缩成网页尺寸（长边 1800px + 720px 缩略图）。

## 页面

| 文件 | 内容 |
|---|---|
| `index.html` | 首页：首屏 + 此刻 + 最新文章 + 精选 + 影像 + 关于 |
| `post/?slug=…` | 文章页：导语、封面、目录、正文、上一篇/下一篇、留言 |
| `archive/` | 归档：按年分组，分类/标签筛选（`?cat=行走`） |
| `photos/` | 影像集：照片 + 灯箱 |
| `game/` | 潮汐与回响：漂泊者的轨迹（鸣潮角色/抽卡）、爬塔记录（Steam 通关） |
| `game-detail/?id=…` | 游戏详情：大图、标题、日期、正文；`?id=` 对应 `js/data.js` 的 `games[].id` |
| `lab/` | 折腾：装机、排查、家里跑的服务，卡片按分类「折腾」自动取文章 |
| `balcony/` | 阳台：养过与养死的花，卡片按分类「阳台」自动取文章 |
| `about/` | 关于：作者与此刻 |
| `douyin/` | 工具：拾光 · 无水印保存（独立静态页） |
| `feed.xml` | RSS 2.0（链接前缀是 `https://houlun.link/`，换域名时全局替换） |

页面都是「目录 + index.html」的形式，地址栏里不会出现 `.html`。旧的 `about.html` 这类文件留了一个
自动跳转的小壳，老链接和 RSS 里的旧地址不会失效。

## 功能清单

- 深浅色主题：按钮切换，写入 `localStorage`，首次访问跟随系统设置；`<html>` 内联脚本防止闪烁。
  想直接预览某一版，用 `index.html?theme=dark`（不会写入偏好）。
- 站内搜索：按 `/` 或 `Ctrl/⌘ + K`，搜标题、摘要、分类、标签、正文；回车打开第一条。
- 移动端：汉堡抽屉、抽屉内锁滚动、Esc 关闭；≤860px 收起桌面导航。
- 文章页：阅读进度条、自动目录（H2）、目录滚动高亮、上一篇/下一篇、底部分类标签、回到顶部。
- 阅读工具条：文章页与游戏详情页滚动超过 240px 后，右下角出现「← 返回XX / ↑ 顶部」一对按钮
  （同一位置、相邻、42px 高），滚到页脚自动收起，避免和页脚的「回到顶部」重复。
- 正文块支持 `figure`；给文章加 `inlineCover: true` 时不渲染顶部封面条，图片直接排在正文里，
  同一张图不会在页面上出现两次（新加的三篇就是这样）。
- 留言：纯前端，存在 `localStorage`（键名 `yx-comments:<slug>`），可删除，换设备不同步。
- 影像灯箱：点击放大，← → 翻页，Esc 关闭，显示序号。
- 归档筛选：分类 + 标签，写入 URL 便于分享。
- 渐显动画：IntersectionObserver + 700ms 兜底；`prefers-reduced-motion` 时全部关掉。
- 没有 JS 也不会白屏：只有 `<html class="js">` 时才隐藏待渐显的内容。

## 目录

```
game.html  game-detail.html  lab.html  balcony.html  index.html  post.html  archive.html  photos.html  about.html  feed.xml
css/
  tokens.css        颜色 / 字体 / 间距 / 圆角，两套主题都在这里
  base.css          reset、排版、按钮、标签、渐显、断点
  screen.css        入口（@import 汇总）
  components/       nav footer post-list photo article comments search reading-bar
  pages/            home archive photos about game game-detail column
js/
  data.js           站点配置 + 18 篇文章 + 11 张照片 + 10 条游戏记录
  lib.js            日期、阅读时长、正文渲染、目录、搜索、主题、渐显
  components/       yx-nav yx-search yx-footer yx-post-list yx-photo-grid yx-comments
  pages/            home post archive photos about game game-detail column
assets/img/         11 张照片（原图 + -thumb 缩略图）；game/ 下是游戏截图
```

## 改成你的博客

1. **站点信息**：`js/data.js` 里的 `site`（站名、latin、副标题、作者、导航、栏目、此刻、社交）。
   栏目在 `site.columns`，每一项 `{ name, note }`：`name` 决定归档页的筛选项，`note` 是选中该栏目时显示的那句话。
   加一栏只要往这个数组里加一项，归档页自动多一个按钮，不用改别的文件。
2. **文章**：往 `posts` 里加对象。正文用块数组：

```js
{
  slug: "my-post",            // post.html?slug=my-post
  title: "标题",
  date: "2026-10-19",
  category: "行走",
  tags: ["标签一", "标签二"],
  cover: "assets/img/xxx.jpg",
  coverAlt: "图片说明（无障碍）",
  coverCaption: "图注",
  excerpt: "导语，会出现在文章页标题下方",
  blocks: [
    { type: "p", text: "段落" },
    { type: "h2", text: "小标题" },
    { type: "quote", text: "引言", cite: "出处" },
    { type: "figure", src: "assets/img/xxx.jpg", alt: "", caption: "图注" },
    { type: "list", items: ["一", "二"] }
  ]
}
```

3. **照片**：`photos` 数组（`src` / `thumb` / `alt` / `caption` / `date` / `slug`）。
4. **游戏记录**：`games` 数组（`id` / `title` / `kicker` / `series` / `cover` / `alt` / `date` / `excerpt` / `content`），
   正文同样是块数组。`game.html` 的卡片只放标题和摘要，链接写成 `game-detail.html?id=<id>`。
5. **配色**：`css/tokens.css`。只改 `--accent` 就能换掉全站的陶土红。
6. **字体**：`--serif` 默认走系统衬线（Mac 宋体-简 / Windows 宋体）。想统一观感可自托管
   Noto Serif SC 的 woff2，然后在 `css/tokens.css` 的 `--serif` 前面加上字体名。
   （最初引过 Google Fonts，但在国内网络下会静默失败并拖慢首屏，所以删掉了。）
7. **文章页标题**：`post.html` 的 `<title>` 由 JS 覆盖；静态 SEO 需要的话可以给每篇生成独立 HTML。

## 已知取舍

- 文章是「一份数据 + 一个模板」，不是每篇一个 HTML。优点是加文章只改一个文件；
  代价是分享链接要带 `?slug=`，且不依赖 JS 的爬虫看不到正文。
- 留言是本地存储，不是真评论系统；要真评论得接后端或第三方（Waline、Giscus 等）。
- 图片是 CSS 尺寸裁切（`object-fit: cover`），不是真实响应式 `srcset`；量大时可以再加。
- 极简页脚：默认只有一行（左版权、右回到顶部）；`<yx-footer message="…">` 传一句寄语时才会在中间显示——
  目前只有 `game.html` 用了它，寄语带 3.6s 透明度呼吸（60%→100%，`prefers-reduced-motion` 时关闭）。
- 游戏页是全站唯一用无衬线标题的页面（系统字体 + 字重/字距做清透感），不依赖任何外部字体。
- 照片与文字均为演示内容，正式上线前请替换。
