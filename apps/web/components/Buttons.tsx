import Link from 'next/link';
import type { ReactNode } from 'react';

type Props = {
  href: string;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  small?: boolean;
};

// Solid blue call-to-action.
export function PrimaryButton({ href, children, className = '', onClick, small }: Props) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`btn btn-primary${small ? ' btn-sm' : ''} ${className}`}
    >
      {children}
    </Link>
  );
}

// Quiet secondary action. `dark` is for black backgrounds.
export function SecondaryButton({
  href,
  children,
  className = '',
  onClick,
  small,
  dark,
}: Props & { dark?: boolean }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`btn btn-secondary${dark ? ' on-dark' : ''}${small ? ' btn-sm' : ''} ${className}`}
    >
      {children}
    </Link>
  );
}
