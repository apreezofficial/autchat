'use client';

import * as Primitive from '@radix-ui/react-popover';
import type { ComponentProps } from 'react';
import styles from './overlay.module.css';

export const Popover = Primitive.Root;
export const PopoverTrigger = Primitive.Trigger;
export const PopoverClose = Primitive.Close;

export function PopoverContent({
  className = '',
  sideOffset = 8,
  ...props
}: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content
        sideOffset={sideOffset}
        className={`${styles.popover} ${className}`}
        {...props}
      />
    </Primitive.Portal>
  );
}
