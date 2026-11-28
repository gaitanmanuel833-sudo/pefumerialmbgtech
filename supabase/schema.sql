-- Perfumería Beltrán: esquema de Supabase. Ejecutar en SQL Editor.

create extension if not exists pgcrypto;

create table public.categorias (
  id uuid primary key default gen_random_uuid(),
  nombre text not null unique check (length(trim(nombre)) > 0),
  slug text not null unique,
  activa boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.productos (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique check (codigo ~ '^[A-Z]{3}-[0-9]{3,}$'),
  nombre text not null check (length(trim(nombre)) > 0),
  descripcion text not null check (length(trim(descripcion)) > 0),
  precio numeric(10,2) not null default 0 check (precio >= 0),
  categoria_id uuid not null references public.categorias(id) on delete restrict,
  imagen_url text,
  disponible boolean not null default true,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;
create trigger productos_updated before update on public.productos
  for each row execute function public.set_updated_at();

-- Administradores (solo quien esté aquí puede escribir)
create table public.admins (user_id uuid primary key references auth.users(id) on delete cascade);

create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- Seguridad a nivel de fila (RLS)
alter table public.categorias enable row level security;
alter table public.productos  enable row level security;
alter table public.admins     enable row level security;

create policy "publico lee categorias activas" on public.categorias for select using (activa or public.is_admin());
create policy "admin gestiona categorias" on public.categorias for all using (public.is_admin()) with check (public.is_admin());
create policy "publico lee productos activos" on public.productos for select using (activo or public.is_admin());
create policy "admin gestiona productos" on public.productos for all using (public.is_admin()) with check (public.is_admin());
create policy "admin se ve a si mismo" on public.admins for select using (user_id = auth.uid());

-- Imágenes: bucket público para leer, solo admin escribe
insert into storage.buckets (id, name, public) values ('productos', 'productos', true) on conflict do nothing;
create policy "publico ve imagenes" on storage.objects for select using (bucket_id = 'productos');
create policy "admin sube imagenes" on storage.objects for insert with check (bucket_id = 'productos' and public.is_admin());
create policy "admin edita imagenes" on storage.objects for update using (bucket_id = 'productos' and public.is_admin());
create policy "admin borra imagenes" on storage.objects for delete using (bucket_id = 'productos' and public.is_admin());

-- Datos iniciales: categorías y los 10 perfumes (precio 0 hasta que lo cargues)
insert into public.categorias (nombre, slug) values
  ('Hombre','hombre'), ('Mujer','mujer'), ('Unisex','unisex');

insert into public.productos (codigo, nombre, descripcion, categoria_id, imagen_url)
select v.codigo, v.nombre, v.descripcion, c.id, v.imagen
from (values
 ('PER-001','Elegance Noir','Una fragancia elegante y sofisticada para ocasiones especiales.','hombre','imagenes/perfume1.png'),
 ('PER-002','Royal Oud','Un aroma intenso con personalidad, elegancia y carácter.','hombre','imagenes/perfume2.jpg'),
 ('PER-003','Golden Bloom','Una esencia fresca, delicada y elegante para destacar cada momento.','mujer','imagenes/perfume3.png'),
 ('PER-004','Rose Essence','Una fragancia femenina, delicada y llena de personalidad.','mujer','imagenes/perfume4.png'),
 ('PER-005','Sensus','Una fragancia moderna para quienes buscan algo diferente. Producto de marca AVON.','unisex','imagenes/perfume5.png'),
 ('PER-006','Ocean Luxury','Una esencia fresca y exclusiva para cualquier ocasión.','unisex','imagenes/perfume6.jpg'),
 ('PER-007','Guess Girl (versión)','Fragancia dulce, atrevida y encantadora, con aire romántico.','mujer','imagenes/perfume7.jpeg'),
 ('PER-008','212 VIP Men (versión)','Pensada para hombres sofisticados y enérgicos, con estilo de vida social activo.','hombre','imagenes/perfume8.jpeg'),
 ('PER-009','La Vie Est Belle (versión)','Combinación dulce, floral y afrutada que transmite alegría y sofisticación.','mujer','imagenes/perfume9.jpeg'),
 ('PER-010','Eros Energy (versión)','Aroma cítrico, fresco y amaderado lleno de frescura y energía.','hombre','imagenes/perfume10.jpeg')
) as v(codigo, nombre, descripcion, cat, imagen)
join public.categorias c on c.slug = v.cat;

-- DESPUÉS de crear tu usuario en Authentication > Users, ejecuta (con TU correo):
-- insert into public.admins (user_id) select id from auth.users where email = 'TU_CORREO@ejemplo.com';
