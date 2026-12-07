-- Foundation for cross-device preferences, uploaded fonts and Caderno notes.
-- Applied to the Supabase project MeuAppEstudos (nwwwydwevgftbpjuasgz).
-- All rows and font objects are private to the authenticated owner.

create table if not exists public.app_user_data (
  user_id uuid not null references auth.users(id) on delete cascade,
  data_key text not null check (length(btrim(data_key)) between 1 and 80),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, data_key)
);
alter table public.app_user_data enable row level security;
revoke all on table public.app_user_data from authenticated, anon, public;
grant select, insert, update, delete on table public.app_user_data to authenticated;
drop policy if exists app_user_data_select_own on public.app_user_data;
create policy app_user_data_select_own on public.app_user_data
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists app_user_data_insert_own on public.app_user_data;
create policy app_user_data_insert_own on public.app_user_data
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists app_user_data_update_own on public.app_user_data;
create policy app_user_data_update_own on public.app_user_data
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists app_user_data_delete_own on public.app_user_data;
create policy app_user_data_delete_own on public.app_user_data
  for delete to authenticated using ((select auth.uid()) = user_id);

create table if not exists public.caderno_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default '',
  content text not null default '',
  subject text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index if not exists caderno_notes_user_updated_idx
  on public.caderno_notes (user_id, updated_at desc);
alter table public.caderno_notes enable row level security;
revoke all on table public.caderno_notes from authenticated, anon, public;
grant select, insert, update, delete on table public.caderno_notes to authenticated;
drop policy if exists caderno_notes_select_own on public.caderno_notes;
create policy caderno_notes_select_own on public.caderno_notes
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists caderno_notes_insert_own on public.caderno_notes;
create policy caderno_notes_insert_own on public.caderno_notes
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists caderno_notes_update_own on public.caderno_notes;
create policy caderno_notes_update_own on public.caderno_notes
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists caderno_notes_delete_own on public.caderno_notes;
create policy caderno_notes_delete_own on public.caderno_notes
  for delete to authenticated using ((select auth.uid()) = user_id);

do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='app_user_data') then
    alter publication supabase_realtime add table public.app_user_data;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='caderno_notes') then
    alter publication supabase_realtime add table public.caderno_notes;
  end if;
end $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('app-fonts', 'app-fonts', false, 10485760,
  array['font/woff','font/woff2','font/ttf','font/otf','application/font-woff','application/font-sfnt','application/octet-stream'])
on conflict (id) do update set public=false, file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;

drop policy if exists app_fonts_select_own on storage.objects;
create policy app_fonts_select_own on storage.objects for select to authenticated
  using (bucket_id='app-fonts' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists app_fonts_insert_own on storage.objects;
create policy app_fonts_insert_own on storage.objects for insert to authenticated
  with check (bucket_id='app-fonts' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists app_fonts_update_own on storage.objects;
create policy app_fonts_update_own on storage.objects for update to authenticated
  using (bucket_id='app-fonts' and (storage.foldername(name))[1]=(select auth.uid())::text)
  with check (bucket_id='app-fonts' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists app_fonts_delete_own on storage.objects;
create policy app_fonts_delete_own on storage.objects for delete to authenticated
  using (bucket_id='app-fonts' and (storage.foldername(name))[1]=(select auth.uid())::text);

-- Caderno: one row per page or disc, with a JSON payload and deletion tombstone.
create table if not exists public.caderno_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('pages','discs')),
  id text not null check (length(btrim(id)) between 1 and 160),
  data jsonb not null,
  updated bigint not null default 0,
  deleted_at timestamptz,
  primary key (user_id, kind, id)
);
create index if not exists caderno_items_user_kind_updated_idx
  on public.caderno_items (user_id, kind, updated desc);
alter table public.caderno_items enable row level security;
revoke all on table public.caderno_items from authenticated, anon, public;
grant select, insert, update, delete on table public.caderno_items to authenticated;
drop policy if exists caderno_items_select_own on public.caderno_items;
create policy caderno_items_select_own on public.caderno_items
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists caderno_items_insert_own on public.caderno_items;
create policy caderno_items_insert_own on public.caderno_items
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists caderno_items_update_own on public.caderno_items;
create policy caderno_items_update_own on public.caderno_items
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists caderno_items_delete_own on public.caderno_items;
create policy caderno_items_delete_own on public.caderno_items
  for delete to authenticated using ((select auth.uid()) = user_id);
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='caderno_items') then
    alter publication supabase_realtime add table public.caderno_items;
  end if;
end $$;

-- Private bucket for Caderno page payloads and background images.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('app-user-files', 'app-user-files', false, 52428800,
  array['image/jpeg','image/png','image/webp','image/avif','application/json','application/octet-stream'])
on conflict (id) do update set public=false, file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists app_user_files_select_own on storage.objects;
create policy app_user_files_select_own on storage.objects for select to authenticated
  using (bucket_id='app-user-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists app_user_files_insert_own on storage.objects;
create policy app_user_files_insert_own on storage.objects for insert to authenticated
  with check (bucket_id='app-user-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists app_user_files_update_own on storage.objects;
create policy app_user_files_update_own on storage.objects for update to authenticated
  using (bucket_id='app-user-files' and (storage.foldername(name))[1]=(select auth.uid())::text)
  with check (bucket_id='app-user-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
drop policy if exists app_user_files_delete_own on storage.objects;
create policy app_user_files_delete_own on storage.objects for delete to authenticated
  using (bucket_id='app-user-files' and (storage.foldername(name))[1]=(select auth.uid())::text);
