-- One Home · 测试数据（r302 / t026）—— 只用于测试网址，正式上线前删除。
-- 先跑 migrations/001、002，再在 SQL Editor 跑这个文件。可以重复执行。
-- 全部是虚构资料：中介 is_test = true，注册号以 TEST 开头，WhatsApp 号码不是真号码。
-- 删除测试数据：delete from public.agents where is_test;  （房源、照片、询问会一起删除）

delete from public.agents where is_test;

insert into public.agents (id, name, email, reg_type, reg_no, agency, agency_e_no, whatsapp, area, locale, status, verified_at, verified_by, is_test)
values
  ('00000000-0000-4000-a000-000000000001', '测试中介 Alice Tan', 'test-alice@example.com', 'REN', 'REN TEST-0001', 'Contoh Realty (Test)', 'E (1) 0000-TEST', '+60100000001', 'kl',       'zh', 'verified', now(), 'seed', true),
  ('00000000-0000-4000-a000-000000000002', 'Test Agent Ahmad',    'test-ahmad@example.com', 'REN', 'REN TEST-0002', 'Sample Properties (Test)', 'E (3) 0000-TEST', '+60100000002', 'selangor', 'ms', 'verified', now(), 'seed', true),
  ('00000000-0000-4000-a000-000000000003', 'Test Agent Priya',    'test-priya@example.com', 'REA', 'REA TEST-0003', 'Demo Estate (Test)',       'E (1) 0001-TEST', '+60100000003', 'johor',    'en', 'verified', now(), 'seed', true),
  -- 未核实的中介：用来测试“未核实不能刊登”
  ('00000000-0000-4000-a000-000000000004', 'Test Agent Pending',  'test-pending@example.com', 'REN', 'REN TEST-0004', 'Pending Realty (Test)', null,              '+60100000004', 'penang',   'en', 'pending',  null,  null,   true);

insert into public.subscriptions (agent_id, plan_code, status, starts_at, ends_at)
values
  ('00000000-0000-4000-a000-000000000001', 'founding', 'active', now(), now() + interval '365 days'),
  ('00000000-0000-4000-a000-000000000002', 'trial',    'active', now(), now() + interval '30 days'),
  ('00000000-0000-4000-a000-000000000003', 'growth',   'active', now(), now() + interval '180 days');

insert into public.credit_ledger (agent_id, delta, reason, note) values
  ('00000000-0000-4000-a000-000000000001', 100, 'plan_grant', 'seed'),
  ('00000000-0000-4000-a000-000000000003', 40,  'plan_grant', 'seed');

insert into public.referrals (referrer_id, referee_id, status) values
  ('00000000-0000-4000-a000-000000000001', '00000000-0000-4000-a000-000000000002', 'pending');

-- 房源（status = active，SQL Editor 以服务端身份写入，可直接上线）
insert into public.listings (id, agent_id, purpose, market, property_type, source_locale,
  title_zh, title_en, title_ms, description_zh, description_en, description_ms,
  price_rm, state, city, project_name, lat, lng, bedrooms, bathrooms, built_up_sqft, tenure, furnishing, status, promoted_until)
values
  ('10000000-0000-4000-a000-000000000001', '00000000-0000-4000-a000-000000000001', 'sale', 'subsale', 'condo', 'zh',
   '【测试】Cheras 三房公寓，近 MRT', '[TEST] 3-bedroom condo near MRT, Cheras', '[UJIAN] Kondo 3 bilik dekat MRT, Cheras',
   '测试房源，仅供开发使用。高楼层、两个车位、步行 8 分钟到 MRT 站。', 'Test listing for development only. High floor, 2 car parks, 8-minute walk to MRT.', 'Penyenaraian ujian untuk pembangunan sahaja. Tingkat tinggi, 2 tempat letak kereta.',
   520000, 'kl', 'Cheras', 'Test Residence', 3.0890, 101.7420, 3, 2, 1050, 'leasehold', 'partial', 'active', now() + interval '7 days'),
  ('10000000-0000-4000-a000-000000000002', '00000000-0000-4000-a000-000000000001', 'rent', 'subsale', 'condo', 'zh',
   '【测试】Mont Kiara 两房出租，全家私', '[TEST] Fully furnished 2-bed for rent, Mont Kiara', '[UJIAN] 2 bilik untuk disewa, Mont Kiara',
   '测试房源。全家私，可马上入住。', 'Test listing. Fully furnished, ready to move in.', 'Penyenaraian ujian. Lengkap berperabot.',
   3200, 'kl', 'Mont Kiara', 'Test Kiara Suites', 3.1700, 101.6500, 2, 2, 900, 'freehold', 'full', 'active', null),
  ('10000000-0000-4000-a000-000000000003', '00000000-0000-4000-a000-000000000002', 'sale', 'subsale', 'terrace', 'ms',
   '【测试】Shah Alam 双层排屋', '[TEST] Double-storey terrace, Shah Alam', '[UJIAN] Rumah teres 2 tingkat, Shah Alam',
   '测试房源。4 房 3 浴，已装修厨房。', 'Test listing. 4 bed 3 bath, renovated kitchen.', 'Penyenaraian ujian. 4 bilik 3 bilik air, dapur diubah suai.',
   680000, 'selangor', 'Shah Alam', null, 3.0738, 101.5183, 4, 3, 1800, 'freehold', 'unfurnished', 'active', null),
  ('10000000-0000-4000-a000-000000000004', '00000000-0000-4000-a000-000000000002', 'rent', 'subsale', 'apartment', 'ms',
   '【测试】Petaling Jaya 三房公寓出租', '[TEST] 3-bed apartment for rent, Petaling Jaya', '[UJIAN] Pangsapuri 3 bilik untuk disewa, PJ',
   '测试房源。近 LRT，适合家庭。', 'Test listing. Near LRT, family friendly.', 'Penyenaraian ujian. Dekat LRT.',
   1800, 'selangor', 'Petaling Jaya', 'Test Apartment PJ', 3.1073, 101.6067, 3, 2, 950, 'leasehold', 'partial', 'active', null),
  ('10000000-0000-4000-a000-000000000005', '00000000-0000-4000-a000-000000000003', 'sale', 'new_launch', 'condo', 'en',
   '【测试】新山市中心新盘服务式公寓', '[TEST] New launch serviced residence, JB city', '[UJIAN] Projek baharu di bandar JB',
   '测试房源。近 RTS 站（规划中），发展商优惠以官方为准。', 'Test listing. Near the planned RTS station; developer offers subject to official terms.', 'Penyenaraian ujian. Berhampiran stesen RTS (dirancang).',
   450000, 'johor', 'Johor Bahru', 'Test Sky Residence', 1.4655, 103.7578, 2, 2, 800, 'freehold', 'unfurnished', 'active', null),
  ('10000000-0000-4000-a000-000000000006', '00000000-0000-4000-a000-000000000003', 'sale', 'subsale', 'semi_d', 'en',
   '【测试】Iskandar Puteri 半独立洋房', '[TEST] Semi-D in Iskandar Puteri', '[UJIAN] Rumah berkembar, Iskandar Puteri',
   '测试房源。门禁社区，4 房。', 'Test listing. Gated and guarded, 4 bedrooms.', 'Penyenaraian ujian. Berpagar dan berpengawal.',
   1150000, 'johor', 'Iskandar Puteri', null, 1.4250, 103.6300, 4, 4, 2600, 'freehold', 'partial', 'active', null),
  ('10000000-0000-4000-a000-000000000007', '00000000-0000-4000-a000-000000000003', 'rent', 'subsale', 'condo', 'en',
   '【测试】槟城 Gelugor 海景公寓出租', '[TEST] Sea-view condo for rent, Gelugor Penang', '[UJIAN] Kondo pemandangan laut, Gelugor',
   '测试房源。近大学，可短期合约（以业主同意为准）。', 'Test listing. Near university.', 'Penyenaraian ujian. Dekat universiti.',
   2300, 'penang', 'Gelugor', 'Test Seaview', 5.3560, 100.3040, 3, 2, 1200, 'freehold', 'full', 'active', null),
  -- 草稿：不会出现在搜索
  ('10000000-0000-4000-a000-000000000008', '00000000-0000-4000-a000-000000000001', 'sale', 'subsale', 'flat', 'zh',
   '【测试】草稿房源（不应出现在搜索）', '[TEST] Draft listing (should not appear)', '[UJIAN] Draf',
   null, null, null, 250000, 'kl', 'Setapak', null, null, null, 3, 1, 700, 'leasehold', 'unfurnished', 'draft', null);

update public.listings set view_count = 42, inquiry_count = 3 where id = '10000000-0000-4000-a000-000000000001';

-- 检查：应看到 7 条上线房源
select count(*) as public_listings from public.public_listings where is_test;
