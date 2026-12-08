-- Plan ProMax (clases en casa) y número de clases al mes elegido por la familia.
alter table estudiante drop constraint if exists estudiante_plan_check;
alter table estudiante add constraint estudiante_plan_check check (plan in ('Básico', 'Pro', 'ProMax'));
alter table estudiante add column clases_mes integer not null default 4 check (clases_mes between 4 and 20);
