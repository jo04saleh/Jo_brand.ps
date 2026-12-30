import { boolean, integer, jsonb, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  phone: text('phone').notNull().unique(),
  passHash: text('pass_hash').notNull(),
  role: text('role').$type<'customer' | 'admin'>().notNull().default('customer'),
  city: text('city'), address: text('address'), region: integer('region'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/** Ready designs added by the admin, plus overrides (price, hidden) of the built-in catalog. */
export const designs = pgTable('designs', {
  id: text('id').primaryKey(),
  data: jsonb('data').notNull(),
  builtIn: boolean('built_in').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/** Key/value config: garments (pieces & colours) and delivery settings. */
export const config = pgTable('config', { key: text('key').primaryKey(), value: jsonb('value').notNull() });

export const counters = pgTable('counters', { name: text('name').primaryKey(), value: integer('value').notNull() });

export const quotes = pgTable('quotes', {
  id: text('id').primaryKey(),
  no: integer('no').notNull(),
  userId: text('user_id'),
  data: jsonb('data').notNull(),
  status: text('status').notNull().default('wait'),
  price: integer('price'), adminNote: text('admin_note'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orders = pgTable('orders', {
  id: text('id').primaryKey(),
  no: integer('no').notNull(),
  userId: text('user_id').notNull(),
  data: jsonb('data').notNull(),
  status: text('status').notNull().default('new'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  to: text('to').notNull(),
  kind: text('kind').notNull(),
  params: jsonb('params').notNull(),
  link: text('link'),
  read: boolean('read').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

/** Uploaded images (design photos, price-request renders). Kept in the database so any host works; swap for S3 later. */
export const files = pgTable('files', {
  id: text('id').primaryKey(),
  mime: text('mime').notNull(),
  data: text('data').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
