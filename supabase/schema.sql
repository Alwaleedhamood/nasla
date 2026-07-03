-- إعداد Supabase لمتجر «نصلة»
-- شغّل هذا الملف مرة واحدة في: Supabase Dashboard → SQL Editor → New query → Run

-- 1) جدول حالة التطبيق (يخزّن كل البيانات: الأقسام، المنتجات، الإعلانات، الطلبات، أنواع المصار)
create table if not exists public.app_state (
  id integer primary key,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

-- الوصول يتم من السيرفر فقط بمفتاح service_role (يتخطى RLS)، فنبقي الجدول مغلقًا للعامة.
alter table public.app_state enable row level security;

-- 2) مخزن الصور (bucket عام للقراءة)
insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', true)
on conflict (id) do nothing;
