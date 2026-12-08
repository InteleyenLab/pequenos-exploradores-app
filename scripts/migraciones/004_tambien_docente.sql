alter table "user"
  add column if not exists tambien_docente boolean not null default false;
