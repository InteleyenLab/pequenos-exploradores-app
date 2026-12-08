-- Planes nuevos: Básico (solo plataforma) y Pro (con docente). Los anteriores tenían clases: pasan a Pro.
alter table estudiante drop constraint if exists estudiante_plan_check;
update estudiante set plan = 'Pro' where plan in ('Inicial', 'Intermedio', 'Avanzado');
alter table estudiante add constraint estudiante_plan_check check (plan in ('Básico', 'Pro'));
