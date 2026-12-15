-- English Learning Corner – cấu trúc dữ liệu trên Supabase (tùy chọn).
-- Chạy toàn bộ file này một lần trong Supabase → SQL Editor.
-- Mỗi tài khoản (phụ huynh / giáo viên) có nhiều hồ sơ học sinh; mỗi hồ sơ có một bản tiến độ (jsonb).

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  avatar text not null default '🙂' check (char_length(avatar) <= 16),
  created_at timestamptz not null default now()
);

create table if not exists public.progress (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

create index if not exists profiles_user_id_idx on public.profiles (user_id);
create index if not exists progress_user_id_idx on public.progress (user_id);

-- Row Level Security: mỗi tài khoản chỉ thấy và sửa được dữ liệu của chính mình
alter table public.profiles enable row level security;
alter table public.progress enable row level security;

drop policy if exists "profiles: chủ sở hữu" on public.profiles;
create policy "profiles: chủ sở hữu" on public.profiles
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "progress: chủ sở hữu" on public.progress;
create policy "progress: chủ sở hữu" on public.progress
  for all to authenticated
  using (user_id = auth.uid())
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.profiles p where p.id = profile_id and p.user_id = auth.uid())
  );
