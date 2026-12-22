import type { Item } from './items';
import { vi } from '@/messages/vi';
import { DeleteFile } from './delete-file';
import { fileHref } from './file-rules';
import { FileUpload } from './file-upload';
import styles from './items.module.css';
import { PaperUpload } from './paper-upload';

export function PhotoSection({ item }: { item: Item }) {
  const photos = item.files.filter((file) => file.kind === 'photo');
  return (
    <section className={styles.files}>
      <h2>{vi.files.photos}</h2>
      <p>{vi.files.photosHint}</p>
      {photos.length > 0 && (
        <ul className={styles.photos}>
          {photos.map((photo, i) => (
            <li key={photo.id}>
              {/* eslint-disable-next-line @next/next/no-img-element -- private, so it must not pass through the shared image cache */}
              <img src={fileHref(item.id, photo.id)} alt={vi.files.photoOf(i + 1, item.name)} />
              <DeleteFile
                itemId={item.id}
                id={photo.id}
                name={vi.files.photoOf(i + 1, item.name)}
              />
            </li>
          ))}
        </ul>
      )}
      <FileUpload itemId={item.id} kind="photo" label={vi.files.addPhotos} />
    </section>
  );
}

export function PaperSection({ item }: { item: Item }) {
  const papers = item.files.filter((file) => file.kind !== 'photo');
  return (
    <section className={styles.files}>
      <h2>{vi.files.papers}</h2>
      <p>{vi.files.papersHint}</p>
      {papers.length > 0 && (
        <ul className={styles.papers}>
          {papers.map((paper) => (
            <li key={paper.id}>
              <div>
                <strong>{vi.files.kinds[paper.kind]}</strong>
                <a href={fileHref(item.id, paper.id)} target="_blank">
                  {paper.name}
                </a>
              </div>
              {!paper.locked && <DeleteFile itemId={item.id} id={paper.id} name={paper.name} />}
            </li>
          ))}
        </ul>
      )}
      <PaperUpload itemId={item.id} />
    </section>
  );
}
