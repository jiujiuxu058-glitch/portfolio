# 徐尧 · 人间拾光 | Portfolio

沉浸式个人作品集网站。项目以 React Three Fiber、GSAP 和 CSS 3D 构建，将简历与作品集材料拆成八间可探索的房间。

首屏入口双门与长廊均使用实时 3D。滚动会让镜头平滑前行，靠近门时自动侧望；悬停时门叶部分打开，点击后镜头转向门内并完成纸页转场。八扇主题门之后仍可继续前行，长廊、灯带与导览员会跟随镜头延伸。

## 本地运行

```bash
pnpm install
pnpm dev
```

生产构建：

```bash
pnpm build
pnpm preview
```

## GitHub Pages 部署

项目使用相对资源路径，可部署在 GitHub Pages 项目子路径下。仓库已包含 `.github/workflows/deploy-pages.yml`，推送到 `main` 分支后会自动构建并发布 `dist`。

- 线上地址：https://jiujiuxu058-glitch.github.io/portfolio/
- 代码仓库：https://github.com/jiujiuxu058-glitch/portfolio

首次启用：

1. 在 GitHub 仓库的 **Settings → Pages** 中将 Source 设为 **GitHub Actions**。
2. 推送到 `main`，等待 `Deploy portfolio to GitHub Pages` 工作流完成。
3. 访问 `https://jiujiuxu058-glitch.github.io/portfolio/`。

更新内容：

```bash
git add .
git commit -m "Update portfolio"
git push
```

推送后无需手动构建，GitHub Actions 会自动重新发布。

## Cloudflare Pages

Cloudflare Pages 可直接连接 GitHub 仓库并自动部署：

- Production branch：`main`
- Build command：`pnpm build`
- Build output directory：`dist`
- Node.js version：`22`
- Package manager：`pnpm 11.25.0`
- Production URL：https://xuyao-portfolio-1ql.pages.dev/

每次向 `main` 推送后，Cloudflare Pages 会自动执行构建并发布生产版本；其他分支可生成预览部署。

## 内容结构

1. 拾光序厅：个人信息、教育与联系方式
2. 回声练习室：后藤三玖
3. 上岸星图：我是土土小淘气
4. 晨光食集：淮安菲尔餐饮
5. 雨夜留声所：1123 民谣酒馆
6. 千灯舞台：校园经历
7. 气氛档案室：国家社科基金项目
8. 技忆花园：技能特长

## 素材与完整性

- `房间图片.docx` 的 40 张图片全部转换为 WebP 并进入对应房间。
- 4 张人像图单独保留，并作为个人档案中的真实素材。
- 作品集 PDF 的 84 个嵌入图像对象均已提取至 `public/assets/portfolio`。
- 画廊中的图片统一使用 `object-fit: contain`，不裁切原始内容。
- 每个房间的图片工具栏都可打开“全部原始素材”：40 张房间图、4 张人像图和 84 张嵌入图，共 128 张，均可独立放大与前后翻阅。
- 主要文本与数字以简历和作品集 PDF 为来源，不生成虚构项目或数据。

素材预处理脚本位于 `scripts/prepare_assets.py`。
