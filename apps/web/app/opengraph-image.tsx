import { ImageResponse } from 'next/og';
import { SITE_NAME, TAGLINE } from '@/lib/seo';

export const alt = `${SITE_NAME}: ${TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const chips: [string, string][] = [
  ['Web chat', '#1D71EA'],
  ['WhatsApp', '#BCC658'],
  ['Telegram', '#CBC7C5'],
  ['Email', '#D94821'],
];

// The image shown when the site is shared on X, WhatsApp, Slack and search results.
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        background: '#141415',
        color: '#fff',
        padding: 64,
        fontFamily: 'sans-serif',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flex: 1,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 28,
              border: '5px solid #fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <div style={{ width: 14, height: 14, borderRadius: 7, background: '#fff' }} />
          </div>
          <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: -1 }}>{SITE_NAME}</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              fontSize: 76,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: -2,
              display: 'flex',
              flexWrap: 'wrap',
            }}
          >
            Conversations handled by AI and your team
          </div>
          <div style={{ fontSize: 30, color: '#CBC7C5', marginTop: 24 }}>
            One chat widget. One inbox. Free to start.
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {chips.map(([label, color]) => (
            <div
              key={label}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '10px 20px',
                borderRadius: 999,
                background: '#1F1F21',
                border: '2px solid #2E2E31',
                fontSize: 24,
              }}
            >
              <div style={{ width: 14, height: 14, borderRadius: 7, background: color }} />
              {label}
            </div>
          ))}
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          gap: 18,
          width: 340,
          marginLeft: 40,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignSelf: 'flex-start',
            background: '#fff',
            color: '#141415',
            padding: '16px 22px',
            borderRadius: 26,
            fontSize: 26,
          }}
        >
          Where is my order?
        </div>
        <div
          style={{
            display: 'flex',
            alignSelf: 'flex-end',
            background: '#1D71EA',
            padding: '16px 22px',
            borderRadius: 26,
            fontSize: 26,
          }}
        >
          It arrives Friday.
        </div>
        <div
          style={{
            display: 'flex',
            alignSelf: 'flex-end',
            background: '#BCC658',
            color: '#141415',
            padding: '12px 20px',
            borderRadius: 26,
            fontSize: 22,
          }}
        >
          Ada from the team joined
        </div>
      </div>
    </div>,
    size
  );
}
