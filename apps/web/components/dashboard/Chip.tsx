const GOOD = ['active', 'ready', 'resolved', 'closed', 'success', 'verified', 'yes', 'ai'];
const WARN = [
  'pending',
  'indexing',
  'connecting',
  'invited',
  'on_hold',
  'snoozed',
  'draft',
  'pending_approval',
  'queued',
  'normal',
  'low',
];
const BAD = ['error', 'failed', 'disconnected', 'suspended', 'urgent', 'revoked', 'no'];

export default function Chip({ value }: { value: string | boolean | null | undefined }) {
  const v = typeof value === 'boolean' ? (value ? 'yes' : 'no') : String(value ?? '—');
  const k = GOOD.includes(v)
    ? 'good'
    : BAD.includes(v)
      ? 'bad'
      : WARN.includes(v)
        ? 'warn'
        : 'info';
  return <span className={`db-chip ${k}`}>{v.replace(/_/g, ' ')}</span>;
}
