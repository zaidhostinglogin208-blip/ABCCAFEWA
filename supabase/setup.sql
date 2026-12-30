-- RAHAT CAFÉ menu book — Supabase schema (optional production backend).
-- The app runs out of the box on data/menu.json + admin saves to
-- data/menu-store.json. Use this schema when moving to hosted Supabase:
-- categories(id, title, blurb, sort_order), items(...) — same shape as
-- the app's MenuData. Safe to run more than once.

create extension if not exists pgcrypto;

create table if not exists public.menu_categories (
  id         text primary key,
  title      text not null,
  blurb      text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  id         text primary key,
  category_id text not null references public.menu_categories(id) on delete cascade,
  name       text not null,
  pieces     text not null default '',
  price      numeric(10, 2),               -- null = no price printed
  image      text not null default '',    -- approved dish photo only
  status     text not null default 'available' check (status in ('available','unavailable')),
  visible    boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists menu_items_category_idx on public.menu_items (category_id, sort_order);

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_rahat_admin() returns boolean
language sql stable security definer set search_path = public, pg_temp
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;
revoke all on function public.is_rahat_admin() from public;
grant execute on function public.is_rahat_admin() to anon, authenticated;

alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;
alter table public.admins enable row level security;

drop policy if exists "categories public read" on public.menu_categories;
create policy "categories public read" on public.menu_categories for select using (true);
drop policy if exists "categories admin write" on public.menu_categories;
create policy "categories admin write" on public.menu_categories for all
  using (public.is_rahat_admin()) with check (public.is_rahat_admin());

drop policy if exists "items public read visible" on public.menu_items;
create policy "items public read visible" on public.menu_items for select
  using (visible = true or public.is_rahat_admin());
drop policy if exists "items admin write" on public.menu_items;
create policy "items admin write" on public.menu_items for all
  using (public.is_rahat_admin()) with check (public.is_rahat_admin());

drop policy if exists "admins read self" on public.admins;
create policy "admins read self" on public.admins for select using (user_id = auth.uid());

grant usage on schema public to anon, authenticated;
grant select on public.menu_categories to anon;
grant select on public.menu_items to anon;
grant select, insert, update, delete on public.menu_categories, public.menu_items to authenticated;
grant select on public.admins to authenticated;

-- Dish photos bucket (admin upload only, public read)
insert into storage.buckets (id, name, public) values ('dish-photos', 'dish-photos', true)
on conflict (id) do nothing;

drop policy if exists "dish photos public read" on storage.objects;
create policy "dish photos public read" on storage.objects for select
  using (bucket_id = 'dish-photos');
drop policy if exists "dish photos admin write" on storage.objects;
create policy "dish photos admin write" on storage.objects for all
  using (bucket_id = 'dish-photos' and public.is_rahat_admin())
  with check (bucket_id = 'dish-photos' and public.is_rahat_admin());

-- Seed: the four current chapters, exact dish names / spellings / pieces.
insert into public.menu_categories (id, title, blurb, sort_order) values
  ('mitti-ke-rang-mein-tandoori', 'MITTI KE RANG MEIN TANDOORI', 'From the clay oven, with fire and patience.', 10),
  ('tandoor-ka-tohfa-naan-roti', 'TANDOOR KA TOHFA — NAAN / ROTI', 'Baked fresh in the tandoor, one by one.', 20),
  ('khazana-chicken-gravy', 'KHAZANA CHICKEN GRAVY', 'Slow gravies, kept warm and close at hand.', 30),
  ('khazana-mutton-gravy', 'KHAZANA MUTTON GRAVY', 'Deep, slow-cooked gravies from the handi.', 40)
on conflict (id) do update
  set title = excluded.title, blurb = excluded.blurb, sort_order = excluded.sort_order;

insert into public.menu_items (id, category_id, name, pieces, sort_order) values
  -- MITTI KE RANG MEIN TANDOORI
  ('rahat-cafe-spl-mutton-kabab','mitti-ke-rang-mein-tandoori','Rahat Café Spl. Mutton Kabab','4 pcs',10),
  ('chicken-honey-lemon-kabab','mitti-ke-rang-mein-tandoori','Chicken Honey Lemon Kabab','6 pcs',20),
  ('slice-kobab','mitti-ke-rang-mein-tandoori','Slice Kobab','6 pcs',30),
  ('malai-kabab','mitti-ke-rang-mein-tandoori','Malai Kabab','6 pcs',40),
  ('logis-af-tandoori','mitti-ke-rang-mein-tandoori','Logis A/F Tandoori','',50),
  ('chicken-tandoori-full','mitti-ke-rang-mein-tandoori','Chicken Tandoori (Full)','',60),
  ('chicken-tandoori-half','mitti-ke-rang-mein-tandoori','Chicken Tandoori (Half)','',70),
  ('chicken-tangri-kobab','mitti-ke-rang-mein-tandoori','Chicken Tangri Kobab','4 pcs',80),
  ('reshmi-kabab','mitti-ke-rang-mein-tandoori','Reshmi Kabab','6 pcs',90),
  ('tikka-kabab','mitti-ke-rang-mein-tandoori','Tikka Kabab','6 pcs',100),
  ('haryali-kabab','mitti-ke-rang-mein-tandoori','Haryali Kabab','6 pcs',110),
  ('whole-chicken-tandoori','mitti-ke-rang-mein-tandoori','Whole Chicken Tandoori','',120),
  ('boti-kabab','mitti-ke-rang-mein-tandoori','Boti Kabab','6 pcs',130),
  ('afgani-chicken-tandoori','mitti-ke-rang-mein-tandoori','Afgani Chicken','',140),
  ('fish-tikka','mitti-ke-rang-mein-tandoori','Fish Tikka','4 pcs',150),
  ('badshi-kabab','mitti-ke-rang-mein-tandoori','Badshi Kabab','6 pcs',160),
  ('cheese-chilli','mitti-ke-rang-mein-tandoori','Cheese Chilli','6 pcs',170),
  ('chicken-chatpata-tandoori','mitti-ke-rang-mein-tandoori','Chicken Chatpata','10 pcs',180),
  -- TANDOOR KA TOHFA — NAAN / ROTI
  ('plain-nan','tandoor-ka-tohfa-naan-roti','Plain Nan','',10),
  ('butter-nan','tandoor-ka-tohfa-naan-roti','Butter Nan','',20),
  ('plain-roti','tandoor-ka-tohfa-naan-roti','Plain Roti','',30),
  ('butter-roti','tandoor-ka-tohfa-naan-roti','Butter Roti','',40),
  ('masala-kulcha','tandoor-ka-tohfa-naan-roti','Masala Kulcha','',50),
  ('baby-nan','tandoor-ka-tohfa-naan-roti','Baby Nan','',60),
  ('kesar-baby-nan','tandoor-ka-tohfa-naan-roti','Kesar Baby Nan','',70),
  ('garlic-nan','tandoor-ka-tohfa-naan-roti','Garlic Nan','',80),
  -- KHAZANA CHICKEN GRAVY
  ('chicken-kadai-full','khazana-chicken-gravy','Chicken Kadai (Full)','12 pcs',10),
  ('chicken-kadai-half','khazana-chicken-gravy','Chicken Kadai (Half)','6 pcs',20),
  ('chicken-tawa-masala','khazana-chicken-gravy','Chicken Tawa Masala','6 pcs',30),
  ('chicken-kashmiri','khazana-chicken-gravy','Chicken Kashmiri','4 pcs',40),
  ('chicken-handi','khazana-chicken-gravy','Chicken Handi','4 pcs',50),
  ('chicken-bharta','khazana-chicken-gravy','Chicken Bharta','',60),
  ('chicken-masala-gravy','khazana-chicken-gravy','Chicken Masala','4 pcs',70),
  ('chicken-do-piyaza','khazana-chicken-gravy','Chicken Do Piyaza','4 pcs',80),
  ('labab-da-chicken','khazana-chicken-gravy','Labab Da Chicken','8 pcs',90),
  ('chicken-amritsari','khazana-chicken-gravy','Chicken Amritsari','',100),
  ('murgh-makhani','khazana-chicken-gravy','Murgh Makhani','',110),
  ('afgani-chicken-gravy','khazana-chicken-gravy','Afgani Chicken','',120),
  ('chicken-tikka-butter-masala','khazana-chicken-gravy','Chicken Tikka Butter Masala','6 pcs',130),
  ('chicken-reshmi-butter-masala','khazana-chicken-gravy','Chicken Reshmi Butter Masala','6 pcs',140),
  ('chicken-butter-masala','khazana-chicken-gravy','Chicken Butter Masala','4 pcs',150),
  ('chicken-chatpata-gravy','khazana-chicken-gravy','Chicken Chatpata','10 pcs',160),
  ('chicken-curry','khazana-chicken-gravy','Chicken Curry','4 pcs',170),
  ('chicken-kassa','khazana-chicken-gravy','Chicken Kassa','4 pcs',180),
  ('chicken-kolkapuri','khazana-chicken-gravy','Chicken Kolkapuri','',190),
  ('sunrise-chicken','khazana-chicken-gravy','Sunrise Chicken','12 pcs',200),
  ('hyderabadi-chicken','khazana-chicken-gravy','Hyderabadi Chicken','6 pcs',210),
  ('chicken-ra-ra-masala','khazana-chicken-gravy','Chicken Ra Ra Masala','',220),
  ('chicken-kulcha','khazana-chicken-gravy','Chicken Kulcha','',230),
  ('nilam-bari-chicken','khazana-chicken-gravy','Nilam Bari Chicken','',240),
  ('maxcico-chicken','khazana-chicken-gravy','Maxcico Chicken','',250),
  ('nawabi-chicken','khazana-chicken-gravy','Nawabi Chicken','',260),
  ('rukshana-chicken','khazana-chicken-gravy','Rukshana Chicken','',270),
  ('jugal-bandi-chicken','khazana-chicken-gravy','Jugal Bandi Chicken','8 pcs',280),
  ('chilli-chicken-master','khazana-chicken-gravy','Chilli Chicken Master','',290),
  ('chicken-punjabi','khazana-chicken-gravy','Chicken Punjabi','',300),
  ('lahori-chicken','khazana-chicken-gravy','Lahori Chicken','',310),
  ('chicken-kasturi','khazana-chicken-gravy','Chicken Kasturi','',320),
  ('chicken-patiala','khazana-chicken-gravy','Chicken Patiala','',330),
  -- KHAZANA MUTTON GRAVY
  ('mutton-do-piyaza','khazana-mutton-gravy','Mutton Do Piyaza','3 pcs',10),
  ('mutton-kulcha','khazana-mutton-gravy','Mutton Kulcha','',20),
  ('mutton-masala','khazana-mutton-gravy','Mutton Masala','3 pcs',30),
  ('mutton-curry','khazana-mutton-gravy','Mutton Curry','3 pcs',40),
  ('mutton-rara-masala','khazana-mutton-gravy','Mutton Rara Masala','',50),
  ('mutton-rogan-juice','khazana-mutton-gravy','Mutton Rogan Juice','3 pcs',60),
  ('mutton-shahi-korma','khazana-mutton-gravy','Mutton Shahi Korma','4 pcs',70),
  ('mutton-rara-gost','khazana-mutton-gravy','Mutton Rara Gost','4 pcs',80)
on conflict (id) do nothing;
