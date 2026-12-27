create table if not exists pillars (
  id text primary key,
  name text not null,
  blurb text not null default '',
  sort_order integer not null default 0
);

insert into pillars (id, name, blurb, sort_order) values
  ('A', 'Producción biológica', 'Lo que crece, se cocina y se guarda.', 0),
  ('B', 'Transformación de materiales', 'Barro, fuego, metal, madera y cuero.', 1),
  ('C', 'Habilidades técnicas', 'Oficio de taller, preciso y útil.', 2),
  ('D', 'Monetización y mercado', 'Vender, trocar, encargar y contar el proceso.', 3)
on conflict (id) do nothing;

create table if not exists skill_plans (
  skill_id integer primary key references skills(id) on delete cascade,
  tools text not null default '',
  materials text not null default '',
  episode_ideas text not null default '',
  notes text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists planning_notes (
  id serial primary key,
  body text not null,
  skill_id integer references skills(id) on delete set null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists planning_steps (
  id serial primary key,
  title text not null,
  notes text not null default '',
  skill_id integer references skills(id) on delete set null,
  done boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
