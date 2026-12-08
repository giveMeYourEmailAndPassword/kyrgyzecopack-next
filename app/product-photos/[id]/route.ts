import { serveProductPhoto } from '../../../lib/catalog-store';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return serveProductPhoto((await params).id, true);
}
