import { isAdmin } from '../../../../../lib/admin-session';
import { serveProductPhoto } from '../../../../../lib/catalog-store';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await isAdmin()) return new Response(null, { status: 404 });
  return serveProductPhoto((await params).id, false);
}
