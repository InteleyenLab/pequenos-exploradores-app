create table if not exists clase (
  id text primary key default gen_random_uuid()::text,
  estudiante_id text not null references estudiante(id) on delete cascade,
  docente_id text references "user"(id) on delete set null,
  inicia_en timestamptz not null,
  tema text not null check (length(tema) between 1 and 120),
  enlace text,
  estado text not null default 'programada' check (estado in ('programada','dada','cancelada')),
  nota_interna text not null default '',
  mensaje_familia text not null default '',
  creada_en timestamptz not null default now()
);
create index if not exists clase_estudiante_idx on clase (estudiante_id, inicia_en desc);
