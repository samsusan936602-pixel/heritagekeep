# Codex 提示词 — HeritageKeep 后续工作

> 用法: 复制以下单段提示词，粘贴给 Codex。
> 工作目录: `E:\web\web43`
> 项目完整背景见同目录 `HANDOFF.md`（先让它读这个文件）。

---

## 提示词 A: 全量背景加载 + 现状确认

```
先读 E:\web\web43\HANDOFF.md，这是完整交接文档，包含项目背景、技术栈、
设计系统、业务死规定、合规要点、数据规范、已知遗留事项和验证命令。
读完后执行：
1. npx next build 验证当前 104 页构建通过
2. 简要列出你理解的：项目是什么、技术栈、3 条最重要的业务死规定
3. 不要做任何修改，只确认理解
```

## 提示词 B: 上线准备（推荐第一项任务）

```
继续操作 E:\web\web43（背景见 HANDOFF.md）。

执行上线准备工作：
1. config/site.ts 中占位符检查：列出所有 [COMPANY_NAME]/[ADDRESS]/[PHONE]
   占位符，并询问我提供真实值
2. 全站搜索 Unsplash 图片引用（Hero、BrandStory 等），列出需替换项
3. 检查 sitemap.ts、robots.txt、icon.svg、next.config.ts 是否配置正确
4. 检查 package.json scripts，确认 build/dev/lint 命令可用
只做检查和报告，不要修改任何代码
```

## 提示词 C: 单图产品补图（可选优化）

```
继续操作 E:\web\web43（背景见 HANDOFF.md）。

lib/data/products.ts 中有 54 个产品只有 1 张图片。lib/data/scraped-products.json
有 160 个未使用的原始抓取产品（含完整图片列表）。

任务：
1. 写脚本分析 scraped-products.json 中未被 products.ts 使用的产品，
   找 2+ 图且与现有单图产品同分类的候选
2. 为单图产品从候选池补充图片（必须真实：图片 URL 来自同一 Shopify CDN
   且文件名/路径与产品相关，禁止编造 URL）
3. 无合适候选的产品保持 1 图（真实图片优于凑数）
4. 修改后用 HANDOFF.md §11 的检查方法 + npx next build 验证
5. 报告：补充了多少、哪些未能补
```

## 提示词 D: 后端接入（大规模任务）

```
继续操作 E:\web\web43（背景见 HANDOFF.md）。

当前为静态前端，表单提交处有 // API placeholder: POST /api/... 注释。
需要接入真实后端。先阅读以下文件了解现状：
- app/checkout/page.tsx（三步结账表单）
- app/auth/login/page.tsx、app/auth/register/page.tsx
- app/contact/ContactContent.tsx
- components/sections/Newsletter.tsx
- app/checkout/confirmation/page.tsx（当前 Math.random 生成订单号）

计划要求：
1. 先向我提出架构方案（自建 API vs Supabase vs 其他），附推荐理由
2. 方案确认后实施：订单/用户/联系表单/订阅接口
3. 支付接 Stripe（Checkout Session 或 Elements）
4. 完成后 npx next build 验证
```

## 提示词 E: 代码质量复核（上线前）

```
继续操作 E:\web\web43（背景见 HANDOFF.md）。

执行上线前终审，逐项检查并报告（只报告，不修改）：
1. 全站无 console.log / debug 残留
2. 无社媒链接（twitter/facebook/instagram/youtube）
3. 无 "30-day" 退货字样（Terms 仲裁 opt-out 除外）
4. 无硬编码 support@heritagekeep.com 之外的邮箱
5. 无 demo/placeholder/Coming Soon 可见文字
6. 所有页面 metadata title 使用 ${siteConfig.name} 而非硬编码
7. 产品数据：81 产品、slug 唯一 kebab-case、分类均衡、无占位 tag
8. PaymentIcons 纯 SVG 无文字
9. CookieBanner 单按钮
10. 无障碍：img alt、button aria-label、focus-visible
```

## 提示词 F: git 初始化（当前 0 commits，需先做）

```
在 E:\web\web43 执行 git 初始化提交：
1. 创建 .gitignore（含 node_modules/.next/next-env.d.ts 等）
2. git add + git commit，消息遵循 Conventional Commits
3. 提交后 git log --oneline 确认
注意：不要推送，除非我明确要求
```

---

## 常用提示词片段（快速复用）

- **构建验证**: `在 E:\web\web43 运行 npx next build，确认 104 页构建成功且 TS 零错误`
- **产品数据检查**: `在 E:\web\web43 用 .mjs 脚本检查 lib/data/products.ts：产品数、slug 唯一性、分类分布、占位 tag（不要用 node -e 内联）`
- **单页修复**: `在 E:\web\web43 修复 <文件路径>:<行号> 的问题：<问题描述>。改完跑 npx next build`
- **政策修改**: `在 E:\web\web43 修改 <政策页>：<需求>。注意保持 7 天退货、metadata 用 ${siteConfig.name}、交叉引用用 <Link>`

---

## 给 Codex 的注意事项

1. **PowerShell 环境**: 禁止 `node -e "..."` 内联脚本（引号会报错），一律写 `.mjs` 文件执行
2. **产品图片**: 只允许使用 scraped-products.json 和现有 products.ts 中的真实 URL（Shopify CDN），禁止编造
3. **死规定**: 无社媒、有 $4.99 引流品、7 天退货、产品≥70 分类均匀、支付图标无文字
4. **改动最小化**: 单点修复直接编辑，大面积改动先给方案
5. **每次修改后**: 必须 `npx next build` 验证
