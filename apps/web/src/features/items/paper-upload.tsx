'use client';

import { useState } from 'react';
import { vi } from '@/messages/vi';
import { paperKinds, type FileKind } from './file-rules';
import { FileUpload } from './file-upload';
import styles from './items.module.css';

export function PaperUpload({ itemId }: { itemId: string }) {
  const [kind, setKind] = useState<Exclude<FileKind, 'photo'>>('receipt');
  return (
    <>
      <fieldset className={styles.kinds}>
        <legend>{vi.files.kind}</legend>
        <div className={styles.choices}>
          {paperKinds.map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="kind"
                value={value}
                checked={kind === value}
                onChange={() => setKind(value)}
              />
              {vi.files.kinds[value]}
            </label>
          ))}
        </div>
      </fieldset>
      <FileUpload itemId={itemId} kind={kind} label={vi.files.addPaper(vi.files.kinds[kind])} />
    </>
  );
}
