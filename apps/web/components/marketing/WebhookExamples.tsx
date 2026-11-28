'use client';

import { useState } from 'react';
import styles from '@/app/(site)/marketing.module.css';

const examples = {
  Node: `import { createHmac, timingSafeEqual } from 'node:crypto';

function matches(secret, timestamp, rawBody, hex) {
  if (!/^[a-f0-9]{64}$/i.test(hex)) return false;
  const expected = createHmac('sha256', secret)
    .update(timestamp + '.').update(rawBody).digest();
  return timingSafeEqual(expected, Buffer.from(hex, 'hex'));
}`,
  Python: `import hashlib
import hmac

def matches(secret, timestamp, raw_body, hex_digest):
    signed = timestamp.encode("ascii") + b"." + raw_body
    expected = hmac.new(secret, signed, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, hex_digest)`,
  PHP: `function matches($secret, $timestamp, $rawBody, $hex) {
    $expected = hash_hmac("sha256", $timestamp . "." . $rawBody, $secret);
    return hash_equals($expected, $hex);
}`,
} as const;
const languages = Object.keys(examples) as (keyof typeof examples)[];

export default function WebhookExamples() {
  const [language, setLanguage] = useState<keyof typeof examples>('Node');
  return (
    <section>
      <h2>Verify the signature before processing</h2>
      <p>
        Read the timestamp and hex signature from <code>X-Signature</code>. Reject malformed or
        stale timestamps, keep the original request bytes, and deduplicate events before acting.
        These examples assume that the bytes signed are the timestamp, a period, and the raw body.
        Confirm that format with your sender before deploying.
      </p>
      <div className={styles.toggle} role="tablist" aria-label="Webhook verification language">
        {languages.map((option, index) => (
          <button
            key={option}
            id={`example-tab-${option}`}
            type="button"
            role="tab"
            aria-selected={language === option}
            aria-pressed={language === option}
            aria-controls="example-code"
            tabIndex={option === language ? 0 : -1}
            onClick={() => setLanguage(option)}
            onKeyDown={(event) => {
              const offsets: Record<string, number> = {
                ArrowLeft: -1,
                ArrowRight: 1,
                Home: -index,
                End: languages.length - 1 - index,
              };
              if (offsets[event.key] === undefined) return;
              event.preventDefault();
              const next =
                languages[(index + offsets[event.key] + languages.length) % languages.length];
              setLanguage(next);
              document.getElementById(`example-tab-${next}`)?.focus();
            }}
          >
            {option}
          </button>
        ))}
      </div>
      <div
        id="example-code"
        role="tabpanel"
        aria-labelledby={`example-tab-${language}`}
        tabIndex={0}
      >
        <pre className={styles.code}>
          <code>{examples[language]}</code>
        </pre>
      </div>
    </section>
  );
}
