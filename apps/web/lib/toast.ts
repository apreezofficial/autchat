'use client';

export type ToastKind = 'error' | 'success' | 'info';
export type ToastItem = { id: number; kind: ToastKind; message: string };

let items: ToastItem[] = [];
let nextId = 1;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function push(kind: ToastKind, message: string, ms = 5000) {
  if (!message) return;
  // Skip an identical toast that is already showing.
  if (items.some((t) => t.kind === kind && t.message === message)) return;
  const id = nextId++;
  items = [...items, { id, kind, message }].slice(-4);
  emit();
  if (ms > 0) setTimeout(() => dismiss(id), ms);
}

export function dismiss(id: number) {
  items = items.filter((t) => t.id !== id);
  emit();
}

export const toast = {
  error: (message: string) => push('error', message, 7000),
  success: (message: string) => push('success', message),
  info: (message: string) => push('info', message),
};

export function subscribeToasts(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
export function getToasts() {
  return items;
}
