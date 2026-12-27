create table if not exists settings (
  key text primary key,
  value text not null
);

create table if not exists eras (
  id serial primary key,
  name text not null,
  sort_order integer not null default 0
);

create table if not exists skills (
  id serial primary key,
  name text not null,
  pillar text not null,
  era_id integer references eras(id) on delete set null,
  description text not null default '',
  level integer not null default 0 check (level >= 0 and level <= 4),
  level_1 text not null default '',
  level_2 text not null default '',
  level_3 text not null default '',
  level_4 text not null default '',
  sort_order integer not null default 0
);

create table if not exists skill_prerequisites (
  skill_id integer not null references skills(id) on delete cascade,
  requires_id integer not null references skills(id) on delete cascade,
  primary key (skill_id, requires_id),
  check (skill_id <> requires_id)
);

create table if not exists photos (
  id serial primary key,
  mime text not null,
  bytes bytea not null,
  created_at timestamptz not null default now()
);

create table if not exists inventory_items (
  id serial primary key,
  name text not null,
  quantity numeric(12, 2) not null default 1 check (quantity >= 0),
  category text not null check (category in ('Recolectado', 'Fabricado', 'Comprado', 'Intercambiado')),
  icon text not null default '',
  photo_id integer references photos(id) on delete set null,
  skill_id integer references skills(id) on delete set null,
  cost_cents integer not null default 0 check (cost_cents >= 0),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists wallet_entries (
  id serial primary key,
  direction text not null check (direction in ('in', 'out')),
  kind text not null,
  amount_cents integer not null check (amount_cents > 0),
  balance_after_cents integer not null check (balance_after_cents >= 0),
  title text not null,
  notes text not null default '',
  item_id integer references inventory_items(id) on delete set null,
  episode_id integer,
  youtube_url text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists activity (
  id serial primary key,
  kind text not null,
  title text not null,
  detail text not null default '',
  skill_id integer references skills(id) on delete set null,
  episode_id integer,
  youtube_url text not null default '',
  amount_cents integer,
  created_at timestamptz not null default now()
);

create table if not exists episodes (
  id serial primary key,
  number integer not null unique check (number > 0),
  title text not null,
  episode_date date not null,
  youtube_url text not null default '',
  skill_id integer references skills(id) on delete set null,
  target_level integer check (target_level is null or (target_level >= 0 and target_level <= 4)),
  starting_inventory jsonb not null default '[]'::jsonb,
  starting_notes text not null default '',
  process text not null default '',
  failures text not null default '',
  result text not null default '',
  leveled_up boolean not null default false,
  level_applied boolean not null default false,
  sold boolean not null default false,
  sale_cents integer not null default 0 check (sale_cents >= 0),
  sale_applied boolean not null default false,
  ending_inventory jsonb not null default '[]'::jsonb,
  ending_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists trophies (
  id serial primary key,
  title text not null,
  description text not null default '',
  unlocked boolean not null default false,
  unlocked_at date,
  sort_order integer not null default 0
);

create table if not exists rules (
  id serial primary key,
  body text not null,
  sort_order integer not null default 0
);

create table if not exists sessions (
  token_hash text primary key,
  expires_at timestamptz not null
);

insert into settings (key, value) values
  ('wallet_cents', '0'),
  ('character_name', 'Joan Salvatella'),
  ('channel_name', 'Nivel 0')
on conflict (key) do nothing;

insert into eras (id, name, sort_order) values
  (1, 'Era 0 · Cero absoluto', 0),
  (2, 'Era 1 · Contenedores y fuego', 1),
  (3, 'Era 2 · Metalurgia básica', 2),
  (4, 'Era 3 · Carpintería', 3);

insert into skills (id, name, pillar, era_id, description, level, level_1, level_2, level_3, level_4, sort_order) values
  (1, 'Jardinería', 'A', 1, 'Cultivar plantas con intención: suelo, riego, temporada y cosecha.', 0, 'Una planta que se ve bien.', 'Un cultivo que da algo usable.', 'Cosecha que se puede vender.', 'Huerto o encargo con resultado constante.', 0),
  (2, 'Agricultura básica', 'A', 1, 'Pasar de maceta a bancal: suelo, siembra, rotación y cuidado del cultivo.', 0, 'Un bancal de prueba.', 'Un cultivo que alimenta.', 'Excedente vendible.', 'Producción estable de temporada.', 1),
  (3, 'Fermentación', 'A', 1, 'Transformar alimentos con microbios de forma segura y repetible.', 0, 'Un tarro de prueba.', 'Un fermento comestible.', 'Un lote que se puede vender.', 'Encargo o tanda con receta propia.', 2),
  (4, 'Cocina', 'A', 1, 'Convertir ingredientes en comida completa, sabrosa y repetible.', 0, 'Un plato de casa.', 'Una comida completa.', 'Un plato que alguien pagaría.', 'Menú o encargo para otros.', 3),
  (5, 'Conservación', 'A', 1, 'Guardar comida en el tiempo: secado, sal, conserva y despensa.', 0, 'Una conserva de prueba.', 'Despensa útil para casa.', 'Un lote vendible.', 'Producción por encargo.', 4),
  (6, 'Cerámica', 'B', 2, 'Dar forma a la arcilla y cocerla hasta obtener piezas usables.', 0, 'Cuenco decorativo.', 'Recipiente funcional.', 'Pieza vendible.', 'Encargo o set.', 5),
  (7, 'Gestión del fuego', 'B', 2, 'Encender, mantener y usar el fuego con control y seguridad.', 0, 'Fuego de práctica.', 'Fuego útil de taller o cocina.', 'Fuego al servicio de una pieza vendible.', 'Dominio para cocciones y encargos.', 6),
  (8, 'Metalurgia', 'B', 3, 'Entender y trabajar el metal: calor, forma y propiedades básicas.', 0, 'Pieza o lingote de prueba.', 'Metal usable en el taller.', 'Pieza vendible.', 'Encargo con especificación.', 7),
  (9, 'Herrería', 'B', 3, 'Forjar herramientas y piezas útiles a partir del metal.', 0, 'Pieza decorativa.', 'Herramienta funcional.', 'Herramienta vendible.', 'Encargo a medida.', 8),
  (10, 'Carpintería', 'B', 4, 'Trabajar la madera para hacer objetos, uniones y estructuras.', 0, 'Objeto decorativo.', 'Mueble o útil funcional.', 'Pieza vendible.', 'Encargo a medida.', 9),
  (11, 'Cuero', 'B', null, 'Cortar, coser y acabar piezas de cuero usables.', 0, 'Pieza decorativa.', 'Funda, correa o útil funcional.', 'Pieza vendible.', 'Encargo a medida.', 10),
  (12, 'Lockpicking (legal)', 'C', null, 'Abrir cerraduras propias o de práctica, siempre dentro de la ley.', 0, 'Abrir un candado de práctica.', 'Abrir cerraduras propias.', 'Servicio legal cobrado.', 'Trabajo profesional legal.', 11),
  (13, 'Afilado', 'C', null, 'Devolver el filo a cuchillos y herramientas.', 0, 'Filo de práctica.', 'Herramienta que corta bien.', 'Servicio vendible.', 'Encargos recurrentes.', 12),
  (14, 'Reparación', 'C', null, 'Diagnosticar y arreglar objetos para que vuelvan a servir.', 0, 'Apaño visible.', 'Arreglo funcional.', 'Reparación cobrada.', 'Taller de encargos.', 13),
  (15, 'Electrónica básica', 'C', null, 'Medir, soldar y montar circuitos sencillos con seguridad.', 0, 'Circuito de prueba.', 'Montaje o reparación útil.', 'Servicio vendible.', 'Encargo con esquema propio.', 14),
  (16, 'Venta directa', 'D', null, 'Poner un precio, mostrar el trabajo y cobrar una venta.', 0, 'Primera oferta publicada.', 'Venta puntual cobrada.', 'Ventas repetidas.', 'Canal de venta estable.', 15),
  (17, 'Trueque', 'D', null, 'Intercambiar trabajo o materiales sin pasar solo por el dinero.', 0, 'Primer intercambio.', 'Trueque útil para el taller.', 'Trueque recurrente.', 'Red de trueque propia.', 16),
  (18, 'Encargos', 'D', null, 'Aceptar un pedido, acordar alcance y entregar a tiempo.', 0, 'Primer pedido hablado.', 'Pedido entregado.', 'Pedidos cobrados con repetición.', 'Cartera de clientes.', 17),
  (19, 'Contenido digital', 'D', null, 'Documentar el aprendizaje y convertirlo en piezas publicables.', 0, 'Primer vídeo o pieza.', 'Serie constante.', 'Contenido que genera ingreso.', 'Canal con audiencia propia.', 18);

insert into skill_prerequisites (skill_id, requires_id) values
  (2, 1),
  (5, 4),
  (6, 7),
  (8, 7),
  (9, 8),
  (13, 9),
  (18, 16);

insert into trophies (title, description, unlocked, unlocked_at, sort_order) values
  ('Primera venta', 'Cobrar la primera venta hecha con una habilidad propia.', false, null, 0),
  ('Primer trueque', 'Cerrar el primer intercambio.', false, null, 1),
  ('Mi primer martillo forjado', 'Forjar un martillo usable.', false, null, 2),
  ('Primera pieza de cerámica', 'Terminar la primera pieza de cerámica.', false, null, 3);

insert into rules (body, sort_order) values
  ('No gasto dinero que no haya ganado con mis habilidades.', 0),
  ('Materiales recolectados (campo, reciclaje, trueque) = coste 0.', 1),
  ('El tiempo no cuenta como coste (solo dinero).', 2),
  ('Cada habilidad tiene niveles.', 3),
  ('Puedo reinvertir beneficios en herramientas mejores.', 4);

select setval(pg_get_serial_sequence('eras', 'id'), (select max(id) from eras));
select setval(pg_get_serial_sequence('skills', 'id'), (select max(id) from skills));
