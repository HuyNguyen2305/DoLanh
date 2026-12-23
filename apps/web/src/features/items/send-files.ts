import { vi } from '@/messages/vi';
import { addFile } from './actions';
import { maxFileBytes, type FileKind } from './file-rules';

/** Sends files one after another, so one bad file does not stop the others. Returns what went wrong. */
export async function sendFiles(
  itemId: string,
  kind: FileKind,
  files: File[],
  onProgress: (text: string) => void,
): Promise<string[]> {
  const problems: string[] = [];
  for (const [i, file] of files.entries()) {
    onProgress(vi.files.sending(i + 1, files.length));
    let problem: string | undefined = vi.files.tooLarge;
    if (file.size <= maxFileBytes) {
      const form = new FormData();
      form.set('file', file);
      try {
        problem = await addFile(itemId, kind, form);
      } catch {
        problem = vi.files.failed; // The connection was lost.
      }
    }
    if (problem) problems.push(`${file.name}: ${problem}`);
  }
  onProgress('');
  return problems;
}
