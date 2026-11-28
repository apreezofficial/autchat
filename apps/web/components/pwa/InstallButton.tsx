'use client';

import { useState } from 'react';
import { useInstall } from '@/lib/pwa';
import { Glyph } from '../showcase/ui';

const DOWNLOAD = 'M12 4v11 M7 11l5 5 5-5 M5 20h14';

// Shows only when the app can be installed. On iOS it explains how, since Safari has no install prompt.
export default function InstallButton({
  className = 'btn btn-secondary btn-sm',
}: {
  className?: string;
}) {
  const { installed, canPrompt, ios, install } = useInstall();
  const [help, setHelp] = useState(false);
  if (installed || (!canPrompt && !ios)) return null;
  return (
    <span className="pwa-install">
      <button
        type="button"
        className={className}
        onClick={() => (canPrompt ? install() : setHelp((h) => !h))}
      >
        <Glyph d={DOWNLOAD} size={16} />
        Install app
      </button>
      {help && (
        <span className="pwa-tip" role="status">
          Tap the Share button in Safari, then “Add to Home Screen”.
        </span>
      )}
    </span>
  );
}
