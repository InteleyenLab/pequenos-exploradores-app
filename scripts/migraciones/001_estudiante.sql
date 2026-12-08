create table if not exists estudiante (
  id text primary key default gen_random_uuid()::text,
  alias text not null check (length(alias) between 1 and 30),
  grado int not null check (grado between 1 and 11),
  plan text not null check (plan in ('Inicial','Intermedio','Avanzado')),
  cuenta_id text not null unique references "user"(id) on delete cascade,
  acudiente_id text not null references "user"(id),
  docente_id text references "user"(id) on delete set null,
  autorizado_en timestamptz,
  autorizado_por text references "user"(id),
  autorizacion_version text,
  pagado_en timestamptz,
  pagado_por text references "user"(id),
  creado_en timestamptz not null default now()
);
