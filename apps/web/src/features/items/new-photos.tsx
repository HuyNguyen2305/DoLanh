'use client';

import { useState } from 'react';
import { vi } from '@/messages/vi';
import { maxFileBytes, maxPhotos } from './file-rules';
import { FilePicker, Problems } from './file-upload';
import styles from './items.module.css';

export type NewPhoto = { file: File; url: string };

/** Photos chosen for an item that is not saved yet. The form sends them once it is. */
export function NewPhotos({
  photos,
  onChange,
  pending,
}: {
  photos: NewPhoto[];
  onChange: (photos: NewPhoto[]) => void;
  pending: boolean;
}) {
  const [problems, setProblems] = useState<string[]>([]);

  function add(files: File[]) {
    const small = files.filter((file) => file.size <= maxFileBytes);
    const large = files.filter((file) => file.size > maxFileBytes);
    const room = maxPhotos - photos.length;
    setProblems([
      ...large.map((file) => `${file.name}: ${vi.files.tooLarge}`),
      ...small.slice(room).map((file) => `${file.name}: ${vi.files.tooMany}`),
    ]);
    onChange([
      ...photos,
      ...small.slice(0, room).map((file) => ({ file, url: URL.createObjectURL(file) })),
    ]);
  }

  return (
    <fieldset>
      <legend>{vi.files.photos}</legend>
      <p>{vi.files.photosHint}</p>
      {photos.length > 0 && (
        <ul className={styles.photos}>
          {photos.map(({ file, url }, i) => (
            <li key={url} className={styles.deleteFile}>
              {/* eslint-disable-next-line @next/next/no-img-element -- it is still on this device */}
              <img src={url} alt={vi.files.chosen(i + 1)} />
              <button
                type="button"
                disabled={pending}
                aria-label={`${vi.files.delete} ${file.name}`}
                onClick={() => {
                  URL.revokeObjectURL(url);
                  onChange(photos.filter((photo) => photo.url !== url));
                }}
              >
                {vi.files.delete}
              </button>
            </li>
          ))}
        </ul>
      )}
      <FilePicker kind="photo" label={vi.files.addPhotos} pending={pending} onPick={add} />
      <Problems list={problems} />
    </fieldset>
  );
}
