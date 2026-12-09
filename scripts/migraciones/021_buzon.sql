-- Buzón de la dirección: los mensajes del formulario de contacto de la página quedan guardados aquí.
create table if not exists mensaje_contacto (
  id text primary key default gen_random_uuid()::text,
  nombre text not null,
  contacto text not null,
  grado text not null,
  materia text not null,
  interes text not null,
  mensaje text not null default '',
  ip_hash text,
  estado text not null default 'nuevo' check (estado in ('nuevo', 'atendido')),
  creado_en timestamptz not null default now(),
  atendido_en timestamptz,
  atendido_por text references "user"(id) on delete set null
);
create index if not exists mensaje_contacto_estado_idx on mensaje_contacto (estado, creado_en desc);
create index if not exists mensaje_contacto_ip_idx on mensaje_contacto (ip_hash, creado_en desc);
