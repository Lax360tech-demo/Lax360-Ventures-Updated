-- Run this in your Supabase Dashboard -> SQL Editor

create table if not exists public.users (
  id text primary key,
  full_name text not null,
  email text not null unique,
  mobile text default '',
  password_hash text not null,
  role text not null default 'user' check (role in ('user', 'admin', 'super_admin')),
  profile_data jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.user_sessions (
  jti text primary key,
  user_id text not null references public.users(id) on delete cascade,
  expires_at timestamptz not null,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_users_email on public.users (email);
create index if not exists idx_user_sessions_user_id on public.user_sessions (user_id);

-- Lock down direct public/anon access; backend uses SUPABASE_SERVICE_ROLE_KEY
alter table public.users enable row level security;
alter table public.user_sessions enable row level security;

create table if not exists public.cms_state (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.cms_state enable row level security;
