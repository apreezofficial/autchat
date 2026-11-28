'use client';

import * as Primitive from '@radix-ui/react-checkbox';
import type { ComponentProps } from 'react';
import styles from './overlay.module.css';

export function Checkbox({ className = '', ...props }: ComponentProps<typeof Primitive.Root>) {
  return (
    <Primitive.Root className={`${styles.checkbox} ${className}`} {...props}>
      <Primitive.Indicator aria-hidden="true">✓</Primitive.Indicator>
    </Primitive.Root>
  );
}
