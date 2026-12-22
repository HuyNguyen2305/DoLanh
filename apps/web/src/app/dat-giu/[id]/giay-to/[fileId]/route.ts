import { apiClient } from '@/lib/api';
import { passFile } from '@/lib/pass-file';

/** A paper of the item the signed-in buyer holds. */
export async function GET(
  _request: Request,
  { params }: RouteContext<'/dat-giu/[id]/giay-to/[fileId]'>,
) {
  const path = await params;
  return passFile((token) =>
    apiClient(token).GET('/holds/{id}/papers/{fileId}', {
      params: { path },
      parseAs: 'stream',
      signal: AbortSignal.timeout(30_000),
    }),
  );
}
