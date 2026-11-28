import { ChannelIcon, channelOf, type ChannelId } from '../showcase/ui';

// Decorative panel: every channel feeds one inbox. Pure CSS/SVG, no images.
const NODES: { id: ChannelId; x: number; y: number; d: number }[] = [
  { id: 'web', x: 24, y: 24, d: 0 },
  { id: 'email', x: 50, y: 11, d: 0.6 },
  { id: 'whatsapp', x: 77, y: 22, d: 1.2 },
  { id: 'telegram', x: 87, y: 50, d: 1.8 },
  { id: 'instagram', x: 82, y: 74, d: 2.4 },
  { id: 'messenger', x: 60, y: 88, d: 3.0 },
  { id: 'sms', x: 13, y: 63, d: 3.6 },
];

function curve(x: number, y: number) {
  const cx = (50 + x) / 2 + (y - 50) * 0.14;
  const cy = (50 + y) / 2 - (x - 50) * 0.14;
  return `M${x} ${y} Q${cx} ${cy} 50 50`;
}

const PANELS = {
  register: {
    img: '/images/onboarding/workspace.png',
    title: ['Set up in', 'two minutes.'],
    body: 'Create a workspace, pick your channels and put the widget on your site. No card needed.',
  },
  verify: {
    img: '/images/onboarding/tour-start.png',
    title: ['Almost there.', 'One quick check.'],
    body: 'We confirm it is really you, then take you straight to your workspace.',
  },
} as const;

export default function AuthArt({
  variant = 'login',
}: {
  variant?: 'login' | 'register' | 'verify';
}) {
  if (variant !== 'login') {
    const p = PANELS[variant];
    return (
      <aside className="auth-art" aria-hidden="true">
        <div className="auth-dots" />
        <div className="auth-pic">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.img} alt="" width={380} />
        </div>
        <div className="auth-cap">
          <h2>
            {p.title[0]}
            <br />
            {p.title[1]}
          </h2>
          <p>{p.body}</p>
        </div>
      </aside>
    );
  }
  return (
    <aside className="auth-art" aria-hidden="true">
      <div className="auth-dots" />
      <svg className="auth-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
        {NODES.map((n) => (
          <g key={n.id}>
            <path d={curve(n.x, n.y)} pathLength={100} className="base" />
            <path
              d={curve(n.x, n.y)}
              pathLength={100}
              className={`pulse${n.id === 'telegram' || n.id === 'sms' ? ' lime' : ''}`}
              style={{ animationDelay: `${n.d}s` }}
            />
          </g>
        ))}
      </svg>

      {NODES.map((n) => (
        <div
          key={n.id}
          className="auth-node"
          style={{ left: `${n.x}%`, top: `${n.y}%`, animationDelay: `${n.d}s` }}
        >
          <span>
            <ChannelIcon id={n.id} size={22} />
          </span>
          <small>{channelOf(n.id).label}</small>
        </div>
      ))}

      <div className="auth-core">
        <span className="ring" />
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 2.3-.25 3.3-.7l3.7.9-.9-3.4A8.5 8.5 0 0 0 12 3.5Z"
            stroke="#fff"
            strokeWidth="1.7"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="1.9" fill="#fff" />
        </svg>
        <div className="chip">
          <i />7 channels · one inbox
        </div>
      </div>

      <div className="auth-cap">
        <h2>
          Every channel.
          <br />
          One inbox.
        </h2>
        <p>WhatsApp, Telegram, email and more land in one place, answered by AI and your team.</p>
      </div>
    </aside>
  );
}
