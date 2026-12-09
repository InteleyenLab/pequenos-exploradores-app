-- Quién está conectado ahora: cada pantalla abierta avisa cada minuto. Los inicios y salidas quedan en la auditoría.
create table if not exists presencia (
  usuario_id text primary key references "user"(id) on delete cascade,
  visto_en timestamptz not null default now()
);
