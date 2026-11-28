import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';

type Props = { href: string; children: ReactNode; className?: string; onClick?: () => void };

// Outlined pill with a slowly spinning blue border light; brightens on hover.
export function OutlinePill({ href, children, className = '', onClick }: Props) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`pill-stroke outline ${className}`}
      style={{ '--pill': '#3960f9', '--pill-from': '332deg' } as CSSProperties}
    >
      {children}
    </Link>
  );
}

// Dark pill: spinning outer border, rainbow ring, soft blue glow.
export function DarkPill({ href, children, className = '', onClick }: Props) {
  return (
    <Link href={href} onClick={onClick} className={`pill-stroke pill-wrap ${className}`}>
      <span className="start-ring">
        <span className="btn-in">
          <span className="glow" aria-hidden="true" />
          <span className="label">{children}</span>
        </span>
      </span>
    </Link>
  );
}
