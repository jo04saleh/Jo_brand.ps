import { endSession, handle } from '@/lib/server/api';
export const POST = handle(async () => { await endSession(); return new Response(null, { status: 204 }); });
