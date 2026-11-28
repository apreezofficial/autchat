export function timeAgo(iso: string | null | undefined): string {
  if (!iso) return '—';
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
  const future = s < 0;
  const a = Math.abs(s);
  const t =
    a < 60
      ? 'now'
      : a < 3600
        ? `${Math.floor(a / 60)}m`
        : a < 86400
          ? `${Math.floor(a / 3600)}h`
          : `${Math.floor(a / 86400)}d`;
  return t === 'now' ? t : future ? `in ${t}` : `${t} ago`;
}
export const num = (n: number) => n.toLocaleString();
export const pct = (n: number) => `${Math.round(n * 100)}%`;
