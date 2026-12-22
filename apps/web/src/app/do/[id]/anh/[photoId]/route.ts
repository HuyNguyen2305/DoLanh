import { apiClient } from '@/lib/api';
import { passFile } from '@/lib/pass-file';

/** A photo of a listing. Before it is published only the seller and admins get it. */
export async function GET(_request: Request, { params }: RouteContext<'/do/[id]/anh/[photoId]'>) {
  const path = await params;
  return passFile((token) =>
    apiClient(token).GET('/listings/{id}/photos/{photoId}', {
      params: { path },
      parseAs: 'stream',
      signal: AbortSignal.timeout(30_000),
    }),
  );
}
