import type { components } from '@dolanh/api';

export type ItemFile = components['schemas']['File'];
export type FileKind = ItemFile['kind'];
export const paperKinds = ['receipt', 'warranty', 'insurance', 'manual', 'other'] as const;

/** The API's limit. Checked in the browser too, so nobody waits for an upload that will fail. */
export const maxFileBytes = 10 * 1024 * 1024;

/** The API's limit too. */
export const maxPhotos = 12;

export const fileHref = (itemId: string, fileId: string) => `/do-cua-toi/${itemId}/tep/${fileId}`;
