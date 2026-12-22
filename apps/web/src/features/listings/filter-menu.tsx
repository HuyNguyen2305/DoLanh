'use client';

import { Check, ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import styles from './listings.module.css';
import { Pending } from './pending';

type Option = { label: string; href: string; selected: boolean };

/** A dropdown whose options are links. It also opens and works before scripts have loaded. */
export function FilterMenu({
  label,
  options,
  active,
}: {
  label: string;
  options: Option[];
  active: boolean;
}) {
  const menu = useRef<HTMLDetailsElement>(null);

  function close() {
    if (!menu.current?.open) return;
    menu.current.open = false;
    menu.current.querySelector('summary')?.focus({ preventScroll: true });
  }

  useEffect(() => {
    // Pressing or tabbing anywhere else closes the menu and leaves the focus there.
    const leave = (event: Event) => {
      if (menu.current && !menu.current.contains(event.target as Node)) menu.current.open = false;
    };
    document.addEventListener('pointerdown', leave);
    document.addEventListener('focusin', leave);
    return () => {
      document.removeEventListener('pointerdown', leave);
      document.removeEventListener('focusin', leave);
    };
  }, []);

  return (
    <details
      ref={menu}
      className={styles.menu}
      onKeyDown={(event) => event.key === 'Escape' && close()}
    >
      <summary className={styles.control} data-active={active}>
        <span>
          <small>{label}</small> {options.find((o) => o.selected)?.label}
        </span>
        <ChevronDown aria-hidden size={18} />
      </summary>
      <ul>
        {options.map(({ label, href, selected }) => (
          <li key={href}>
            <Link
              href={href}
              scroll={false}
              aria-current={selected ? 'true' : undefined}
              onClick={close}
            >
              {label}
              <Pending />
              {selected && <Check aria-hidden size={18} />}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
