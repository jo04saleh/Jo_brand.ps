import { eq } from 'drizzle-orm';
import { db, schema } from '@/lib/server/db';

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const [f] = await (await db()).select().from(schema.files).where(eq(schema.files.id, id));
  if (!f) return new Response('not found', { status: 404 });
  return new Response(Buffer.from(f.data, 'base64'), { headers: { 'content-type': f.mime, 'cache-control': 'public, max-age=31536000, immutable' } });
}
