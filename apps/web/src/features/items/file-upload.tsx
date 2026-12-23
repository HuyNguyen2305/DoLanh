'use client';

import { Upload } from 'lucide-react';
import { useState, useTransition } from 'react';
import type { FileKind } from './file-rules';
import styles from './items.module.css';
import { sendFiles } from './send-files';

/** Sends files as soon as they are chosen. */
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
      setProblems(await sendFiles(itemId, kind, files, setProgress));
    });
  }

  return (
    <div>
      <FilePicker kind={kind} label={pending ? progress : label} pending={pending} onPick={send} />
      <Problems list={problems} />
    </div>
  );
}

export function FilePicker({
  kind,
  label,
  pending,
  onPick,
}: {
  kind: FileKind;
  label: string;
  pending: boolean;
  onPick: (files: File[]) => void;
}) {
  return (
    <label className={styles.upload} data-pending={pending}>
      <Upload aria-hidden size={20} />
      {label}
      <input
        type="file"
        multiple
        disabled={pending}
        accept={`image/jpeg,image/png,image/webp${kind === 'photo' ? '' : ',application/pdf'}`}
        onChange={(event) => {
          onPick([...(event.target.files ?? [])]);
          event.target.value = ''; // So the same file can be chosen again.
        }}
      />
    </label>
  );
}

export const Problems = ({ list }: { list: string[] }) => (
  <div role="alert">
    {list.map((problem, i) => (
      <p key={i} className="status-down">
        {problem}
      </p>
    ))}
  </div>
);
