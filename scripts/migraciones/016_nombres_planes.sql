-- Nombres propios de los planes.
alter table estudiante drop constraint if exists estudiante_plan_check;
update estudiante set plan = case plan when 'Básico' then 'Explorador' when 'Pro' then 'Guía Virtual' when 'ProMax' then 'Guía en Casa' else plan end;
alter table estudiante add constraint estudiante_plan_check check (plan in ('Explorador', 'Guía Virtual', 'Guía en Casa'));
