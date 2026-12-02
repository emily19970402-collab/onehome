# One Home：给 Antigravity 的设计工作规则

> 这份文件 Antigravity 每次都会读。写给负责 **UI / UX 设计** 的 AI 助手。
> 后端（数据库、接口、登录、核实、上传）由 Claude 负责。两边改同一个仓库，**请严格按下面的分工做**，否则合并时会互相覆盖。

## 1. 项目是什么
One Home：只给马来西亚注册房产中介（REN / REA / PEA，经 LPPEH 核实）刊登房源的网站。
买家搜索房源，一键 WhatsApp 联系中介。三种语言：中文（zh）、English（en）、Bahasa Melayu（ms）。
技术：Next.js 15（App Router）+ React 19 + Supabase，部署在 Vercel。**没有用 Tailwind**，样式全在两个 CSS 文件里。

## 2. 分支规则（最重要）
- 只在 **`design/antigravity`** 分支上工作和推送。
- **不要**推送到 `main`（正式网站）或 `backend/*` 分支，**不要**自己合并、rebase 或 force push。
- 改好一个页面就提交一次，提交说明用 `design: <页面>：<改了什么>` 开头，例如 `design: 搜索页：房源卡改成两栏`。
- 合并到 `main` 前由 Claude 检查，确认没有改坏表单、接口和数据库逻辑。

## 3. 可以改 / 不能改

### ✅ 可以改
| 范围 | 说明 |
|---|---|
| `app/globals.css`、`app/site.css` | 全部样式。可以重写，可以拆成更多 CSS 文件（在 `app/[locale]/layout.tsx` import）。保留 `:root` 里的变量名（`--brand`、`--accent` 等），可以改值、加新变量。 |
| `app/[locale]/**/page.tsx`、`Header.tsx` 等页面 | 布局、HTML 结构、`className`、图标、排版、加装饰元素。 |
| 新建 `app/components/` | 放纯展示用的组件（卡片、按钮、徽章、页脚、图标）。 |
| `public/` | 标志、图标、插图、favicon。 |
| `lib/*-i18n.ts`（`i18n.ts`、`site-i18n.ts`、`agent-i18n.ts`、`listing-editor-i18n.ts`） | **只能新增**界面文字的键，**三种语言都要加**。不要删除或改名现有的键（代码和错误代码靠它们）。改现有文案前先问老板。 |
| 字体 | 用 `next/font/google` 加载 Plus Jakarta Sans 和 Noto Sans SC（在 `app/[locale]/layout.tsx`）。 |

### ⛔ 不能改
- `app/api/**`：所有接口。
- `lib/` 里的逻辑文件：`supabase*.ts`、`listings.ts`、`validation.ts`、`agent-validation.ts`、`listing-validation.ts`、`agent-session.ts`、`agent-docs.ts`、`admin.ts`、`iphash.ts`、`slots.ts`、`compress-photo.ts`。
- `supabase/**`：数据库迁移和测试数据。
- `package.json`、`package-lock.json`、`next.config.ts`、`tsconfig.json`、`vercel.json`、`.env*`。需要加套件（例如图标库）**先问**，不要自己装。
- 页面里的 `generateMetadata`、`dynamic`、`revalidate`、`notFound()`、数据读取（`await getListing(...)`、`searchListings(...)` 等）。

### ⚠️ 客户端组件（文件第一行是 `"use client"`）只能改外观
这些文件有表单和上传逻辑：`PreRegisterForm.tsx`、`AgentRegisterForm.tsx`、`LoginForm.tsx`、`VerifyPanel.tsx`、`ListingEditor.tsx`、`AdminAgents.tsx`、`WhatsAppButton.tsx`。
- 可以改：JSX 的排版、`className`、包装用的 `<div>`、图标、间距。
- **不能改**：`useState` / `useEffect` 逻辑、`fetch` / `authedFetch` 调用、提交的资料（payload）、输入框的 `name` 属性、`type="checkbox" name="pdpa"`、隐藏的防机器人栏位 `<div className="hp">`（必须保持隐藏）、错误代码对照（`t.errors[...]`）。
- 搜索页的筛选是普通 `<form method="get">`，输入框的 `name`（`purpose`、`state`、`q`、`type`、`min`、`max`、`beds`、`sort`）不能改，网址参数靠它们。

## 4. 品牌规范（t015 初稿，老板还没最终确认）
- **颜色**：主色深青 `#0F5C5C`（可靠，不撞 PropertyGuru 的红和 EdgeProp 的绿）；辅色暖橙 `#F28C28`（按钮、创始会员徽章）；背景 `#F7F5F0`；文字 `#1F2933`；核实 / 成功 `#2E9E5B`；警示 `#D64545`。
- **按钮**：橙底配**深色字**（白字对比度不够）。WhatsApp 按钮保持 WhatsApp 绿 `#25D366`。
- **字体**：英文 / 马来文 Plus Jakarta Sans（标题 700，正文 400）；中文 Noto Sans SC；价格用等宽数字（`font-variant-numeric: tabular-nums`）。
- **标志**：还没定。方向 A 屋顶线条变成聊天气泡；方向 C 房子外框带勾号（盾牌屋）。**老板选定前，继续用现在的“1”字方块**，不要自己定稿标志。
- **语气**：简单、直接、专业。不用“最便宜”“第一”“保证”之类夸大用语，不点名竞争对手。
- **不要用**：真人照片（除非老板提供并有授权）、来路不明的图片、其他房产网站的截图或品牌元素。

## 5. 页面与优先级（按 t016 线框说明）
全部**手机优先（360px 宽）**，桌面版同结构加宽。

| 优先 | 页面 | 网址 | 要点 |
|---|---|---|---|
| 1 | 创始会员预登记 | `/zh/founding` | 已上线，中介最先看到。首屏、三个卖点、配套表、登记表、条款、FAQ。 |
| 1 | 搜索 | `/zh/search` | 顶部固定筛选条（租 / 买、价格、房型、房间、更多）；房源卡：照片、价格大字、标题、地区、房间 / 浴室 / 面积、核实徽章；推广房源标“推广”。 |
| 1 | 房源详情 | `/zh/listing/<id>` | 照片可横滑；价格与地址；资料表；描述；底部固定栏：中介姓名 + 注册号 + 公司 E 号 + 大的“WhatsApp 询问”按钮。 |
| 2 | 中介注册 / 登录 / 核实 | `/zh/agent/register`、`/agent/login`、`/agent/verify` | 表单清楚、错误提示显眼、核实状态一眼看懂。 |
| 2 | 刊登房源 | `/zh/agent/listings/new` | 三语分页切换、照片排序（第一张是封面）、未核实时的提示。 |
| 3 | 管理员核实 | `/zh/admin/agents` | 内部页面，只有中文，能用就好。 |
| 以后 | 首页、定价页、中介后台总览 | 还没有代码 | 先不要建页面；可以在设计稿里画。 |

三种语言都要检查：中文字较短、马来文和英文较长，按钮和标签不能溢出。

## 6. 规定
- **所有看得到的文字都来自字典**（`getDict` / `getSiteDict` / `getAgentDict` / `getEditorDict`），不要在页面里写死中文或英文。管理员页面例外。
- **无障碍**：文字对比度至少 4.5:1；按钮至少 44×44px；图片要有 `alt`；保留 `aria-*` 和 `role`。
- **核实徽章**只显示在已核实的中介和房源上（代码已经这样判断），不要放在宣传图里暗示“全部已核实”。
- 图片：`<img>` 可以继续用；要换 `next/image` 先问（Supabase 图片网址要另外设定）。

## 7. 完成一页后要做的检查
1. `npm run build` 必须通过（会顺便检查 TypeScript）。
2. `npm run dev`，在 **360px** 和 **1280px** 宽度下看 `zh`、`en`、`ms` 三个版本。
3. 表单还能提交、错误提示还会显示、语言切换还能用。
4. 截图放进提交说明或 Antigravity 的 walkthrough，方便老板和 Claude 检查。

### 没有数据库时的情况
本地或预览网址如果没有连 Supabase，搜索页会显示“系统还在设置中”，房源详情会 404。这是正常的。
要看到测试房源，需要老板在 Supabase 执行 `supabase/migrations/002–004` 和 `supabase/seed/dev_seed.sql`（7 条虚构测试房源），并在本地 `.env.local` 填 Supabase 网址和 key（不要提交 `.env.local`）。

## 8. 有疑问时
不确定能不能改，就**不要改**，在提交说明或对话里写下问题，交给老板转给 Claude。
