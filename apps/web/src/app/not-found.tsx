import Link from 'next/link';
import { vi } from '@/messages/vi';

export default function NotFound() {
  return (
    <div className="narrow page">
      <h1>{vi.notFound.title}</h1>
      <p>{vi.notFound.text}</p>
      <Link href="/" className="button">
        {vi.nav.browse}
      </Link>
    </div>
  );
}
