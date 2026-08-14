# HeritageKeep 交接文档 (Handoff)

> 生成日期: 2026-08-14
> 项目位置: `E:\web\web43`
> 交接给: Codex 后续开发

---

## 1. 项目概览

**HeritageKeep** — 家谱/家族档案 (Genealogy & Family Archive) 独立电商网站。
静态前端 + 后端接口预留架构。商品真实抓取自 Shopify 源站，政策面向美国市场。

- **域名**: https://heritagekeep.com (占位)
- **品牌**: 站名 HeritageKeep, 标语 "Preserve Your Family Story"
- **定位**: 博物馆级档案保存用品 (acid-free, lignin-free, PAT certified)

## 2. 技术栈

| 技术 | 版本/说明 |
|---|---|
| Next.js | 16.3.0 (Turbopack, App Router) |
| React | 19 |
| TypeScript | 严格模式 |
| Tailwind CSS | 3.x (自定义色板, 无 shadcn) |
| framer-motion | 动画 |
| Zustand | 购物车/Toast 状态 |
| lucide-react | 图标 |
| 部署 | 静态导出就绪 (next build 产出 104 静态页) |

**环境注意**:
- Windows + PowerShell: 勿用 `node -e` 内联带引号命令 (ParserError)，写 `.mjs` 文件再 `node file.mjs`
- tsconfig 勿设 `target: es5` (Next 16 强制 ES2017)

## 3. 当前状态: 全部完成 ✅

- [x] 设计确认并落地 (色板/字体见 §5)
- [x] 104 静态页构建通过 (81 产品 SSG + 23 页面)
- [x] 9 政策页合规 (美国市场)
- [x] 4 轮深度复核修复完毕
- [x] 排版统一: h1/h2 层级、FadeIn 动画标准化、圆角/间距/容器一致

## 4. 目录结构

```
E:\web\web43\
├── app/
│   ├── page.tsx                 # 首页 (8 sections)
│   ├── layout.tsx               # 根布局 + fonts + metadata
│   ├── sitemap.ts               # SEO sitemap
│   ├── icon.svg                 # favicon
│   ├── shop/page.tsx + ShopContent.tsx
│   ├── product/[slug]/page.tsx + ProductDetail.tsx
│   ├── cart/page.tsx + CartContent.tsx
│   ├── checkout/page.tsx        # 3步表单 (Contact/Shipping/Review)
│   ├── checkout/confirmation/page.tsx
│   ├── auth/login/page.tsx
│   ├── auth/register/page.tsx
│   ├── about/page.tsx
│   ├── contact/page.tsx + ContactContent.tsx
│   ├── faq/page.tsx + FAQItem.tsx
│   └── policies/{shipping,returns,refund,privacy,terms,warranty,
│                 cookies,prop-65,accessibility}/page.tsx
├── components/
│   ├── layout/Header.tsx, Footer.tsx
│   ├── product/ProductCard.tsx
│   ├── cart/CartDrawer.tsx
│   ├── payment/PaymentIcons.tsx   # 7 SVG 支付图标 (无文字)
│   ├── ui/CookieBanner.tsx, Toast.tsx
│   ├── animations/FadeIn.tsx      # 共享动画组件
│   └── sections/ (8个首页区块)
├── lib/
│   ├── data/products.ts           # 81 产品 (主数据源)
│   ├── data/scraped-products.json # 160 原始抓取数据池
│   ├── types.ts                   # Product/SiteConfig 等类型
│   ├── store.ts                   # Zustand 购物车
│   ├── utils.ts                   # formatPrice 等
│   └── motion.ts                  # 共享动画 variants
├── config/site.ts                 # siteConfig + companyInfo (单一配置源)
├── next.config.ts                 # images.remotePatterns
├── tailwind.config.js
├── app/globals.css                # 色板变量 + 组件类
└── public/robots.txt
```

## 5. 设计系统

**色板** (globals.css `:root` 变量 + tailwind.config.js):
- walnut `#3D2B1F` (深胡桃, 主色/按钮)
- gold `#B8860B` (古董金, 强调/链接/hover)
- paper `#F5F0E8` (仿纸底)
- parchment `#EBE3D5` (羊皮纸, 卡片底)
- espresso `#2A1F17` (正文)
- warm-gray `#7A6B5D` (次级文字)
- sage `#5B7553` (成功)
- brick `#9C3D2E` (错误/删除)
- mahogany `#2A1A12` (深背景区)

**字体** (next/font/google):
- Cormorant Garamond (`font-display`) — 标题
- Manrope (`font-body`) — 正文
- Caveat (`font-hand`) — 仅 BrandStory 装饰引用 (1处)

**排版规则**:
- 页面 h1: `text-4xl md:text-5xl font-display font-bold`
- 首页 section h2: `text-3xl md:text-4xl` (与 h1 拉开层级)
- auth 表单页 h1: `text-3xl md:text-4xl`
- 卡片圆角 `rounded-xl`, 图标 chip/筛选 pill/变体 chip `rounded-full`
- 页面容器: 内容页 `max-w-7xl`, 交易页 (cart/contact/checkout) `max-w-6xl`, 政策页 `max-w-3xl`

**动画**: 统一用 `components/animations/FadeIn.tsx` (from: up|none|left|right, delay, large)。
variants 定义在 `lib/motion.ts`。不用 CSS animation utilities。

## 6. 关键业务规则 (死规定, 勿违反)

1. **禁止社媒按钮/链接** — 全站无 twitter/facebook/instagram 等
2. **必须有 $3.99–$6.99 引流品** — 当前: Archival Photo Marking Pen Set $4.99 (id: `entry-marking-pen`, category: preservation-supplies)
3. **退货严格 7 天** — 全站禁止 "30-day" 退货字样 (Terms 中仲裁 opt-out 30 天是合法法律文本, 保留)
4. **产品 ≥70 个, 分类均匀** — 当前 81 个 (14/14/11/18/12/12)
5. **产品数据必须真实** — 图片/描述/价格须与产品强相关; 图片来自 Shopify CDN (0535/4713/9270 与 0673/4669/4401 两个店); 不匹配则删除产品, 从 scraped-products.json 替换
6. **支付图标纯 SVG 无文字** — PaymentIcons.tsx 已有 7 个
7. **Cookie 横幅单按钮 "Got it"** (无接受/拒绝两键)

## 7. 合规政策要点 (全部已实现)

- 7 天退货窗口, 从收货日算 (Returns/Refund 政策)
- Terms: JAMS 仲裁 + 30天 opt-out + 集体诉讼豁免 + 特拉华州法 + 责任限制
- Warranty: 非电子 90 天, 电子 1 年
- Privacy: CCPA + "Do Not Sell My Info" (footer 链接到 privacy#ccpa)
- Prop 65: 化学品列表 + www.P65Warnings.ca.gov 链接, 标题用 `{companyInfo.dbaName}'s Commitment`
- Accessibility: WCAG 2.1 AA
- 政策页交叉引用用 `<Link>` 超链接
- 政策页 metadata title 用 `${siteConfig.name}` 模板字符串
- 政策页 h1: `font-display text-4xl md:text-5xl font-bold text-walnut mb-8`

## 8. 产品数据规范

- 每产品: id (Shopify 13位数字 或 `entry-marking-pen`), slug (kebab-case 唯一), title, description (完整不截断), price, category, images (≥1), variants (≥3, 标题唯一, ≥1 unavailable), tags (有义, 无占位)
- 变体 id: 真实 Shopify variant id 或 `{productId}-N` 模式
- `lib/data/products.ts` 是唯一主数据源; `scraped-products.json` 是未用替换池 (160 产品)
- 分类 slug: `archival-boxes / photo-storage / document-sleeves / preservation-supplies / family-history-journals / heirloom-storage`

## 9. 配置占位符 (上线前必改)

`config/site.ts`:
- `siteConfig.phone` = `[PHONE]`
- `siteConfig.address` = `[ADDRESS]`
- `companyInfo.legalName` = `[COMPANY_NAME]`
- `companyInfo.address` = `[ADDRESS]`
- `companyInfo.phone` = `[PHONE]`
- 邮箱已真实: support@heritagekeep.com

## 10. 已知遗留 / 后续工作建议

### 前端 (可选优化, 非阻塞)
- [ ] 单图产品 54 个 — 可接受 (图真实相关), 如需补图只能从 scraped-products.json 换 2+ 图产品
- [ ] Cart 页商品项无进出场动画 (有入场, 无删除动画) — 可用 AnimatePresence
- [ ] Header 搜索按钮无功能 (UI 占位, 无 search 页) — 需后端
- [ ] `Math.random()` 生成订单号 (confirmation 页) — 需后端替换
- [ ] 邮箱订阅/联系表单/登录注册均为前端占位 — 需后端 API

### 后端接入 (预留位置已标注)
- 表单提交: `// API placeholder: POST /api/...` 注释位置
- 建议: 接 Stripe (checkout), Supabase 或自建 API (auth/orders), Resend (邮件)

### 上线准备
- [ ] 填写 §9 占位符
- [ ] 域名/SSL/托管 (Vercel/Netlify)
- [ ] 替换 Unsplash 图片为自有/授权图 (Hero/BrandStory 2处)
- [ ] Google Analytics / Search Console
- [ ] 首次 `git init` commit (当前仓库 0 commits!)

## 11. 验证命令

```powershell
cd E:\web\web43
npx next build          # 构建验证 (期望 104 页, TS 零错误)
npx next dev            # 开发
```

**数据完整性快速检查** (写 .mjs 执行, 勿 node -e):
```js
// check.mjs
import fs from "node:fs";
const c = fs.readFileSync("lib/data/products.ts", "utf-8");
const slugs = [...c.matchAll(/slug: "([^"]+)"/g)].map(m => m[1]).slice(6);
console.log("products:", slugs.length, "| unique:", new Set(slugs).size);
```

## 12. 复核历史 (前4轮已全部修复)

| 轮次 | 修复内容 |
|---|---|
| R1 | 密码 console.log、Forgot password 链接、截断描述×5、政策交叉引用 Link、Prop65 链接、支付图标重写、ProductCard 截断 |
| R2 | Photo Corners 图/标题匹配、prop-65 标题变量化、cookies 页 Link、占位 tags×4 |
| R3 | 删除 2 个图错配产品 (L-Sleeves/Envelope 图)、换 Reinforced Envelope w/ Sleeve、tag 拼写/双空格、dropfrontbox slug、h1 对比度、离色板颜色、重复价格、uppercase 冲突 |
| R4 | 排版全面统一 (h1/h2 层级、FadeIn 标准化、圆角/间距/容器)、metadata 全部 `${siteConfig.name}`、骨架屏、未用动画清除 |

---

*交接人: opencode (DeepSeek-V4-Flash) | 2026-08-14*
