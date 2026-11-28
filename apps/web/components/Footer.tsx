import Link from 'next/link';
import { MENUS } from '@/lib/nav';

export default function Footer() {
  return (
    <footer
      style={{ background: 'var(--c-black)', color: '#fff', padding: '56px var(--gutter) 40px' }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 32,
          maxWidth: 1200,
          margin: '0 auto',
        }}
      >
        {MENUS.map((m) => (
          <div key={m.id}>
            <p style={{ margin: '0 0 14px', fontWeight: 600 }}>{m.label}</p>
            {m.categories
              .flatMap((c) => c.groups.flatMap((g) => g.items))
              .slice(0, 8)
              .map((it) => (
                <Link
                  key={it.href}
                  href={it.href}
                  style={{
                    display: 'block',
                    padding: '5px 0',
                    fontSize: 14,
                    color: 'rgb(255 255 255 / 0.65)',
                  }}
                >
                  {it.title}
                </Link>
              ))}
          </div>
        ))}
      </div>
      <p
        style={{
          maxWidth: 1200,
          margin: '40px auto 0',
          fontSize: 13,
          color: 'rgb(255 255 255 / 0.45)',
        }}
      >
        © autchat
      </p>
    </footer>
  );
}
