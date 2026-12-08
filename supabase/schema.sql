-- Dán toàn bộ file này vào Supabase > SQL Editor > New query > Run.
-- Có thể chạy lại nhiều lần mà không lỗi.

create table if not exists public.debtors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null,
  phone text,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  occurred_at timestamptz not null,
  title text not null,
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.session_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  session_id uuid not null references public.sessions on delete cascade,
  debtor_id uuid not null references public.debtors on delete cascade,
  amount bigint not null check (amount > 0)
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  debtor_id uuid not null references public.debtors on delete cascade,
  paid_at timestamptz not null,
  amount bigint not null check (amount > 0),
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.settings (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  interest_rate numeric not null default 4.5
);

create index if not exists session_items_session_idx on public.session_items (session_id);
create index if not exists session_items_debtor_idx on public.session_items (debtor_id);
create index if not exists payments_debtor_idx on public.payments (debtor_id);

-- Bảo mật: mỗi người dùng chỉ đọc/ghi được dữ liệu của chính mình.
alter table public.debtors enable row level security;
alter table public.sessions enable row level security;
alter table public.session_items enable row level security;
alter table public.payments enable row level security;
alter table public.settings enable row level security;

do $$
declare t text;
begin
  foreach t in array array['debtors','sessions','session_items','payments','settings'] loop
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format(
      'create policy "own rows" on public.%I for all to authenticated
         using (user_id = (select auth.uid()))
         with check (user_id = (select auth.uid()))', t);
  end loop;
end $$;

-- Cấp quyền truy cập bảng cho người đã đăng nhập (dự án Supabase mới không tự cấp).
-- Dữ liệu vẫn được RLS bảo vệ: mỗi người chỉ thấy dòng của mình.
grant usage on schema public to authenticated;
grant select, insert, update, delete on
  public.debtors, public.sessions, public.session_items,
  public.payments, public.settings
to authenticated;
