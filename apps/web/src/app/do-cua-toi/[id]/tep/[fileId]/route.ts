import { apiClient } from '@/lib/api';
import { passFile } from '@/lib/pass-file';

/** A photo or paper of the signed-in user's item. */
export async function GET(
  _request: Request,
  { params }: RouteContext<'/do-cua-toi/[id]/tep/[fileId]'>,
) {
  const path = await params;
  return passFile((token) =>
    apiClient(token).GET('/items/{id}/files/{fileId}', {
      params: { path },
      parseAs: 'stream',
      signal: AbortSignal.timeout(30_000),
    }),
  );
}
