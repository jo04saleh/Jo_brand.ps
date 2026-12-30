// Creates the tables on first start, so a fresh database works without a migration step.
// The same schema lives in schema.ts for Drizzle (drizzle-kit can generate migrations from it).
export const BOOTSTRAP_SQL = `
create table if not exists users (id text primary key, name text not null, phone text not null unique, pass_hash text not null, role text not null default 'customer', city text, address text, region integer, created_at timestamp not null default now());
create table if not exists designs (id text primary key, data jsonb not null, built_in boolean not null default false, created_at timestamp not null default now());
create table if not exists config (key text primary key, value jsonb not null);
create table if not exists counters (name text primary key, value integer not null);
create table if not exists quotes (id text primary key, no integer not null, user_id text, data jsonb not null, status text not null default 'wait', price integer, admin_note text, created_at timestamp not null default now());
create table if not exists orders (id text primary key, no integer not null, user_id text not null, data jsonb not null, status text not null default 'new', created_at timestamp not null default now());
create table if not exists notifications (id serial primary key, "to" text not null, kind text not null, params jsonb not null, link text, read boolean not null default false, created_at timestamp not null default now());
create table if not exists files (id text primary key, mime text not null, data text not null, created_at timestamp not null default now());
create index if not exists notifications_to_idx on notifications ("to");
create index if not exists quotes_user_idx on quotes (user_id);
create index if not exists orders_user_idx on orders (user_id);
insert into counters (name, value) values ('quote', 1041), ('order', 5000) on conflict do nothing;
`;
