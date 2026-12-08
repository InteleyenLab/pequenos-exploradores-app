-- Plan para 2 hijos con un adulto que los acompaña.
alter table estudiante drop constraint if exists estudiante_plan_check;
alter table estudiante add constraint estudiante_plan_check
  check (plan in ('Explorador', 'Explorador en Familia', 'Guía Virtual', 'Guía en Casa'));
