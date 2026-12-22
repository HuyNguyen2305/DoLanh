import Link from 'next/link';
import { Logo } from '@/components/logo';
import { categoryHref } from '@/features/listings/listings';
import { categories } from '@/features/listings/types';
import { vi } from '@/messages/vi';

export function SiteFooter() {
  const columns = [
    {
      title: vi.footer.buy,
      links: categories.map((c) => ({ href: categoryHref(c), label: vi.categories[c] })),
    },
    {
      title: vi.footer.sell,
      links: [
        { href: '/dang-ban', label: vi.nav.sell },
        { href: '/do-cua-toi', label: vi.items.title },
        { href: '/xac-minh', label: vi.verify.title },
      ],
    },
    {
      title: vi.footer.help,
      links: [
        { href: '/#cach-hoat-dong', label: vi.how.title },
        { href: '/da-luu', label: vi.saved.title },
        { href: '/tai-khoan', label: vi.nav.account },
      ],
    },
  ];
  return (
    <footer className="site-footer">
      <div className="wrap">
        <section className="footer-close">
          <div>
            <h2>{vi.footer.closeTitle}</h2>
            <p>{vi.footer.closeText}</p>
          </div>
          <Link href="/dang-ban" className="button">
            {vi.footer.closeButton}
          </Link>
        </section>
        <div className="footer-links">
          <div>
            <Logo />
            <p>{vi.description}</p>
          </div>
          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h3>{title}</h3>
              <ul>
                {links.map(({ href, label }) => (
                  <li key={href}>
                    <Link href={href}>{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="footer-legal">{vi.footer.legal(new Date().getFullYear())}</p>
      </div>
    </footer>
  );
}
