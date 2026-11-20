-- One Home · 003 刊登配额（r304 / t028）
-- 依赖 002。中介提交审核时检查：pending + active 房源数 < 目前配套的 listing_quota。
-- 在 Supabase → SQL Editor 执行（可重复执行）。

create or replace function public.agent_listing_quota(p_agent uuid)
returns integer language sql stable security definer set search_path = public as $$
  select coalesce((select p.listing_quota from public.plans p where p.code = public.agent_active_plan(p_agent)), 0);
$$;

create or replace function public.agent_listing_used(p_agent uuid)
returns integer language sql stable security definer set search_path = public as $$
  select count(*)::integer from public.listings where agent_id = p_agent and status in ('pending', 'active');
$$;

create or replace function public.can_submit_listing(p_agent uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.agent_listing_used(p_agent) < public.agent_listing_quota(p_agent);
$$;

-- 触发器：草稿 → pending 时检查配额（服务端/管理员操作不受限）
create or replace function public.guard_listing_quota()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'pending' and (tg_op = 'INSERT' or old.status not in ('pending', 'active'))
     and not public.is_service_request() then
    if not public.can_submit_listing(new.agent_id) then
      raise exception 'listing_quota_exceeded' using errcode = '23514';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists listings_quota on public.listings;
create trigger listings_quota before insert or update on public.listings
  for each row execute function public.guard_listing_quota();

-- 每条房源最多 20 张照片
create or replace function public.guard_photo_count()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.listing_photos where listing_id = new.listing_id) >= 20 then
    raise exception 'too_many_photos' using errcode = '23514';
  end if;
  return new;
end $$;
drop trigger if exists listing_photos_limit on public.listing_photos;
create trigger listing_photos_limit before insert on public.listing_photos
  for each row execute function public.guard_photo_count();

grant execute on function public.agent_listing_quota(uuid), public.agent_listing_used(uuid), public.can_submit_listing(uuid)
  to authenticated, service_role;
