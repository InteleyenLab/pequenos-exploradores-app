alter table respuesta add column if not exists refuerzo_enunciado text;
alter table respuesta add column if not exists refuerzo_dada text;
alter table respuesta add column if not exists refuerzo_esperada text;
alter table respuesta add column if not exists refuerzo_correcta boolean;
alter table respuesta add column if not exists refuerzo_causa text;
