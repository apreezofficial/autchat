import type { SVGProps } from 'react';

export function ArrowCircleRight(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <circle cx="12" cy="12" r="9" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h7m0 0l-3-3m3 3l-3 3" />
    </svg>
  );
}
