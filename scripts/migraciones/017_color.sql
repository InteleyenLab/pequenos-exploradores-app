-- El color que cada estudiante elige para sus pantallas (nulo: el de su edad)
alter table estudiante add column if not exists color text
  check (color in ('turquesa', 'azul', 'morado', 'rosado', 'verde', 'naranja'));
