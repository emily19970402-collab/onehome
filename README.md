# One Home

只给马来西亚注册中介（REN / REA / PEA）刊登的房产网站。

## 现在有什么
- `/zh|en|ms/founding`：创始会员免费预登记页（r102 / t011）
- `/api/preregister`：登记表单接口（服务端校验 → 写入 Supabase）
- `supabase/migrations/001_preregistrations.sql`：预登记表 + RLS + 名额计数函数
- `supabase/migrations/002_core_schema.sql`：中介、配套、订阅、房源、照片、积分、邀请、询问、举报 + RLS + Storage（r302 / t026）
- `supabase/seed/dev_seed.sql`：测试数据（4 位虚构中介、8 条虚构房源，`is_test = true`）
- `/zh|en|ms/search`：搜索与筛选（租 / 买、州属、地区、房型、价格、房间）（r305 / t029）
- `/zh|en|ms/listing/[id]`：房源详情 + WhatsApp 询问按钮，点击会记录询问次数（r306 / t030）
- `/zh|en|ms/agent/register` + `/api/agent/register`：中介注册，状态 pending，核实后才可刊登（r303 / t027）

## 数据库规则（由触发器强制，不靠前端）
- 未核实（status ≠ verified）的中介只能存草稿，不能提交审核或上线。
- 没有公司 E 号不能提交；提交时自动把中介注册号、E 号写进房源。
- 只有服务端（管理员审核）能把房源设成 active；中介不能改自己的核实状态、浏览数、询问数、推广时间。
- 买家只能通过 `public_listings` 视图看上线房源，看不到中介电邮和核实资料。

技术：Next.js 15（App Router）+ Supabase，部署在 Vercel（项目 one-home2/onehome）。

## 上线前要做（老板）
1. Supabase → SQL Editor：按编号顺序执行 `supabase/migrations/` 里的 `.sql` 文件；测试网址要看到房源，再执行 `supabase/seed/dev_seed.sql`（上线前用 `delete from public.agents where is_test;` 删除）。
   Supabase → Authentication → URL Configuration：Site URL 填测试网址，中介注册的确认电邮才会跳回正确页面。
2. Vercel → Settings → Environment Variables 已填好：
   `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_ROLE_KEY`。

数据库还没设置时，页面照常显示，但提交表单会提示“系统还在设置中”。

## 本地开发
```bash
cp .env.example .env.local   # 填入自己的值
npm install
npm run dev
```

## 待确认
- 优先购买期 14 天、条款文字：草稿，待律师审阅（r402）
- 品牌颜色与标志：按 t015 初稿，待老板确认
