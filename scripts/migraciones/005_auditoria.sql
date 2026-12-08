create table if not exists auditoria (
  id text primary key default gen_random_uuid()::text,
  usuario_id text references "user"(id) on delete set null,
  accion text not null,
  objeto text not null,
  creado_en timestamptz not null default now()
);
create index if not exists auditoria_creado_en_idx on auditoria (creado_en desc);
