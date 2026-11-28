type Listener = () => void;

const listeners = new Set<Listener>();

/**
 * Wake the delivery worker so freshly queued webhooks go out immediately
 * instead of waiting for the next sweep. Safe to call when no worker is
 * running (tests, scripts): the queued rows are still picked up on startup.
 */
export function notifyWebhookQueued(): void {
  for (const listener of listeners) {
    try {
      listener();
    } catch {
      // A listener must never break the request that published the event.
    }
  }
}

export function onWebhookQueued(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
