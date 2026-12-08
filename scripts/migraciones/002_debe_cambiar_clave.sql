alter table "user"
  add column if not exists debe_cambiar_clave boolean not null default false;
