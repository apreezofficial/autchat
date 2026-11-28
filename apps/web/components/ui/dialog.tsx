'use client';

import * as Primitive from '@radix-ui/react-dialog';
import type { ComponentProps } from 'react';
import styles from './overlay.module.css';

export const Dialog = Primitive.Root;
export const DialogTrigger = Primitive.Trigger;
export const DialogTitle = Primitive.Title;
export const DialogDescription = Primitive.Description;
export const DialogClose = Primitive.Close;

export function DialogContent({
  className = '',
  ...props
}: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className={styles.backdrop} />
      <Primitive.Content className={`${styles.dialog} ${className}`} {...props} />
    </Primitive.Portal>
  );
}
