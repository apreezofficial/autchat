'use client';

import { useEffect } from 'react';

// A crash in one dashboard page only replaces that page. The sidebar and navigation stay usable.
export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div className="db-page">
      <section className="st-box" role="alert">
        <h3>This page hit a problem</h3>
        <p className="st-help">
          The rest of the dashboard still works. If the API is not running or returned something
          unexpected, this can happen. You can try again or open another page.
        </p>
        <code className="st-field">{error.message}</code>
        <div>
          <button type="button" className="btn btn-primary btn-sm" onClick={reset}>
            Try again
          </button>
        </div>
      </section>
    </div>
  );
}
