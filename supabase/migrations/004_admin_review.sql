-- One Home · 004 管理员核实中介（r303 / t027）
-- 管理员名单 + 审核记录 + 审核函数。先跑 001–003。可以重复执行。
-- 加管理员（老板自己）：先用中介注册页以外的方式在 Supabase → Authentication 建账户，再执行：
--   insert into public.admin_users (user_id, note) values ('<auth.users 的 id>', 'Victoria') on conflict do nothing;

create table if not exists public.admin_users (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  note       text,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin(p_user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admin_users where user_id = p_user);
$$;

-- 每一次审核留一条记录（谁、什么时候、根据什么）
create table if not exists public.agent_reviews (
  id             uuid primary key default gen_random_uuid(),
  agent_id       uuid not null references public.agents (id) on delete cascade,
  reviewer_id    uuid not null references auth.users (id),
  decision       text not null check (decision in ('verified', 'rejected', 'expired', 'suspended')),
  -- 按 t004 规则在 LPPEH 网站核对的项目
  lppeh_found    boolean not null default false,
  name_match     boolean not null default false,
  agency_match   boolean not null default false,
  reg_expiry     date,
  note           text check (char_length(note) <= 1000),
  created_at     timestamptz not null default now()
);
create index if not exists agent_reviews_agent_idx on public.agent_reviews (agent_id, created_at desc);

alter table public.admin_users enable row level security;
alter table public.agent_reviews enable row level security;

drop policy if exists admin_users_self_read on public.admin_users;
create policy admin_users_self_read on public.admin_users for select to authenticated using (user_id = auth.uid());
drop policy if exists agent_reviews_admin_read on public.agent_reviews;
create policy agent_reviews_admin_read on public.agent_reviews for select to authenticated using (public.is_admin(auth.uid()));
-- 写入只经 review_agent()（服务端调用），无公开 insert policy

-- 审核：一次完成“写记录 + 改中介状态”。只给 service_role 调用；API 先确认调用者是管理员。
create or replace function public.review_agent(
  p_agent uuid, p_reviewer uuid, p_decision text,
  p_lppeh_found boolean, p_name_match boolean, p_agency_match boolean,
  p_reg_expiry date, p_note text
) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin(p_reviewer) then
    raise exception 'not_admin' using errcode = '42501';
  end if;
  if not exists (select 1 from public.agents where id = p_agent) then
    raise exception 'agent_not_found' using errcode = 'P0002';
  end if;
  if p_decision = 'verified' and not (p_lppeh_found and p_name_match and p_agency_match) then
    raise exception 'checklist_incomplete' using errcode = '23514';
  end if;
  if p_decision = 'verified' and p_reg_expiry is null then
    raise exception 'expiry_required' using errcode = '23514';
  end if;
  if p_decision = 'verified' and p_reg_expiry < current_date then
    raise exception 'registration_expired' using errcode = '23514';
  end if;
  if p_decision in ('rejected', 'suspended') and coalesce(btrim(p_note), '') = '' then
    raise exception 'note_required' using errcode = '23514';
  end if;

  insert into public.agent_reviews (agent_id, reviewer_id, decision, lppeh_found, name_match, agency_match, reg_expiry, note)
  values (p_agent, p_reviewer, p_decision, p_lppeh_found, p_name_match, p_agency_match, p_reg_expiry, nullif(btrim(p_note), ''));

  update public.agents set
    status      = p_decision,
    verified_at = case when p_decision = 'verified' then now() else verified_at end,
    verified_by = p_reviewer::text,
    reg_expiry  = coalesce(p_reg_expiry, reg_expiry),
    review_note = nullif(btrim(p_note), '')
  where id = p_agent;

  -- 停用或过期的中介：上线房源一起下架（status → expired），避免没资格的人继续刊登
  if p_decision in ('suspended', 'expired') then
    update public.listings set status = 'expired' where agent_id = p_agent and status in ('active', 'pending');
  end if;
end $$;

revoke all on function public.review_agent(uuid, uuid, text, boolean, boolean, boolean, date, text) from public;
grant execute on function public.review_agent(uuid, uuid, text, boolean, boolean, boolean, date, text) to service_role;
revoke all on function public.is_admin(uuid) from public;
grant execute on function public.is_admin(uuid) to authenticated, service_role;
