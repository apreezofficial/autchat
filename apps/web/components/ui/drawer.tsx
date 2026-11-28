'use client';

import { Drawer as Primitive } from 'vaul';
import type { ComponentProps } from 'react';
import styles from './overlay.module.css';

export const Drawer = Primitive.Root;
export const DrawerTrigger = Primitive.Trigger;
export const DrawerTitle = Primitive.Title;
export const DrawerDescription = Primitive.Description;
export const DrawerClose = Primitive.Close;

export function DrawerContent({
  className = '',
  children,
  ...props
}: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className={styles.backdrop} />
      <Primitive.Content className={`${styles.drawer} ${className}`} {...props}>
        <Primitive.Handle className={styles.handle} />
        {children}
      </Primitive.Content>
    </Primitive.Portal>
  );
}
