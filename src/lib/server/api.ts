import 'server-only';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';
import { eq, sql } from 'drizzle-orm';
import { db, schema } from './db';
import type { NoteKind, User } from '../types';

const COOKIE = 'jb_session';
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET || 'dev-only-change-me-in-production-please');

export const ok = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
export const uid = (p: string) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

export class HttpError extends Error { constructor(public code: string, public status: number) { super(code); } }
/** Wrap a route handler so thrown HttpErrors become JSON errors. */
export const handle = <A extends unknown[]>(fn: (...a: A) => Promise<Response>) => async (...a: A) => {
  try { return await fn(...a); }
  catch (e) { if (e instanceof HttpError) return fail(e.code, e.status); console.error(e); return fail('server', 500); }
};

type Row = typeof schema.users.$inferSelect;
export const publicUser = (u: Row): User => ({ id: u.id, name: u.name, phone: u.phone, city: u.city ?? undefined, address: u.address ?? undefined, region: u.region ?? undefined, role: u.role });
export const hashPass = (p: string) => bcrypt.hash(p, 10);
export const checkPass = (p: string, h: string) => bcrypt.compare(p, h);

export async function startSession(userId: string) {
  const token = await new SignJWT({ sub: userId }).setProtectedHeader({ alg: 'HS256' }).setIssuedAt().setExpirationTime('30d').sign(secret());
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 30 });
}
export async function endSession() { (await cookies()).delete(COOKIE); }

let adminChecked = false;
/** Creates the first admin account from ADMIN_PHONE / ADMIN_PASSWORD. */
export async function ensureAdmin() {
  if (adminChecked) return; adminChecked = true;
  const d = await db();
  const has = await d.select({ id: schema.users.id }).from(schema.users).where(eq(schema.users.role, 'admin')).limit(1);
  if (has.length) return;
  const phone = process.env.ADMIN_PHONE || '0590000000', pass = process.env.ADMIN_PASSWORD || 'jobrand';
  await d.insert(schema.users).values({ id: 'admin', name: 'Jo Brand', phone, passHash: await hashPass(pass), role: 'admin' }).onConflictDoNothing();
}

export async function currentUser(): Promise<Row | null> {
  await ensureAdmin();
  const t = (await cookies()).get(COOKIE)?.value; if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, secret());
    const [u] = await (await db()).select().from(schema.users).where(eq(schema.users.id, String(payload.sub)));
    return u || null;
  } catch { return null; }
}
export async function requireUser() { const u = await currentUser(); if (!u) throw new HttpError('auth', 401); return u; }
export async function requireAdmin() { const u = await requireUser(); if (u.role !== 'admin') throw new HttpError('forbidden', 403); return u; }

export async function nextNo(name: 'quote' | 'order') {
  const r = await (await db()).execute(sql`update counters set value = value + 1 where name = ${name} returning value`);
  const rows = (Array.isArray(r) ? r : (r as unknown as { rows: { value: number }[] }).rows) as { value: number }[];
  return Number(rows[0].value);
}

export async function notify(to: string, kind: NoteKind, params: Record<string, string | number>, link?: string) {
  await (await db()).insert(schema.notifications).values({ to, kind, params, link });
}

/** Store a data: URL image and return the URL it is served from. Non-data URLs pass through. */
export async function storeImage(src: string | null | undefined) {
  if (!src || !src.startsWith('data:')) return src ?? null;
  const m = /^data:([\w/+.-]+);base64,/.exec(src); if (!m) throw new HttpError('image', 400);
  if (src.length > 8_000_000) throw new HttpError('tooLarge', 413);
  const id = uid('f');
  await (await db()).insert(schema.files).values({ id, mime: m[1], data: src.slice(m[0].length) });
  return `/api/files/${id}`;
}

export async function getConfig<T>(key: string): Promise<T | null> {
  const [r] = await (await db()).select().from(schema.config).where(eq(schema.config.key, key));
  return (r?.value as T) ?? null;
}
export async function setConfig(key: string, value: unknown) {
  await (await db()).insert(schema.config).values({ key, value }).onConflictDoUpdate({ target: schema.config.key, set: { value } });
}
