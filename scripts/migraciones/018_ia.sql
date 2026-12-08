-- La familia decide aparte si su hijo o hija usa el asistente con IA. Sin un "sí", es "no".
alter table estudiante add column if not exists ia_autorizada boolean not null default false;
