-- Products table: cached product data synced from Krónan API daily
create table products (
  sku text primary key,
  name text not null,
  price integer not null,
  image_url text,
  thumbnail_url text,
  category_slug text,
  category_name text,
  country_of_origin text,
  tags jsonb default '[]',
  description text,
  price_per_kilo integer,
  last_synced_at timestamptz default now()
);

-- Daily products table: one row per calendar day (UTC)
create table daily_products (
  date date primary key,
  sku text references products(sku) not null,
  created_at timestamptz default now()
);

-- Game sessions table: anonymous per-browser session tracking
create table game_sessions (
  id uuid primary key default gen_random_uuid(),
  session_token text not null,
  date date not null references daily_products(date),
  guesses jsonb default '[]',
  solved boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(session_token, date)
);

-- Global stats table: aggregated daily stats
create table global_stats (
  date date primary key references daily_products(date),
  total_plays integer default 0,
  total_solves integer default 0,
  guess_distribution jsonb default '{"1":0,"2":0,"3":0,"4":0,"5":0,"6":0,"failed":0}'
);

-- Enable Row Level Security
alter table products enable row level security;
alter table daily_products enable row level security;
alter table game_sessions enable row level security;
alter table global_stats enable row level security;

-- Products: read-only for public
create policy "Products are publicly readable"
  on products for select
  using (true);

-- Daily products: read-only for public
create policy "Daily products are publicly readable"
  on daily_products for select
  using (true);

-- Game sessions: anyone can insert, update, and select (using session token as identity)
create policy "Anyone can create game sessions"
  on game_sessions for insert
  with check (true);

create policy "Anyone can view game sessions"
  on game_sessions for select
  using (true);

create policy "Anyone can update game sessions"
  on game_sessions for update
  using (true);

-- Global stats: read-only for public
create policy "Global stats are publicly readable"
  on global_stats for select
  using (true);

-- Index for faster session lookups
create index idx_game_sessions_token_date on game_sessions(session_token, date);
