import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';

type Props = { href: string; children: ReactNode; className?: string; onClick?: () => void };

// Outlined pill with a slowly spinning border light; brightens on hover. `dark` is for black backgrounds.
export function OutlinePill({ href, children, className = '', onClick, dark }: Props & { dark?: boolean }) {
  return (
    <Link href={href} onClick={onClick} className={`pill-stroke outline${dark ? ' on-dark' : ''} ${className}`}
      style={{ '--pill': 'var(--c-blue)', '--pill-from': '332deg' } as CSSProperties}>
      {children}
    </Link>
  );
}

// Filled pill: spinning outer border, colored ring, soft glow. `light` = white fill for black backgrounds.
export function DarkPill({ href, children, className = '', onClick, light }: Props & { light?: boolean }) {
  return (
    <Link href={href} onClick={onClick} className={`pill-stroke pill-wrap${light ? ' on-dark light' : ''} ${className}`}>
      <span className="start-ring">
        <span className="btn-in">
          <span className="glow" aria-hidden="true" />
          <span className="label">{children}</span>
        </span>
      </span>
    </Link>
  );
}
