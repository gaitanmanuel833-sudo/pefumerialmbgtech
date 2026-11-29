-- Ajustes editables desde el panel (WhatsApp y correo de contacto).
-- Pegar UNA sola vez en un SQL Editor vacío y pulsar Run.
drop table if exists public.ajustes cascade;
create table public.ajustes (
  clave text primary key,
  valor text not null default '',
  updated_at timestamptz not null default now(),
  constraint ajustes_whatsapp_valido check (clave <> 'whatsapp' or valor ~ '^[0-9]{8,15}$'),
  constraint ajustes_correo_valido check (clave <> 'correo' or valor = '' or valor ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')
);
alter table public.ajustes enable row level security;
create policy "publico lee ajustes" on public.ajustes for select using (true);
create policy "admin gestiona ajustes" on public.ajustes for all using (public.is_admin()) with check (public.is_admin());
grant select on public.ajustes to anon, authenticated;
grant insert, update, delete on public.ajustes to authenticated;
insert into public.ajustes (clave, valor) values ('whatsapp', '50500000000'), ('correo', '');
-- Verificación: debe mostrar 2 filas
select clave, valor from public.ajustes order by clave;
