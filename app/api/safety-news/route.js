import { loadSafetyNews } from '../../../lib/safety-news-feed.mjs';

export const dynamic = 'force-dynamic';

export async function GET() {
  return Response.json(await loadSafetyNews(), { headers: { 'Cache-Control': 'no-store' } });
}
