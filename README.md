# 期会 · QIHUI

纸白底、宋体标题、陶土红点缀的中文个人博客：文章、影像、游戏记录、折腾与阳台。

纯静态，无框架、无构建、无后端。所有页面都是手写的 HTML + 原生 `customElements` 组件，
内容集中在 `js/data.js` 一个文件里（18 篇文章 / 18 张照片 / 10 条游戏记录 / 6 个栏目）。

线上的样子：<https://houllun.github.io/qihui/>（自定义域名 `houlun.link`）。

## 几条不变量

改动前先看这四条，破了任何一条都会连带出问题：

1. **纯静态、无构建**：没有 `npm`、没有打包、没有 Jekyll（仓库放了 `.nojekyll`）。改完刷新就是结果。
2. **目录化地址**：每个页面是 `页面名/index.html`，地址栏不出现 `.html`；首页仍是 `/`。
   旧的 `about.html`、`post.html` 等留了自动跳转的小壳，老书签和 RSS 里的旧地址不会 404。
3. **站内链接统一走 `YX.u()`**（`js/lib.js`）：前缀由 `<html data-base>` 决定——根页 `./`，目录页 `../`。新增页面第一件事是把 `data-base` 写对。
4. **单一数据源**：站点配置、文章、照片、游戏全在 `js/data.js`，页面只负责渲染。

## 目录

```
index.html          首页（data-base="./"）
about/ archive/ balcony/ game/ game-detail/ lab/ photos/ post/   各页（data-base="../"）
douyin/             工具页：拾光 · 无水印保存（独立静态页，不参与博客渲染）
feed.xml            RSS 2.0
site.webmanifest    PWA 清单；favicon.ico + assets/img/favicon*.png|svg
css/
  tokens.css        颜色 / 字体 / 间距 / 圆角 / 动效，两套主题都在这里
  base.css          reset、排版、按钮、标签、渐显、断点
  screen.css        入口（@import 汇总）
  components/       nav footer post-list photo article comments search reading-bar logo
  pages/            home archive photos about game game-detail column
js/
  data.js           站点配置 + 内容
  lib.js            YX.u()、日期、阅读时长、正文渲染、目录、搜索、主题、渐显
  components/       yx-nav yx-logo yx-search yx-footer yx-post-list yx-photo-grid
                    yx-photo-timeline yx-comments yx-reading-bar
  pages/            home post archive photos about game game-detail column
assets/img/         照片（原图 + -thumb 缩略图）、游戏截图、favicon 全套
assets/audio/       bgm-web.mp3
```

本地预览必须起服务器（`file://` 下页面之间的跳转不通）：

```bash
cd yanxia && python -m http.server 8077   # http://127.0.0.1:8077/
```

## 页面

| 地址 | 内容 |
|---|---|
| `/` | 首页：首屏 + 此刻 + 最新文章 + 精选 + 影像 + 关于 |
| `/post/?slug=…` | 文章页：导语、封面、目录、正文、上一篇/下一篇、留言 |
| `/archive/` | 归档：按年分组，分类 / 标签筛选（`?cat=行走`） |
| `/photos/` | 影像集：网格 + 灯箱 |
| `/game/` | 潮汐与回响：鸣潮角色与抽卡、爬塔记录 |
| `/game-detail/?id=…` | 游戏详情：大图、标题、日期、正文 |
| `/lab/` | 折腾：装机、排查、家里跑的服务（按分类自动取文章） |
| `/balcony/` | 阳台：养过与养死的花（按分类自动取文章） |
| `/about/` | 关于：作者与此刻 |
| `/douyin/` | 工具：拾光 · 无水印保存 |

## 设计系统

### 配色

浅色 / 深色两套，全站只从 `css/tokens.css` 取值：

| 用途 | 浅色 | 深色 |
|---|---|---|
| 纸（底） | `#f6f4ef` | `#0f0f10` |
| 墨（字） | `#1b1a17` | `#f2efe8` |
| 强调（陶土红） | `#a8452c` | `#e0785c` |
| 次级文字 | `--ink-70 / --ink-50 / --ink-35`（同色不同透明度） | 同结构 |
| 分隔线 | `rgba(27,26,23,.12)` | `rgba(242,239,232,.14)` |
| 导航玻璃 | `rgba(246,244,239,.78)` + `blur(18px)` | `rgba(15,15,16,.74)` |

只改 `--accent` 就能整体换掉陶土红。

### 字体

三套字体栈，全部落到系统字体，**不加载任何 Web Font**（早期引过 Google Fonts，国内网络下会静默失败并拖慢首屏，已删）：

- `--serif` 标题与正文叙事（Noto Serif SC → 宋体）
- `--sans` 界面与导航
- `--mono` 时间、英文小注、元信息

### Logo

双人图形（左：红环头 + 实心身；右：实心圆头 + 线框身），中间一笔相接。早期是用户提供的 PNG/SVG，描摹缺口和接缝红细线已手工修过。

- **内联 SVG `<symbol>`**（`js/components/yx-logo.js`），页面写 `<yx-logo size="30">` 即可复用：零额外请求，`file://` 也能显示，且能直接吃 CSS 变量。
- 不走背景图的原因：背景图读不到页面变量，切主题只能换图，颜色会跳变；内联 SVG 可以给 `fill` 加过渡。
- 双主题中国传统色：

| | 浅色 | 深色 |
|---|---|---|
| 墨 / 月白 | 黛蓝 `#425066` | 月白 `#D4E5EF` |
| 红 / 殷红 | 殷红 `#82111F` | `#B0434F`（墨底提亮，保证轮廓） |

- 尺寸：导航 30px；页脚与阅读浮条按设计**不放**双色图形，只用文字和 `←`、`↑` 这类极简箭头——图标堆满了会显得拥挤。
- favicon 全套：`favicon.svg`（跟随系统深浅）、`favicon.ico`、`favicon-32.png`、`apple-touch-icon.png`、`icon-192/512.png`。

## 导航与响应式

吸顶玻璃导航，高度 `--nav-h: 56px`，滚动后描出底边：

- 品牌（Logo + 期会 + QIHUI）· **此刻**（地点 · 天气 · 时间）· 主导航 · 工具（搜索 / 深浅色 / 菜单）。
- 展开逻辑：`>1080px` 完整；`≤1080px` 收间距；`≤860px` 换汉堡抽屉；`≤700px` 隐藏天气条；`≤560px` 进一步压缩；`≤430px` 抽屉里的英文小注隐去。
- 抽屉：锁 `body` 滚动、焦点进第一条、`Esc` / 点遮罩 / 点链接关闭、拉宽到桌面自动收起。
- 天气与时间：`api.open-meteo.com`，取不到定位就退回温州，结果缓存 30 分钟。

## 内容模型

`js/data.js` 导出 `window.YX_DATA`：

| 键 | 说明 |
|---|---|
| `site` | 站名、`latin`、作者、版权起始年、邮箱、箴言、导航、`columns`、此刻、社交 |
| `posts[]` | `slug / title / date / category / tags / cover / coverAlt / coverCaption / excerpt / blocks[]` |
| `photos[]` | `src / thumb / alt / caption / date / slug` |
| `games[]` | `id / title / kicker / series / cover / alt / date / excerpt / content[]` |

正文是块数组，类型：`p` 段落、`h2` / `h3` 小标题、`quote` 引言（可带 `cite`）、`figure` 图片（`src / alt / caption`）、`list` 列表。

栏目在 `site.columns`（行走 / 日常 / 光影 / 书桌 / 折腾 / 阳台）：`name` 决定归档筛选按钮，`note` 是选中该栏目时的那句话。加栏目只要往数组里加一项。

## 页面功能

- **主题**：`<head>` 内联脚本读 `localStorage.yx-theme`，跟随系统兜底，避免首屏闪白；`?theme=dark` 可免写入地预览某一版。
- **搜索**：`/` 或 `Ctrl/⌘ + K`，检索标题、摘要、分类、标签、正文；回车打开第一条。
- **文章页**：阅读进度条、自动目录（H2）、目录滚动高亮、上一篇/下一章、底部标签、回到顶部。
- **阅读浮条**：滚动超过 240px 后右下角出现「← 返回XX / ↑ 顶部」，滚到页脚自动收起，不与页脚重复。
- **影像灯箱**：点击放大、`←` `→` 翻页、`Esc` 关闭、显示序号。
- **归档筛选**：分类 + 标签，状态写进 URL 便于分享。
- **留言**：纯前端，存在 `localStorage`（`yx-comments:<slug>`），可删除，换设备不同步。
- **渐显**：IntersectionObserver + 700ms 兜底；无 JS 时不会白屏（只有 `<html class="js">` 才隐藏待渐显内容）；`prefers-reduced-motion` 下全部关闭。

## 资源与性能

- 照片从 `Pictures\webM` 导出，长边 1800px 原图 + 720px 缩略图，列表页只用缩略图；`assets/img` 约 4.3 MB。
- 背景音乐 `assets/audio/bgm-web.mp3` 约 6 MB，按需播放，不进首屏。
- 零外部字体、零第三方脚本；组件都是原生 `customElements`，没有运行时框架。

## 部署

- 仓库 `github.com/Houllun/qihui`，`main` 分支，Pages 直接发布到 `https://houllun.github.io/qihui/`。
- `.nojekyll` 关闭 Jekyll，避免下划线开头的文件被忽略。
- 自定义域名 `houlun.link` 通过 EdgeOne 同步，跟随 GitHub 的提交自动更新。
- 页面不发送缓存头，改完 JS/CSS 记得强刷（Ctrl+Shift+R）；验证线上是否已更新，用带查询串的请求探测。

## 加内容

1. **加文章**：往 `posts` 里加对象，`blocks` 用上面的块类型；`inlineCover: true` 时封面图直接排在正文里，不渲染顶部封面条（同一张图不会出现两次）。
2. **加照片**：往 `photos` 里加 `{src, thumb, alt, caption, date, slug}`，缩略图放同一目录。
3. **加游戏记录**：往 `games` 里加对象，卡片链接形如 `/game-detail/?id=<id>`。
4. **加页面**：建 `新页/index.html`，`data-base="../"`，引入 `css/screen.css` 与所需 `js/components/*`，链接一律用 `YX.u()` 生成。
5. **换配色**：只动 `css/tokens.css`；Logo 的颜色是独立的 `--logo-ink` / `--logo-red`，要一起改。

## 已知取舍

- 文章是「一份数据 + 一个模板」，不是每篇一个 HTML：加文章只改一个文件，代价是分享链接要带 `?slug=`，不吃 JS 的爬虫看不到正文。
- 留言存在浏览器本地，不是真评论系统；要真评论得接 Waline、Giscus 之类。
- 图片是 CSS 裁切（`object-fit: cover`）而非 `srcset`，量大时可再做真响应式。
- RSS 的 `<guid>` 在地址目录化时刻意保持不变，否则订阅者会重复收到旧文章。
- 游戏页是全站唯一用无衬线标题的页面（系统字体 + 字重字距做清透感），不依赖外部字体。
