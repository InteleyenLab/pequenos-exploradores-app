alter table clase add column if not exists cancelada_por text check (cancelada_por in ('familia', 'escuela'));
alter table clase add column if not exists aviso_en timestamptz;
alter table clase add column if not exists por_salud boolean not null default false;
alter table clase add column if not exists se_repone boolean;
