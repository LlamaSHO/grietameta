create table if not exists public.catalogo_juegos (
  id text primary key,
  version text not null check (version ~ '^[0-9a-f]{12}$'),
  payload jsonb not null
);

alter table public.catalogo_juegos enable row level security;
revoke all on public.catalogo_juegos from public, anon, authenticated;
grant select on public.catalogo_juegos to anon, authenticated;

create policy catalogo_lectura_publica on public.catalogo_juegos
  for select to anon, authenticated using (true);
