-- One Home · 002 核心数据库结构（r302 / t026）
-- 中介、配套、订阅、房源、照片、积分、邀请、询问、举报 + RLS + Storage。
-- 在 Supabase → SQL Editor 贴上整段后按 Run（先跑过 001）。可以重复执行。

create extension if not exists pgcrypto;

-- ───────────────────────── 通用：updated_at ─────────────────────────
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- 当前请求是不是服务端（service role）或数据库后台（SQL Editor）
create or replace function public.is_service_request()
returns boolean language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', 'service_role')
         = 'service_role';
$$;

-- ───────────────────────── 配套 ─────────────────────────
-- 价格以“仙”（sen）存，含 SST。依据《定价与推广方案》。
create table if not exists public.plans (
  code                 text primary key check (code in ('trial', 'starter', 'growth', 'pro', 'founding')),
  name                 text not null,
  price_sen            integer not null check (price_sen >= 0),
  period_days          integer not null check (period_days > 0),
  listing_quota        integer not null check (listing_quota >= 0),
  auto_refresh_per_day integer not null default 0,
  review_sla_hours     integer not null default 4,
  active               boolean not null default true
);

insert into public.plans (code, name, price_sen, period_days, listing_quota, auto_refresh_per_day, review_sla_hours) values
  ('trial',    '30 天免费试用',      0,      30, 20,  0, 4),
  ('starter',  'Starter',            35000,  90, 80,  0, 4),
  ('growth',   'Growth',             58000, 180, 150, 0, 2),
  ('pro',      'Pro',               110000, 365, 300, 1, 1),
  ('founding', '创始会员 Pro',       69900, 365, 300, 1, 1)
on conflict (code) do update set
  name = excluded.name, price_sen = excluded.price_sen, period_days = excluded.period_days,
  listing_quota = excluded.listing_quota, auto_refresh_per_day = excluded.auto_refresh_per_day,
  review_sla_hours = excluded.review_sla_hours;

-- ───────────────────────── 中介 ─────────────────────────
create table if not exists public.agents (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid unique references auth.users (id) on delete set null,
  name               text not null check (char_length(name) between 2 and 120),
  email              text,
  reg_type           text not null check (reg_type in ('REN', 'REA', 'PEA')),
  reg_no             text not null unique,
  reg_expiry         date,
  agency             text not null,
  agency_e_no        text,
  whatsapp           text not null,
  area               text not null default 'other',
  locale             text not null default 'zh' check (locale in ('zh', 'en', 'ms')),
  photo_path         text,
  -- 核实状态（t004）：pending 待审 / verified 通过 / rejected 退回 / expired 注册过期 / suspended 停用
  status             text not null default 'pending'
                     check (status in ('pending', 'verified', 'rejected', 'expired', 'suspended')),
  verified_at        timestamptz,
  verified_by        text,
  review_note        text,
  referral_code      text unique default upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 8)),
  referred_by        uuid references public.agents (id) on delete set null,
  preregistration_id uuid references public.preregistrations (id) on delete set null,
  is_founding        boolean not null default false,
  is_test            boolean not null default false,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index if not exists agents_status_idx on public.agents (status);
drop trigger if exists agents_touch on public.agents;
create trigger agents_touch before update on public.agents
  for each row execute function public.touch_updated_at();

-- 中介自己不能改核实相关栏位
create or replace function public.guard_agent_update()
returns trigger language plpgsql as $$
begin
  if not public.is_service_request() then
    if new.status is distinct from old.status
       or new.verified_at is distinct from old.verified_at
       or new.verified_by is distinct from old.verified_by
       or new.reg_no is distinct from old.reg_no
       or new.reg_type is distinct from old.reg_type
       or new.is_founding is distinct from old.is_founding
       or new.referral_code is distinct from old.referral_code then
      raise exception 'agent_protected_fields' using errcode = '42501';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists agents_guard on public.agents;
create trigger agents_guard before update on public.agents
  for each row execute function public.guard_agent_update();

-- 核实用证件（REN 卡照片等），文件放私有 bucket agent-docs
create table if not exists public.agent_documents (
  id         uuid primary key default gen_random_uuid(),
  agent_id   uuid not null references public.agents (id) on delete cascade,
  kind       text not null check (kind in ('ren_card', 'agency_letter', 'other')),
  path       text not null,
  created_at timestamptz not null default now()
);

-- ───────────────────────── 订阅 ─────────────────────────
create table if not exists public.subscriptions (
  id              uuid primary key default gen_random_uuid(),
  agent_id        uuid not null references public.agents (id) on delete cascade,
  plan_code       text not null references public.plans (code),
  status          text not null default 'active' check (status in ('pending_payment', 'active', 'expired', 'cancelled')),
  starts_at       timestamptz not null default now(),
  ends_at         timestamptz not null,
  amount_sen      integer not null default 0,
  billplz_bill_id text unique,
  paid_at         timestamptz,
  created_at      timestamptz not null default now()
);
create index if not exists subscriptions_agent_idx on public.subscriptions (agent_id, ends_at desc);

-- 中介目前有效的配套（没有就返回 null）
create or replace function public.agent_active_plan(p_agent uuid)
returns text language sql stable security definer set search_path = public as $$
  select s.plan_code from public.subscriptions s
  where s.agent_id = p_agent and s.status = 'active' and now() between s.starts_at and s.ends_at
  order by s.ends_at desc limit 1;
$$;

-- ───────────────────────── 房源 ─────────────────────────
create table if not exists public.listings (
  id               uuid primary key default gen_random_uuid(),
  agent_id         uuid not null references public.agents (id) on delete cascade,
  purpose          text not null check (purpose in ('sale', 'rent')),
  market           text not null default 'subsale' check (market in ('subsale', 'new_launch')),
  property_type    text not null check (property_type in
                   ('condo', 'apartment', 'flat', 'terrace', 'townhouse', 'semi_d', 'bungalow', 'shop', 'land', 'other')),
  source_locale    text not null default 'en' check (source_locale in ('zh', 'en', 'ms')),
  title_zh         text, title_en text, title_ms text,
  description_zh   text, description_en text, description_ms text,
  price_rm         numeric(14, 2) not null check (price_rm > 0),
  state            text not null check (state in
                   ('kl', 'selangor', 'johor', 'penang', 'putrajaya', 'negeri_sembilan', 'melaka', 'perak',
                    'kedah', 'pahang', 'kelantan', 'terengganu', 'perlis', 'sabah', 'sarawak', 'labuan')),
  city             text not null,
  project_name     text,
  address          text,
  lat              double precision,
  lng              double precision,
  bedrooms         smallint check (bedrooms between 0 and 20),
  bathrooms        smallint check (bathrooms between 0 and 20),
  built_up_sqft    integer check (built_up_sqft > 0),
  land_sqft        integer check (land_sqft > 0),
  tenure           text check (tenure in ('freehold', 'leasehold')),
  furnishing       text check (furnishing in ('unfurnished', 'partial', 'full')),
  -- 刊登时必须显示中介注册号与公司 E 号（r304）：发布时从 agents 复制一份
  agent_reg_no     text,
  agency_e_no      text,
  -- draft 草稿 / pending 待审 / active 上线 / rejected 退回 / expired 过期 / removed 下架
  status           text not null default 'draft'
                   check (status in ('draft', 'pending', 'active', 'rejected', 'expired', 'removed')),
  review_note      text,
  promoted_until   timestamptz,
  refreshed_at     timestamptz,
  published_at     timestamptz,
  view_count       integer not null default 0,
  inquiry_count    integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint listings_has_title check (coalesce(title_zh, title_en, title_ms) is not null)
);
create index if not exists listings_search_idx on public.listings (status, purpose, state, property_type, price_rm);
create index if not exists listings_agent_idx on public.listings (agent_id, status);
create index if not exists listings_sort_idx on public.listings (status, refreshed_at desc nulls last);
drop trigger if exists listings_touch on public.listings;
create trigger listings_touch before update on public.listings
  for each row execute function public.touch_updated_at();

-- 规则：未核实的中介不能提交或上线房源；只有服务端（管理员审核）能把房源设成 active
create or replace function public.guard_listing_write()
returns trigger language plpgsql security definer set search_path = public as $$
declare a public.agents%rowtype;
begin
  select * into a from public.agents where id = new.agent_id;
  if new.status in ('pending', 'active') then
    if a.status is distinct from 'verified' then
      raise exception 'agent_not_verified' using errcode = '42501';
    end if;
    if a.agency_e_no is null or btrim(a.agency_e_no) = '' then
      raise exception 'agency_e_no_required' using errcode = '23514';
    end if;
    new.agent_reg_no := a.reg_no;
    new.agency_e_no := a.agency_e_no;
  end if;
  if not public.is_service_request() then
    if new.status = 'active' and (tg_op = 'INSERT' or old.status is distinct from 'active') then
      raise exception 'only_admin_can_publish' using errcode = '42501';
    end if;
    if tg_op = 'UPDATE' and (new.view_count is distinct from old.view_count
        or new.inquiry_count is distinct from old.inquiry_count
        or new.promoted_until is distinct from old.promoted_until) then
      raise exception 'listing_protected_fields' using errcode = '42501';
    end if;
  end if;
  if new.status = 'active' and new.published_at is null then
    new.published_at := now();
    new.refreshed_at := coalesce(new.refreshed_at, now());
  end if;
  return new;
end $$;
drop trigger if exists listings_guard on public.listings;
create trigger listings_guard before insert or update on public.listings
  for each row execute function public.guard_listing_write();

create table if not exists public.listing_photos (
  id         uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  path       text not null,           -- Storage bucket listing-photos 里的路径：{agent_id}/{listing_id}/xxx.jpg
  sort       smallint not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists listing_photos_listing_idx on public.listing_photos (listing_id, sort);

-- ───────────────────────── 曝光积分 ─────────────────────────
create table if not exists public.credit_ledger (
  id         uuid primary key default gen_random_uuid(),
  agent_id   uuid not null references public.agents (id) on delete cascade,
  delta      integer not null,
  reason     text not null check (reason in ('plan_grant', 'referral_reward', 'promote', 'admin_adjust', 'refund')),
  listing_id uuid references public.listings (id) on delete set null,
  note       text,
  created_at timestamptz not null default now()
);
create index if not exists credit_ledger_agent_idx on public.credit_ledger (agent_id, created_at desc);

create or replace view public.agent_credit_balance
with (security_invoker = true) as
  select agent_id, coalesce(sum(delta), 0)::integer as balance
  from public.credit_ledger group by agent_id;

-- ───────────────────────── 邀请奖励 ─────────────────────────
create table if not exists public.referrals (
  id             uuid primary key default gen_random_uuid(),
  referrer_id    uuid not null references public.agents (id) on delete cascade,
  referee_id     uuid not null unique references public.agents (id) on delete cascade,
  -- pending 已注册 / qualified 被邀请人已付费 / rewarded 已发奖励 / void 作废
  status         text not null default 'pending' check (status in ('pending', 'qualified', 'rewarded', 'void')),
  reward_credits integer not null default 0,
  created_at     timestamptz not null default now(),
  rewarded_at    timestamptz,
  constraint referrals_not_self check (referrer_id <> referee_id)
);

-- ───────────────────────── 询问与举报 ─────────────────────────
create table if not exists public.inquiries (
  id         uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  agent_id   uuid not null references public.agents (id) on delete cascade,
  channel    text not null default 'whatsapp' check (channel in ('whatsapp', 'call', 'form')),
  ip_hash    text,
  created_at timestamptz not null default now()
);
create index if not exists inquiries_listing_idx on public.inquiries (listing_id, created_at desc);
create index if not exists inquiries_ip_idx on public.inquiries (ip_hash, created_at desc);

create table if not exists public.listing_reports (
  id         uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  reason     text not null check (reason in ('fake', 'sold_rented', 'wrong_price', 'unregistered_agent', 'other')),
  detail     text,
  status     text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);

-- ───────────────────────── 公开视图：只给买家看上线的房源 ─────────────────────────
-- 只露出买家需要的中介资料（姓名、注册号、公司、E 号、WhatsApp），不露出电邮与核实资料。
create or replace view public.public_listings as
  select l.id, l.purpose, l.market, l.property_type, l.source_locale,
         l.title_zh, l.title_en, l.title_ms, l.description_zh, l.description_en, l.description_ms,
         l.price_rm, l.state, l.city, l.project_name, l.lat, l.lng,
         l.bedrooms, l.bathrooms, l.built_up_sqft, l.land_sqft, l.tenure, l.furnishing,
         l.agent_reg_no, l.agency_e_no,
         (l.promoted_until is not null and l.promoted_until > now()) as is_promoted,
         l.published_at, l.refreshed_at,
         a.id as agent_id, a.name as agent_name, a.agency as agent_agency, a.whatsapp as agent_whatsapp,
         a.reg_type as agent_reg_type, a.is_test,
         (select p.path from public.listing_photos p where p.listing_id = l.id order by p.sort, p.created_at limit 1) as cover_path
  from public.listings l
  join public.agents a on a.id = l.agent_id
  where l.status = 'active' and a.status = 'verified';

revoke all on public.public_listings from public;
grant select on public.public_listings to anon, authenticated, service_role;

-- 记录浏览 / 询问（只加计数，不露出资料）
create or replace function public.record_listing_view(p_listing uuid)
returns void language sql security definer set search_path = public as $$
  update public.listings set view_count = view_count + 1 where id = p_listing and status = 'active';
$$;

create or replace function public.record_inquiry(p_listing uuid, p_channel text default 'whatsapp', p_ip_hash text default null)
returns boolean language plpgsql security definer set search_path = public as $$
declare v_agent uuid;
begin
  select agent_id into v_agent from public.listings where id = p_listing and status = 'active';
  if v_agent is null then return false; end if;
  insert into public.inquiries (listing_id, agent_id, channel, ip_hash) values (p_listing, v_agent, p_channel, p_ip_hash);
  update public.listings set inquiry_count = inquiry_count + 1 where id = p_listing;
  return true;
end $$;

revoke all on function public.record_listing_view(uuid) from public;
revoke all on function public.record_inquiry(uuid, text, text) from public;
grant execute on function public.record_listing_view(uuid) to service_role;
grant execute on function public.record_inquiry(uuid, text, text) to service_role;

-- ───────────────────────── RLS ─────────────────────────
alter table public.plans enable row level security;
alter table public.agents enable row level security;
alter table public.agent_documents enable row level security;
alter table public.subscriptions enable row level security;
alter table public.listings enable row level security;
alter table public.listing_photos enable row level security;
alter table public.credit_ledger enable row level security;
alter table public.referrals enable row level security;
alter table public.inquiries enable row level security;
alter table public.listing_reports enable row level security;

-- 目前登录中介自己的 agent id
create or replace function public.current_agent_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.agents where user_id = auth.uid();
$$;

drop policy if exists plans_read on public.plans;
create policy plans_read on public.plans for select using (active);

drop policy if exists agents_self_read on public.agents;
create policy agents_self_read on public.agents for select to authenticated using (user_id = auth.uid());
drop policy if exists agents_self_update on public.agents;
create policy agents_self_update on public.agents for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists agent_docs_self on public.agent_documents;
create policy agent_docs_self on public.agent_documents for all to authenticated
  using (agent_id = public.current_agent_id()) with check (agent_id = public.current_agent_id());

drop policy if exists subs_self_read on public.subscriptions;
create policy subs_self_read on public.subscriptions for select to authenticated
  using (agent_id = public.current_agent_id());

drop policy if exists listings_self_all on public.listings;
create policy listings_self_all on public.listings for all to authenticated
  using (agent_id = public.current_agent_id()) with check (agent_id = public.current_agent_id());

drop policy if exists photos_self_all on public.listing_photos;
create policy photos_self_all on public.listing_photos for all to authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id and l.agent_id = public.current_agent_id()))
  with check (exists (select 1 from public.listings l where l.id = listing_id and l.agent_id = public.current_agent_id()));
drop policy if exists photos_public_read on public.listing_photos;
create policy photos_public_read on public.listing_photos for select
  using (exists (select 1 from public.public_listings pl where pl.id = listing_id));

drop policy if exists credits_self_read on public.credit_ledger;
create policy credits_self_read on public.credit_ledger for select to authenticated
  using (agent_id = public.current_agent_id());

drop policy if exists referrals_self_read on public.referrals;
create policy referrals_self_read on public.referrals for select to authenticated
  using (referrer_id = public.current_agent_id() or referee_id = public.current_agent_id());

drop policy if exists inquiries_self_read on public.inquiries;
create policy inquiries_self_read on public.inquiries for select to authenticated
  using (agent_id = public.current_agent_id());
-- inquiries 与 listing_reports 只经服务端 API 写入（无公开 insert policy）

-- ───────────────────────── Storage ─────────────────────────
insert into storage.buckets (id, name, public) values ('listing-photos', 'listing-photos', true)
  on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('agent-docs', 'agent-docs', false)
  on conflict (id) do nothing;

-- 路径第一段必须是自己的 agent id
drop policy if exists "listing photos: agent writes own folder" on storage.objects;
create policy "listing photos: agent writes own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = public.current_agent_id()::text);
drop policy if exists "listing photos: agent deletes own" on storage.objects;
create policy "listing photos: agent deletes own" on storage.objects for delete to authenticated
  using (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = public.current_agent_id()::text);
drop policy if exists "agent docs: agent uploads own" on storage.objects;
create policy "agent docs: agent uploads own" on storage.objects for insert to authenticated
  with check (bucket_id = 'agent-docs' and (storage.foldername(name))[1] = public.current_agent_id()::text);
drop policy if exists "agent docs: agent reads own" on storage.objects;
create policy "agent docs: agent reads own" on storage.objects for select to authenticated
  using (bucket_id = 'agent-docs' and (storage.foldername(name))[1] = public.current_agent_id()::text);
