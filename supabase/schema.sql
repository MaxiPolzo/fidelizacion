-- Reset completo para la base de datos de Fidelizacion.
-- Ejecutar en Supabase SQL Editor.
-- Advertencia: borra las tablas de esta app y sus datos.

drop table if exists public.redemptions cascade;
drop table if exists public.user_achievements cascade;
drop table if exists public.achievements cascade;
drop table if exists public.user_missions cascade;
drop table if exists public.missions cascade;
drop table if exists public.rewards cascade;
drop table if exists public.levels cascade;
drop table if exists public.profiles cascade;
drop table if exists public.restaurants cascade;

drop function if exists public.current_profile() cascade;
drop function if exists public.is_staff(uuid) cascade;
drop function if exists public.handle_new_user() cascade;

drop type if exists public.redemption_status cascade;
drop type if exists public.mission_type cascade;
drop type if exists public.app_role cascade;

create extension if not exists "pgcrypto";

create type public.app_role as enum (
  'super_admin',
  'admin',
  'employee',
  'customer'
);

create type public.mission_type as enum (
  'daily',
  'weekly',
  'monthly'
);

create type public.redemption_status as enum (
  'pending',
  'used',
  'expired',
  'cancelled'
);

create table public.restaurants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  logo_url text,
  primary_color text not null default '#168a5b',
  secondary_color text not null default '#f4b942',
  banner_url text,
  point_rules jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  restaurant_id uuid references public.restaurants(id) on delete cascade,
  role public.app_role not null default 'customer',
  full_name text not null,
  email text,
  phone text,
  points integer not null default 0 check (points >= 0),
  current_streak integer not null default 0 check (current_streak >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.levels (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  icon text not null,
  color text not null,
  min_points integer not null check (min_points >= 0),
  benefits jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table public.missions (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  description text not null,
  type public.mission_type not null,
  goal integer not null check (goal > 0),
  reward_points integer not null default 0 check (reward_points >= 0),
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.user_missions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mission_id uuid not null references public.missions(id) on delete cascade,
  progress integer not null default 0 check (progress >= 0),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, mission_id)
);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  description text not null,
  badge_icon text not null default 'Trophy',
  badge_url text,
  reward_description text not null,
  reward_points integer not null default 0 check (reward_points >= 0),
  is_secret boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  unlocked_at timestamptz not null default now(),
  unique (user_id, achievement_id)
);

create table public.rewards (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  name text not null,
  description text not null,
  image_icon text not null default 'Gift',
  image_url text,
  cost integer not null check (cost >= 0),
  stock integer check (stock is null or stock >= 0),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.redemptions (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reward_id uuid not null references public.rewards(id) on delete restrict,
  code text not null unique,
  status public.redemption_status not null default 'pending',
  created_at timestamptz not null default now(),
  validated_at timestamptz,
  validated_by uuid references public.profiles(id)
);

create index profiles_restaurant_role_idx on public.profiles (restaurant_id, role);
create index levels_restaurant_points_idx on public.levels (restaurant_id, min_points);
create index missions_restaurant_active_idx on public.missions (restaurant_id, is_active);
create index rewards_restaurant_active_idx on public.rewards (restaurant_id, is_active);
create index redemptions_code_idx on public.redemptions (code);
create index redemptions_user_status_idx on public.redemptions (user_id, status);
create index redemptions_restaurant_status_idx on public.redemptions (restaurant_id, status);

alter table public.redemptions replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.redemptions;
exception
  when duplicate_object then null;
end $$;

create or replace function public.current_profile()
returns public.profiles
language sql
security definer
set search_path = public
stable
as $$
  select *
  from public.profiles
  where id = auth.uid()
$$;

create or replace function public.is_staff(target_restaurant uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and restaurant_id = target_restaurant
      and role in ('super_admin', 'admin', 'employee')
  )
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  default_restaurant_id uuid := '11111111-1111-1111-1111-111111111111';
begin
  insert into public.profiles (
    id,
    restaurant_id,
    role,
    full_name,
    email,
    phone,
    points,
    current_streak
  )
  values (
    new.id,
    coalesce((new.raw_user_meta_data->>'restaurant_id')::uuid, default_restaurant_id),
    'customer',
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1), 'Cliente'),
    new.email,
    new.raw_user_meta_data->>'phone',
    0,
    0
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.restaurants enable row level security;
alter table public.profiles enable row level security;
alter table public.levels enable row level security;
alter table public.missions enable row level security;
alter table public.user_missions enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.rewards enable row level security;
alter table public.redemptions enable row level security;

create policy "restaurants_read_all"
on public.restaurants
for select
using (true);

create policy "restaurants_staff_update"
on public.restaurants
for update
using (public.is_staff(id))
with check (public.is_staff(id));

create policy "profiles_read_own_or_staff"
on public.profiles
for select
using (id = auth.uid() or public.is_staff(restaurant_id));

create policy "profiles_insert_own_customer"
on public.profiles
for insert
with check (id = auth.uid() and role = 'customer');

create policy "profiles_update_own_customer"
on public.profiles
for update
using (id = auth.uid() and role = 'customer')
with check (id = auth.uid() and role = 'customer');

create policy "profiles_staff_manage"
on public.profiles
for all
using (public.is_staff(restaurant_id))
with check (public.is_staff(restaurant_id));

create policy "levels_read_all"
on public.levels
for select
using (true);

create policy "levels_staff_manage"
on public.levels
for all
using (public.is_staff(restaurant_id))
with check (public.is_staff(restaurant_id));

create policy "missions_read_active_or_staff"
on public.missions
for select
using (is_active = true or public.is_staff(restaurant_id));

create policy "missions_staff_manage"
on public.missions
for all
using (public.is_staff(restaurant_id))
with check (public.is_staff(restaurant_id));

create policy "user_missions_read_own_or_staff"
on public.user_missions
for select
using (
  user_id = auth.uid()
  or exists (
    select 1
    from public.missions m
    where m.id = mission_id
      and public.is_staff(m.restaurant_id)
  )
);

create policy "user_missions_staff_manage"
on public.user_missions
for all
using (
  exists (
    select 1
    from public.missions m
    where m.id = mission_id
      and public.is_staff(m.restaurant_id)
  )
)
with check (
  exists (
    select 1
    from public.missions m
    where m.id = mission_id
      and public.is_staff(m.restaurant_id)
  )
);

create policy "achievements_read_all"
on public.achievements
for select
using (true);

create policy "achievements_staff_manage"
on public.achievements
for all
using (public.is_staff(restaurant_id))
with check (public.is_staff(restaurant_id));

create policy "user_achievements_read_own_or_staff"
on public.user_achievements
for select
using (
  user_id = auth.uid()
  or exists (
    select 1
    from public.achievements a
    where a.id = achievement_id
      and public.is_staff(a.restaurant_id)
  )
);

create policy "user_achievements_staff_manage"
on public.user_achievements
for all
using (
  exists (
    select 1
    from public.achievements a
    where a.id = achievement_id
      and public.is_staff(a.restaurant_id)
  )
)
with check (
  exists (
    select 1
    from public.achievements a
    where a.id = achievement_id
      and public.is_staff(a.restaurant_id)
  )
);

create policy "rewards_read_active_or_staff"
on public.rewards
for select
using (is_active = true or public.is_staff(restaurant_id));

create policy "rewards_staff_manage"
on public.rewards
for all
using (public.is_staff(restaurant_id))
with check (public.is_staff(restaurant_id));

create policy "redemptions_read_own_or_staff"
on public.redemptions
for select
using (user_id = auth.uid() or public.is_staff(restaurant_id));

create policy "redemptions_insert_own"
on public.redemptions
for insert
with check (user_id = auth.uid());

create policy "redemptions_staff_update"
on public.redemptions
for update
using (public.is_staff(restaurant_id))
with check (public.is_staff(restaurant_id));

create policy "redemptions_delete_own_finished"
on public.redemptions
for delete
using (user_id = auth.uid() and status in ('used', 'expired', 'cancelled'));

insert into public.restaurants (
  id,
  name,
  slug,
  logo_url,
  primary_color,
  secondary_color,
  banner_url,
  point_rules
)
values (
  '11111111-1111-1111-1111-111111111111',
  'Verde Bistro',
  'verde-bistro',
  null,
  '#168a5b',
  '#f4b942',
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=80',
  '[
    {"action":"Compra realizada","points":100},
    {"action":"Reserva confirmada","points":45},
    {"action":"Referir amigo","points":300},
    {"action":"Completar mision","points":150}
  ]'::jsonb
);

insert into public.levels (
  restaurant_id,
  name,
  icon,
  color,
  min_points,
  benefits
)
values
  (
    '11111111-1111-1111-1111-111111111111',
    'Bronce',
    'Medal',
    '#ba7a45',
    0,
    '["Descuentos sorpresa","Misiones semanales"]'::jsonb
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'Plata',
    'Award',
    '#8b96a8',
    1200,
    '["Prioridad en reservas","Regalo de cumpleanos"]'::jsonb
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'Oro',
    'Crown',
    '#d89b19',
    3000,
    '["Postre mensual","Eventos privados"]'::jsonb
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'Diamante',
    'Gem',
    '#2ea6ff',
    6500,
    '["Menu degustacion","Mesa preferencial"]'::jsonb
  );

insert into public.missions (
  restaurant_id,
  name,
  description,
  type,
  goal,
  reward_points,
  expires_at
)
values
  (
    '11111111-1111-1111-1111-111111111111',
    'Fan de la Semana',
    'Visita el restaurante 3 veces esta semana.',
    'weekly',
    3,
    420,
    now() + interval '7 days'
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'Almuerzo Verde',
    'Prueba dos platos vegetarianos.',
    'monthly',
    2,
    300,
    now() + interval '30 days'
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'Mesa Compartida',
    'Invita a un amigo que venga por primera vez.',
    'monthly',
    1,
    500,
    now() + interval '30 days'
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'Cafe de Hoy',
    'Suma una bebida a tu pedido.',
    'daily',
    1,
    90,
    now() + interval '1 day'
  );

insert into public.rewards (
  restaurant_id,
  name,
  description,
  image_icon,
  cost,
  stock,
  expires_at
)
values
  (
    '11111111-1111-1111-1111-111111111111',
    'Cafe gratis',
    'Cualquier cafe de la carta.',
    'Coffee',
    650,
    18,
    null
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'Postre de la casa',
    'Canjeable con una comida principal.',
    'CakeSlice',
    1350,
    9,
    null
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    '20% de descuento',
    'Para mesas de hasta cuatro personas.',
    'Gift',
    2200,
    12,
    now() + interval '45 days'
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'Menu especial',
    'Experiencia de temporada para miembros Oro.',
    'Utensils',
    4200,
    4,
    null
  );

insert into public.achievements (
  restaurant_id,
  name,
  description,
  badge_icon,
  reward_description,
  reward_points,
  is_secret
)
values
  (
    '11111111-1111-1111-1111-111111111111',
    'Primer Pedido',
    'Hiciste tu primera compra.',
    'BadgeCheck',
    '120 puntos',
    120,
    false
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'Cliente Frecuente',
    'Cinco visitas en un mes.',
    'Flame',
    'Cafe gratis',
    0,
    false
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'Explorador',
    'Probaste platos de tres categorias.',
    'Rocket',
    '300 puntos',
    300,
    false
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'Embajador',
    'Referiste a tres amigos.',
    'Handshake',
    'Postre premium',
    0,
    false
  ),
  (
    '11111111-1111-1111-1111-111111111111',
    'Fanatico',
    'Doce semanas de racha.',
    'Trophy',
    'Menu especial',
    0,
    true
  );
