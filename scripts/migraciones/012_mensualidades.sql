create table if not exists pago (
  estudiante_id text not null references estudiante(id) on delete cascade,
  mes date not null check (extract(day from mes) = 1),
  confirmado_en timestamptz not null default now(),
  confirmado_por text references "user"(id) on delete set null,
  primary key (estudiante_id, mes)
);

-- Traspaso de lo ya confirmado. La columna estudiante.pagado_en queda sin uso (no se borra).
insert into pago (estudiante_id, mes, confirmado_en, confirmado_por)
select id, date_trunc('month', pagado_en at time zone 'America/Bogota')::date, pagado_en, pagado_por
  from estudiante
 where pagado_en is not null
on conflict do nothing;

-- Única definición de "al día": mes calendario pagado, o el anterior pagado y vamos en los primeros 5 días.
create or replace function pago_vigente(est text, hoy date default (now() at time zone 'America/Bogota')::date)
returns timestamptz language sql stable as $$
  select max(confirmado_en)
    from pago
   where estudiante_id = est
     and (mes = date_trunc('month', hoy)::date
          or (extract(day from hoy) <= 5 and mes = (date_trunc('month', hoy) - interval '1 month')::date))
$$;

alter table clase add column if not exists duracion_min integer not null default 60 check (duracion_min between 15 and 240);
