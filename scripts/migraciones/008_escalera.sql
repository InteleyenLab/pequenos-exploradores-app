alter table respuesta add column if not exists intentos int not null default 1;
alter table respuesta add column if not exists con_ayuda boolean not null default false;

create table if not exists intento_practica (
  tarea_id text not null references tarea(id) on delete cascade,
  orden int not null check (orden >= 1),
  fallos int not null default 0 check (fallos between 0 and 2),
  ultimo_error text,
  ultima_dada text,
  refuerzo_pendiente boolean not null default false,
  actualizado_en timestamptz not null default now(),
  primary key (tarea_id, orden)
);
