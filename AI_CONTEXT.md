# AI Context — min9's Blog

> 给 AI 助手（和未来的自己）看的项目速查。最后更新：2026-11-22。

## 项目概况

- **Hugo v0.161.0（extended）** 静态博客，主题 [hugo-theme-stack](https://github.com/CaiJimmy/hugo-theme-stack) **v4.0.2**（Git submodule，位于 `themes/stack`）
- 线上地址：https://mingyue91.github.io/ming91/
- 仓库：`git@github.com:mingyue91/ming91.git`（本地 remote 目前是带 token 的 HTTPS 形式），默认分支 `main`
- 部署：push 到 `main` → GitHub Actions 构建 → GitHub Pages
- 作者：min9 (mingyue91)｜语言：zh-cn｜每页 10 篇

## 目录速览

```
.
├── hugo.toml                  # 站点配置：菜单、侧边栏、组件、分类法、高亮、图片处理
├── content/
│   ├── posts/                 # 23 篇文章
│   ├── docker/                # Docker 学习路径：_index.md + cards.md + learn.md + _content.gotmpl（自动生成课程页）
│   └── page/                  # 独立页：search（html+json）/ archives（按年归档）/ about
├── data/
│   └── docker/
│       ├── curriculum.yaml    # 课程/测验/等级/徽章的唯一数据源
│       ├── labs.yaml          # 12 关终端任务：命令验收 check + 三级提示
│       ├── path.yaml          # 文章学习地图：6 阶段 + 17 篇归类（guide/manual）
│       └── cards.yaml         # 36 张知识卡牌 + 卡包概率/保底/碎片
├── i18n/zh.toml               # 覆盖主题中文词条（新增 widget.series.title）
├── layouts/                   # 覆盖主题的模板（首页 / 404 / 卡片 / 侧边栏 / PDF 按钮 / 课程页）
│   ├── docker/                # section.html（课程首页）、page.html（关卡页）、cards.html（卡牌图鉴）、map.html（学习地图）
│   ├── _markup/               # render-codeblock（代码块增强）
│   ├── _partials/article/components/series.html  # 文章顶部「系列目录」折叠卡
│   ├── _partials/article/components/docs.html    # 文章末尾「官方文档」外链区块（读 front matter `docs`）
│   └── _partials/docker/      # course-data / labs-data / cards-data（注入 JSON）
├── assets/
│   ├── scss/custom.scss       # 1300+ 行定制样式（并 import docker-course.scss）
│   ├── scss/docker-course.scss
│   ├── ts/custom.ts           # 站点脚本入口（代码块 + 课程）
│   ├── ts/docker-course.ts    # 课程页面编排（首页/关卡/结算）
│   ├── ts/docker-state.ts     # 状态与纯逻辑（XP/等级/徽章/星级/卡牌）
│   ├── ts/docker-sim.ts       # Docker 命令模拟器（状态机 + 断言）
│   ├── ts/docker-lab.ts       # 终端 UI（任务打勾/提示/历史命令）
│   ├── ts/docker-cards.ts     # 卡牌掉落/抽卡/图鉴/记忆闪卡
│   ├── ts/docker-ui.ts        # Toast / 彩纸 / 文案工具
│   ├── ts/gallery.ts          # 覆盖主题 gallery，兼容 <picture>
│   ├── icons/copy.svg
│   └── jsconfig.json          # TS 路径别名指向主题 assets
├── static/
│   ├── avatar.jpg             # 400px 压缩版，侧边栏头像
│   ├── favicon.ico            # 16/32/48 多尺寸
│   ├── apple-touch-icon.png   # 180px
│   ├── og-default.jpg         # 1200×630 默认分享卡片
│   └── js/                    # home-filter / code-copy
├── themes/stack/              # 主题子模块（勿手改，升级用 git submodule update）
├── .github/workflows/deploy.yml
└── public/                    # 构建产物（gitignore）
```

## 内容结构（28 篇，2026-05-17 ~ 2026-11-30）

| 文件 | 日期 | 分类 | 标题 |
|---|---|---|---|
| `docker-troubleshooting.md` | 2026-11-30 | 容器技术 | 容器起不来怎么查：一套可复用的排障路径 |
| `docker-compose-file.md` | 2026-11-30 | 容器技术 | Compose 文件怎么写：一份 compose.yaml 的完整语法拆解 |
| `docker-network-modes.md` | 2026-11-30 | 容器技术 | Docker 网络模式：bridge、host、none、container 到底怎么选 |
| `docker-image-layers.md` | 2026-11-30 | 容器技术 | Docker 镜像分层：为什么改一行代码，构建从 3 分钟变成 3 秒 |
| `docker-project-structure.md` | 2026-11-30 | 容器技术 | Docker 项目入门：一个真实应用的项目结构与容器化思路 |
| `aws-alb-intro.md` | 2026-07-27 | 云计算 | AWS ALB 入门：应用负载均衡器核心架构指南 |
| `python-list-comprehension.md` | 2026-07-03 | 编程与工具 | Python 列表推导式详解 |
| `dockerfile-basics.md` | 2026-06-10 | 容器技术 | Dockerfile 基础概念、用法与扩展 |
| `docker-run-parameters.md` | 2026-06-08 | 容器技术 | Docker run 启动参数详解 |
| `dockerfile-reference.md` | 2026-05-27 | 容器技术 | Dockerfile 指令详解 |
| `docker-container-commands.md` | 2026-05-27 | 容器技术 | Docker 容器管理命令详解 |
| `docker-image-commands.md` | 2026-05-27 | 容器技术 | Docker 镜像管理命令详解 |
| `docker-storage-network.md` | 2026-05-27 | 容器技术 | Docker 存储与网络命令详解 |
| `docker-compose-commands.md` | 2026-05-27 | 容器技术 | Docker Compose 命令详解 |
| `docker-advanced-usage.md` | 2026-05-26 | 容器技术 | Docker 高级用法：入门之后该学什么 |
| `docker-volume-bind-mount.md` | 2026-05-26 | 容器技术 | Docker 数据持久化：Volume 与 Bind Mount 实战 |
| `docker-add-user-to-group.md` | 2026-05-25 | 容器技术 | 如何将当前用户添加到 Docker 组？ |
| `docker-mysql-deploy.md` | 2026-05-25 | 容器技术 | Docker 部署 MySQL 完整指南 |
| `opencode-github-push.md` | 2026-05-25 | 编程与工具 | 如何使用 OpenCode 连接 GitHub 仓库并完成推送 |
| `aws-2026-updates.md` | 2026-05-22 | 云计算 | AWS 2026 年度更新汇总（截至 5 月） |
| `aws-database-rds-dynamodb.md` | 2026-05-22 | 云计算 | AWS 数据库服务详解：RDS 与 DynamoDB |
| `aws-s3-intro.md` | 2026-05-22 | 云计算 | Amazon S3 入门：对象存储基础 |
| `aws-storage-overview.md` | 2026-05-22 | 云计算 | AWS 存储服务全景（**置顶** `pinned: true`） |
| `docker-intro.md` | 2026-05-19 | 容器技术 | Docker 入门：从零理解容器化技术 |
| `aws-iam-intro.md` | 2026-05-18 | 云计算 | AWS IAM 入门：身份与访问管理基础 |
| `aws-iam-policy.md` | 2026-05-18 | 云计算 | AWS IAM 策略完全指南 |
| `aws-s3-policy-examples.md` | 2026-05-18 | 云计算 | Amazon S3 策略示例：从入门到进阶 |
| `cloud-intro.md` | 2026-05-17 | 云计算 | 云计算入门 |

统计：`云计算` 9 篇 ｜ `容器技术` 17 篇 ｜ `编程与工具` 2 篇

两个系列（`series` 分类法 + `series_weight` 排序）：
- `Docker从入门到实战` 17 篇：入门 → **项目结构** → 用户组权限 → Dockerfile 基础 → **镜像分层** → 指令速查 → 镜像命令 → 容器命令 → run 参数 → **网络模式** → 存储网络 → 数据持久化 → **Compose 语法** → Compose 命令 → MySQL 实战 → **排障方法论** → 进阶
- `AWS从入门到实战` 9 篇：云计算入门 → 存储全景 → S3 → S3 策略 → IAM → IAM 策略 → 数据库 → ALB → 年度更新

> 注意：课程 `/docker/` 目前仍是 12 关（`curriculum.yaml` 未收录 `docker-project-structure` 及 4 篇新专题），与系列 17 篇存在篇数差；这些文章作为阅读篇存在，未配终端关卡，在学习地图里对应位置不留「练终端」按钮。
>
> 17 篇在阅读上分两类：**主线教程 11 篇**（1/2/3/4/5/10/12/13/15/16/17）与**参考手册 6 篇**（6 指令速查、7 镜像命令、8 容器命令、9 run 参数、11 存储网络、14 Compose 命令）。手册不要求顺读，`/docker/learn/` 与文章顶部目录都用虚线/「手册」标签弱化它们。

## Front Matter 规范

```yaml
---
title: "文章标题"
description: "摘要（会显示在卡片副标题上）"
date: 2026-07-27T00:00:00+08:00
slug: kebab-case-name
categories: ["容器技术"]         # 单分类，取第一个作为卡片分类
tags: ["dockerfile", "镜像"]
series: ["Docker从入门到实战"]   # 可选；系列名不写空格，避免 URL 编码
series_weight: 3                 # 可选；系列内阅读顺序，从 1 开始
pinned: true                     # 可选，置顶到列表最前
draft: false
---
```

## 分类与标签

| 分类 | 导语（写在分类 `_index.md` 的 `description`） |
|---|---|
| 云计算 | AWS 入门与常用服务：IAM、S3、RDS / DynamoDB、ALB、存储选型 |
| 容器技术 | Docker 从入门到实战：Dockerfile、镜像与容器命令、存储与网络、Compose |
| 编程与工具 | Python 等语言笔记，以及 OpenCode 这类效率工具 |
| Linux | 从零开始的 Linux 入门：命令行、文件系统、权限、dnf/yum、vi、监控 |

标签约定：**不使用 `入门` / `进阶` / `docker` / `aws` / `工具` 这类噪音标签**（几乎每篇都打 = 没有检索价值）；同义词统一（`mysql` 不写 `MySQL`，`security` 并入 `安全`）；`容器` 只保留在讲容器本身的那两篇。

Linux 内容写作约定：
- **示例环境**：服务器 ESXi 虚拟化 → 虚拟机 CentOS Stream 9 → SSH 远程连接（Windows 客户端）。
- **示例 IP**：占位用 `10.255.30.xxx`（不写 `192.168.x.x`）。
- **编辑器**：统一写 `vi`（CentOS 9 里 `vi` 即指向增强版 vim），不写 `vim` 作为操作命令。
- **包管理**：dnf 与 yum 双轨说明——新系统（CentOS 8/9、RHEL 8/9）用 dnf，老系统（CentOS 7 及更早）用 yum，两者语法一致；并详配国内镜像源（阿里云 / 清华 / 中科大，备份 → 改 baseurl → 清缓存重建）。

## 自定义功能（相对原主题的改动）

| 功能 | 相关文件 |
|---|---|
| **首页搜索框**（置顶，无分类 Tab） | `layouts/home.html`、`static/js/home-filter.js`、`assets/scss/custom.scss` |
| 客户端筛选：搜索框按标题/摘要/标签关键词实时过滤，搜索时隐藏分页 | `static/js/home-filter.js` |
| **独立搜索页**（Hugo 输出 `search/index.json`，前端 `search.tsx` 检索） | `content/page/search/index.md`（`outputs: html + json`）、`layouts/page/search.html` |
| **萌系 404** + 搜索框回退 | `layouts/404.html` |
| 侧边栏覆盖（头像/菜单/主题切换/语言切换） | `layouts/_partials/sidebar/left.html` |
| 文章卡片覆盖（更新徽章、分类色块、标签） | `layouts/_partials/article/components/details.html` |
| 文章页覆盖（桌面端 TOC 侧栏） | `layouts/_partials/article/article.html` |
| 文章底部**「打印 / 导出 PDF」**按钮：直接 `window.print()`，由 `@media print` 样式排版（矢量文字、可选中；2026-10-24 起不再依赖 html2pdf） | `layouts/_partials/article/components/footer.html`、`assets/scss/custom.scss` |
| **代码块复制按钮**（SVG 图标 + Toast 提示） | `static/js/code-copy.js`、`assets/icons/copy.svg`、`assets/scss/custom.scss` |
| **代码块放大阅读**：每个代码块头部「放大」按钮，点击弹出全屏遮罩层（语言标签 + 复制 + 关闭，Esc/点击遮罩关闭，body 锁滚动，移动端全屏铺满，超长代码弹层内滚动） | `layouts/_markup/render-codeblock.html`、`assets/ts/custom.ts`（`zoomCode`）、`assets/scss/custom.scss`（`.code-zoom-*`） |
| 全局脚本注入 | `layouts/_partials/head/custom.html` |
| 图标与默认社交卡片：favicon(16/32/48)、apple-touch-icon(180)、og:image(1200×630) | `layouts/_partials/head/custom.html`、`static/favicon.ico`、`static/apple-touch-icon.png`、`static/og-default.jpg` |
| RSS 只输出摘要；tag/category 不再各自生成 RSS | `layouts/rss.xml`、`hugo.toml`（`[services.rss] limit = 10`、`[outputs] term = ["HTML"]`） |
| 文章页 JSON-LD `BlogPosting`（标题/描述/时间/作者/封面/标签） | `layouts/_partials/head/custom.html` |
| `robots.txt`（放行全部并指向 sitemap） | `layouts/robots.txt`、`hugo.toml`（`enableRobotsTXT = true`） |
| 首页底部外链（AWS 控制台 / Qwen / gal.saop.cc） | `layouts/home.html` |
| 独立页：归档（主题 `archives` 布局，按年份分组）/ 关于 | `content/page/archives/index.md`、`content/page/about/index.md` |
| **文章系列**：文章页顶部显示「系列 · 第 N / M 篇 · 上一篇 / 下一篇」，系列落地页 `/series/<名称>/` | `layouts/_partials/article/components/series.html`、`layouts/_partials/article/article.html`、`content/series/*/_index.md`、`assets/scss/custom.scss` |
| **毛玻璃视觉**：`body` 三团柔光渐变（fixed）+ 中间板块 `backdrop-filter`；浅色/暗色两套 `--glass-*` 变量，移动端降低模糊半径，打印时强制白底 | `assets/scss/custom.scss` |
| **点状分页**：底部页码改为居中小圆点（当前页为长条），去掉数字页码与跳转弹窗；页数 >5 时中间只留当前页附近 3 个并显示省略条 | `layouts/_partials/pagination.html`、`assets/scss/custom.scss` |
| **代码块增强**：语言标签、>6 行自动行号（Chroma 表格）、复制按钮、>30 行折叠；`noClasses = false` 让浅色模式用浅色代码配色 | `layouts/_markup/render-codeblock.html`、`assets/ts/custom.ts`、`assets/scss/custom.scss`、`hugo.toml` |
| **系列聚合页 + 侧边栏 Widget**：`/series/` 系列卡片；首页侧边栏按文章数显示系列 | `layouts/series/taxonomy.html`、`layouts/_partials/widget/series.html`、`i18n/zh.toml` |
| **图片优化**：AVIF → WebP → JPG 的 `<picture>` srcset；LQIP blur-up 占位（CSS 变量 `--lqip`）；GIF 跳过转码 | `layouts/_partials/helper/responsive-image.html`、`layouts/_partials/helper/image-placeholder.html`、`layouts/_partials/article/components/header.html`、`assets/ts/gallery.ts`、`hugo.toml`（`[imaging]`） |
| **Docker 学习路径**：12 关课程框架（章节、XP、等级、徽章、连击、自测），见下节 | `data/docker/curriculum.yaml`、`content/docker/*`、`layouts/docker/section.html`、`page.html`、`assets/ts/docker-course.ts`、`docker-state.ts` |
| **终端实验室**：网页里的 Docker 模拟终端，敲命令达成目标才通关；任务自动打勾、三级提示、步数评分、星级 | `data/docker/labs.yaml`、`layouts/docker/page.html`、`assets/ts/docker-sim.ts`、`docker-lab.ts` |
| **卡牌图鉴**：通关掉主题卡，2★+/满分开卡包，稀有度/保底/碎片合成，记忆闪卡复习 | `data/docker/cards.yaml`、`layouts/docker/cards.html`、`content/docker/cards.md`、`assets/ts/docker-cards.ts` |
| **学习地图**：17 篇文章按 6 个阶段重排，教程走主线、6 篇参考手册虚化标记，标注阶段时长与是否有终端关卡 | `data/docker/path.yaml`、`layouts/docker/map.html`、`content/docker/learn.md`、`assets/scss/docker-course.scss` |
| **文章系列目录**：文章顶部折叠卡显示全系列篇目、当前篇高亮（左侧色条）、手册标记、进度条 | `layouts/_partials/article/components/series.html`、`assets/scss/custom.scss` |
| **官方文档外链**：17 篇 Docker 文章末尾「官方文档」卡片，共 53 条经核实的官方链接（标题 + 一句话说明 + URL，打印可见），数据写在 front matter `docs:`；无该字段的文章不渲染 | `layouts/_partials/article/components/docs.html`、各文章 front matter、`assets/scss/custom.scss` |
| 定制样式（搜索框、分类胶囊、卡片 hover、PDF 按钮、打印样式、系列卡片、移动端适配） | `assets/scss/custom.scss`（1300+ 行） |

主菜单（`hugo.toml`）：首页 `/`、Docker 学习 `/docker/`、归档 `/archives/`、关于 `/about/`，均带图标。
分类页的导语取自分类 `_index.md` 的 `description` 字段（主题 `list.html` 不渲染 `.Content`）。

`hugo.toml` 中的关键参数：`paginate = 10`、侧边栏头像 `/avatar.jpg`、副标题「二次元 & 技术」、首页组件 `categories` + `series` + `tag-cloud`、文章页组件 `toc`、配色 `scheme = "auto"`；`[markup.highlight] noClasses = false`；`[imaging]` 配置 AVIF/WebP/JPEG 质量。

## Docker 学习路径（课程 + 终端 + 卡牌）

- **入口**：`/docker/`（主菜单 + 首页顶部横幅）负责「导读 + 实战终端 + 自测」；`/docker/learn/` 是文章学习地图（按阶段读文的顺序）；卡牌图鉴在 `/docker/cards/`。正文仍留在 `/posts/<slug>/`，三套 URL 互不冲突。
- **三份数据源**（改内容只改 YAML）：
  - `data/docker/curriculum.yaml`：章节、关卡、XP、难度、目标、测验、等级、徽章
  - `data/docker/labs.yaml`：每关终端任务 —— `brief`、`init`（预置镜像/卷/网络/compose/权限）、`tasks[].check` 验收、`hints` 三级提示、`referenceSteps` 参考步数
  - `data/docker/cards.yaml`：36 张知识卡（category、rarity、lesson、summary、command）+ 卡包权重/保底/碎片
  - `data/docker/path.yaml`：学习地图的阶段划分与篇目归属（`type: guide` 主线 / `type: manual` 手册）；文章顶部系列目录的「手册」标记也读这里，**加新文章时要同步这条**
- **自动建页**：`content/docker/_content.gotmpl` 生成 `/docker/<lesson-id>/` 并计算上下关；**不要手建课程 md**。
- **文章官方文档**：每篇 Docker 文章 front matter 用 `docs:` 列表维护外链（`title` / `url` / `desc`），渲染在正文末尾、footer 之前；新增文章时同步加，URL 必须是实际可访问的官方页面（docs.docker.com 已改版，`/get-started/` 现跳 `/learn/`，CLI 参考在 `/reference/cli/docker/`，Dockerfile 在 `/reference/dockerfile/`）。
- **玩法规则**：
  - 主路径：在模拟终端完成任务 → 结算；速通路径：自测满分也能结算（但没有星级）
  - 星级：0 提示且步数 ≤ referenceSteps → ★★★；≤1 提示且步数 ≤ 2× → ★★☆；其余 ★☆☆
  - XP：通关 +50；自测全对再 +20（历史最佳不倒退）
  - 掉卡：首次通关必掉该关主题卡；★★ 以上通关或自测满分 +1 卡包；重复卡转碎片，5 碎片合成一张未拥有卡
  - 等级 5 档（0/120/300/500/700）；徽章 9 枚（新增 图鉴收藏家=10 张卡、终端老手=5 关三星）
  - 卡包概率 普通 60 / 稀有 30 / 史诗 9 / 传说 1，连续 9 次未出史诗触发保底
  - 状态存 `localStorage`（键 `docker-course-v1`），旧版状态缺 `cards` 字段会自动补默认值
- **模拟器支持**：`images / pull / rmi / tag / build / run / ps / stop / start / rm / logs / exec / inspect`、`volume ls/create/rm`、`network ls/create/connect`、`compose up/down/ps/logs`，以及 `usermod -aG docker` / `newgrp docker`；未支持命令会给出友好提示。
- **新增一关**：curriculum 加 lesson → labs.yaml 加同名 key 的 tasks/hints → cards.yaml 加至少一张 `lesson: <id>` 的卡。
- **新增卡牌**：往 cards.yaml 的 `items` 里加条目即可，图鉴按 category 自动分组。
- **搜索**：`layouts/page/search.json` 已把课程页与图鉴页纳入索引。

## 部署

`.github/workflows/deploy.yml`：push `main`（或手动 dispatch）→ checkout（`submodules: recursive`）→ `peaceiris/actions-hugo@v3`（0.161.0 extended）→ `hugo` → `actions/upload-pages-artifact@v3`（`./public`）→ `actions/deploy-pages@v4`。

## 常用命令

```powershell
hugo server --buildDrafts      # 本地预览（含草稿）
hugo server                    # 本地预览（仅发布）
hugo                           # 生产构建（不要加 --minify，见下）
git add .; git commit -m "msg"; git push
```

## 已知问题 / 注意事项

1. **Hugo 0.161.0 的 `--minify` 有 bug**，构建只用 `hugo`，CI 里也是不带 minify 的。
2. **中文 `.Summary` 陷阱**：Hugo 按空格分词，中文整段算一个"词"，`.Summary` 会退化成全文（修复前 RSS 单条达 26,000 字符）。生成 RSS/摘要一律用 `description` 或 `| truncate`，别直接用 `.Summary`。
3. **凭据（2026-11-17 已整改）**：remote URL 已改为无 token 的 `https://github.com/mingyue91/ming91.git`，git push 认证交给 Git Credential Manager（全局 `credential.helper = manager`）托管；已删除 `.github/config/github_token`，`setup-git.ps1` 不再注入 token（仅设置干净 HTTPS）。旧 token `ghp_7DD4…7GIg` 已于 2026-11-17 在 GitHub 网页吊销（整改前只存在于本地，未进 Git 历史、未进文章）；首次 push 如提示登录按 GCM 浏览器流程重新认证。审计命令：`git remote -v`、`git config --get credential.helper`。
4. `i18n/zh.toml` 只新增/覆盖少量词条（如 `widget.series.title`），其余仍由主题 `themes/stack/i18n/zh.toml` 提供（Hugo 会合并，不用复制整份）。
5. `public/`、`resources/_gen/`、`.hugo_build.lock` 已被 gitignore，不要提交。
6. **不要手建 `content/docker/*.md` 课程页**：它们由 `_content.gotmpl` 生成，手建会与适配器页面冲突（用 `hugo --printPathWarnings` 可查冲突）。
7. **图片处理缓存**：默认缓存在系统临时目录；若在受限环境里报 `mkdir ... Access is denied`，设置 `$env:HUGO_CACHEDIR` 到项目内再构建（CI 不受影响）。
8. **终端进度不持久化**：模拟终端状态只存在内存里，刷新页面会重置任务清单（已通关/星级/卡牌仍保存在 localStorage）。这是有意的：避免把一次性的终端状态写进存储。
9. **课程数据可篡改**：XP、星级、卡牌都在 localStorage，用户可自行修改；纯学习场景可接受，不要当成绩单。

## 已修复（留档）

- **目录权限（2026-10-24）**：`D:\git库\ming91` 曾属于 `Administrators` 且当前用户无「更改权限」，导致 DSH 沙盒报 `grantWrite(...)` 失败。已用管理员 PowerShell 修正：
  ```powershell
  icacls "D:\git库\ming91" /reset
  icacls "D:\git库\ming91" /grant "*S-1-5-21-1705561848-4019212562-1595756290-1001:(OI)(CI)F"
  ```
  坑：写成 `"${env:USERNAME}:(OI)(CI)F"` 要带花括号；写成 `"$env:USERNAME:..."` 时 PowerShell 会把冒号并入变量名，只剩 `(OI)(CI)F` 传给 icacls，报「无效参数」。
- 根目录孤立图片 `2abd9be97317adcd.webp`、Qoder 占位站点 `task-site/` 已于 2026-10-24 删除。

## 更新记录

- **2026-12-01（功能：代码块放大阅读）**：每个代码块头部新增「放大」按钮，点击弹出全屏遮罩层放大阅读——顶部语言标签 + 复制 + 关闭按钮，Esc 或点击遮罩关闭，body 锁定滚动，移动端全屏铺满，超长代码弹层内滚动。关键坑：① Hugo 的 libsass 不支持 `min(960px,100%)` 混合单位（报 `Incompatible units: '%' and 'px'`），改用 `width:100% + max-width:960px`；② flex 容器里 `overflow:auto` 的子项必须加 `min-height:0` 才会收缩触发滚动，否则长代码底部被截断；③ 弹层用 `height:100%; max-height:90vh` 让 `pre` 获得确定高度。CDP 实测：22 个放大按钮齐全、点击弹出、Esc 关闭、滚动正常。
- **2026-11-30（内容：扩写《云计算入门》）**：`cloud-intro.md` 从 3 句扩到约 180 行，作为 AWS 系列第 1 篇的总纲——补齐「买服务器 vs 租服务」成本对比、NIST 五特征、IaaS/PaaS/SaaS 责任分界线表、CaaS/FaaS 延伸、四种部署模式、Region/AZ/Edge 三个地理概念与跨 AZ 高可用、四种计费方式（按需 / Savings Plans / RI / Spot）与三处账单刺客、六个常见误区、9 篇系列阅读顺序表；新增 `docs:` 4 条官方外链（已逐条抓取核验），修正系列表顺序与第 9 篇遗漏。

- **2026-11-30（排版：首页极简）**：首页中间栏只保留「搜索框 + Docker 学习路径」两块——搜索框置顶，删除 `category-tabs` 分类标签及其筛选逻辑（`home-filter.js` 只剩关键词过滤）；新增 `.home-main` 包裹层，绕过主题 `main.main` 的 `--section-separation` 大间距（原先三块之间各空约 100px），搜索框↔横幅 14px、横幅↔列表 22px；横幅压缩为一行紧凑入口，并修正字号（主题 `html` 为 `62.5%`，即 1rem = 10px，原 0.9rem/0.72rem 实际只有 9px/7.2px）。

- **2026-11-30（内容：补 4 篇专题）**：新增 `docker-image-layers.md`（镜像分层与构建缓存）、`docker-network-modes.md`（四种网络模式）、`docker-compose-file.md`（compose.yaml 语法）、`docker-troubleshooting.md`（容器排障方法论），补齐审计出的四大缺口；4 篇均带 `docs:` 官方外链（共 16 条，链接逐条核验：bridge/host 驱动页、`build/cache`、`compose-file/services`、`container logs|exec|inspect`）。系列扩到 17 篇，`path.yaml` 由 5 阶段改为 6 阶段（新增「网络与数据」「排障与进阶」），9 篇旧文 `series_weight` 顺延。
- **2026-11-30（文章：官方文档链接）**：13 篇 Docker 文章末尾新增「官方文档」卡片，共 37 条外链，按篇目主题对应到 docs.docker.com / dev.mysql.com 的具体页面；每条含标题、一句话说明与完整 URL（便于打印/PDF）。全部链接逐条抓取验证过标题与内容，规避了 Docker 文档站改版后的失效路径（如 `get-started/docker-overview` 已 404）。数据存各篇 front matter `docs:`，模板 `_partials/article/components/docs.html`，无该字段的文章不渲染。
- **2026-11-30（排版：阅读引导）**：新增 `/docker/learn/` 学习地图（`data/docker/path.yaml` 定义 5 阶段，13 篇按阶段重排，教程/手册双轨，标注时长与是否有终端关卡）；文章顶部「系列」卡从「上下篇」升级为可展开的完整篇目目录（当前篇左侧色条高亮 + `aria-current`、手册标签、进度条、跳地图入口），AWS 系列自动兼容无手册标记；课程首页 hero 加入学习地图入口。
- **2026-11-30（内容：项目结构入门）**：新增 `docker-project-structure.md`（系列第 2 篇），从真实项目目录讲「为什么用 Docker + Dockerfile/.dockerignore/compose.yaml/.env 各管什么」，填补"只有概念、没有项目结构"的空档；原 11 篇 `series_weight` 顺延 +1。
- **2026-11-23（终端闯关 + 卡牌图鉴）**：每关新增网页版 Docker 模拟终端（`docker-sim.ts`，支持镜像/容器/卷/网络/Compose 子集 + 权限演练），任务达成才能结算，按提示/步数评 1–3 星；新增 36 张知识卡牌、卡包掉落、稀有度保底、碎片合成与记忆闪卡图鉴页 `/docker/cards/`；徽章扩到 9 枚；保留自测速通路径。jsdom 集成测试覆盖终端通关、掉卡、开包、合成、闪卡、旧状态迁移。
- **2026-11-22（Docker 学习路径）**：新增 `/docker/` 游戏化课程（12 关，Curriculum YAML + Content Adapter 自动建页，XP/等级/徽章/连击/自测全部前端 localStorage）；主菜单与首页横幅入口；站内搜索纳入课程页。
- **2026-11-22（内容/模板优化）**：代码块增强（语言标签、行号、复制、折叠）；系列聚合页 `/series/` 与侧边栏 Widget；图片 AVIF/WebP `<picture>` + LQIP 占位；修复首页无标签文章 `delimit` 报错；`[markup.highlight]` 改为 class 输出。
- **2026-11-17（安全）**：移除明文 token —— remote URL 改为无 token HTTPS、删除 `github_token` 文件、`setup-git.ps1` 停止注入 token；旧 token 已在 GitHub 网页吊销。
- **2026-11-09（清理）**：删掉 `home.html` 里没人用的 `window.__articles` 数组（保留 `window.searchURL`）。
- **2026-10-27（社交）**：侧边栏新增 Bilibili 图标（`assets/icons/brand-bilibili.svg`，取自 Tabler Icons，线条风格与 GitHub 图标一致），关于页补 Bilibili 链接。
- **2026-10-27（视觉：点状分页）**：底部页码从「数字 + 跳转弹窗」改为居中小圆点，当前页显示为长条；`home-filter.js` 依赖的 `.pagination` 类名保留。
- **2026-10-27（视觉：毛玻璃）**：新增柔光渐变背景与中间板块的 `backdrop-filter` 玻璃效果，浅色/暗色各一套变量；打印时回退为白底。
- **2026-10-24（批次 D：分类重构 + 系列）**：分类合并为 云计算 / 容器技术 / 编程与工具，删除「其他」与 `hello-world.md`；新增 `series` 分类法与文章页系列导航；标签清掉 `入门`/`进阶`/`docker`/`aws`/`工具` 并合并同义词；旧分类 URL 用 `aliases` 重定向。
- **2026-10-24（批次 C：信息架构）**：新增「归档」页（按年份分组）与「关于」页；主菜单改为 首页 / 归档 / 关于并加图标。
- **2026-10-24（批次 B：清理与 SEO）**：移除 html2pdf（885 KB）与 `pdf-export.js`，PDF 导出改为 `window.print()`；搜索框补 `<label for>` / `aria-label`；新增 robots.txt 与文章页 JSON-LD。
- **2026-10-24（批次 A：性能与分享）**：RSS 改为只输出摘要（4.6 MB → 27 KB，52 个源 → 6 个）；头像 421 KB → 48 KB；新增 favicon / apple-touch-icon / 1200×630 默认 og:image。
- **2026-10-24**：重写本文件，校准为实际状态（24 篇 / 分类统计 / 自定义功能与文件对应关系 / 已知问题）。
- **2026-07-27**：新增 `aws-alb-intro.md`。
- **2026-07-03**：新增 `python-list-comprehension.md`；修复脚本加载、Favicon、Widgets 与 PDF 导出问题（`a5752f4`）。
- **2026-06-10**：新增 `dockerfile-basics.md`。
- **2026-06-08**：新增 `docker-run-parameters.md`。
- **2026-05-27**：新增 5 篇 Docker 命令系列 + 文章导出 PDF 功能（`static/js/html2pdf.bundle.min.js`、`static/js/pdf-export.js`、`assets/scss/custom.scss` 打印样式）。
