import type { SVGProps } from 'react';

export function ArrowRightLong(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12h17m0 0l-5-5m5 5l-5 5" />
    </svg>
  );
}
