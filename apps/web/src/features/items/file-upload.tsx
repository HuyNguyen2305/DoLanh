'use client';

import { Upload } from 'lucide-react';
import { useState, useTransition } from 'react';
import { vi } from '@/messages/vi';
import { addFile } from './actions';
import { maxFileBytes, type FileKind } from './file-rules';
import styles from './items.module.css';

/** Sends files one after another, so one bad file does not stop the others. */
export function FileUpload({
  itemId,
  kind,
  label,
}: {
  itemId: string;
  kind: FileKind;
  label: string;
}) {
  const [problems, setProblems] = useState<string[]>([]);
  const [progress, setProgress] = useState('');
  const [pending, startTransition] = useTransition();

  function send(files: File[]) {
    setProblems([]);
    startTransition(async () => {
      for (const [i, file] of files.entries()) {
        setProgress(vi.files.sending(i + 1, files.length));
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
        if (problem) setProblems((all) => [...all, `${file.name}: ${problem}`]);
      }
      setProgress('');
    });
  }

  return (
    <div>
      <label className={styles.upload} data-pending={pending}>
        <Upload aria-hidden size={20} />
        {pending ? progress : label}
        <input
          type="file"
          multiple
          disabled={pending}
          accept={`image/jpeg,image/png,image/webp${kind === 'photo' ? '' : ',application/pdf'}`}
          onChange={(event) => {
            send([...(event.target.files ?? [])]);
            event.target.value = ''; // So the same file can be chosen again.
          }}
        />
      </label>
      <div role="alert">
        {problems.map((problem, i) => (
          <p key={i} className="status-down">
            {problem}
          </p>
        ))}
      </div>
    </div>
  );
}
