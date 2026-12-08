create table if not exists diagnostico (
  id text primary key default gen_random_uuid()::text,
  estudiante_id text not null references estudiante(id) on delete cascade,
  estado jsonb not null,
  iniciado_en timestamptz not null default now(),
  terminado_en timestamptz
);
create unique index if not exists diagnostico_activo_unico
  on diagnostico (estudiante_id)
  where terminado_en is null;
