create table if not exists tarea (
  id text primary key default gen_random_uuid()::text,
  estudiante_id text not null references estudiante(id) on delete cascade,
  habilidad text not null,
  total int not null default 5 check (total between 1 and 20),
  semilla bigint not null,
  creada_por text references "user"(id) on delete set null,
  automatica boolean not null default false,
  creada_en timestamptz not null default now()
);
create index if not exists tarea_estudiante_idx on tarea (estudiante_id, creada_en desc);

create table if not exists respuesta (
  id text primary key default gen_random_uuid()::text,
  tarea_id text not null references tarea(id) on delete cascade,
  orden int not null check (orden >= 1),
  enunciado text not null,
  dada text not null,
  esperada text not null,
  correcta boolean not null,
  causa text,
  respondida_en timestamptz not null default now(),
  unique (tarea_id, orden)
);
