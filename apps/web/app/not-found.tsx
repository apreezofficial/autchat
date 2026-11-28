import DotNotFound from '@/components/DotNotFound';
import { PrimaryButton, SecondaryButton } from '@/components/Buttons';

export const metadata = { title: 'Page not found · autchat' };

export default function NotFound() {
  return (
    <main className="nf">
      <style>{`
        .nf { min-height: 100svh; display: grid; grid-template-rows: 1fr auto; text-align: center; background: radial-gradient(ellipse at 50% 38%, #fff 0%, #f6f5f7 42%, #e6e9f7 100%); color: var(--c-black); }
        .nf-art { position: relative; width: 100%; height: min(58svh, 520px); margin-top: 6svh; }
        .nf-art canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
        .nf-copy { padding: 0 24px 56px; display: flex; flex-direction: column; align-items: center; gap: 10px; }
        .nf-copy h1 { margin: 0; font-size: clamp(2rem, 5vw, 3rem); letter-spacing: -0.03em; font-weight: 800; background: linear-gradient(90deg, var(--c-blue), var(--c-orange)); -webkit-background-clip: text; background-clip: text; color: transparent; }
        .nf-copy p { margin: 0; color: var(--muted); font-size: 17px; }
        .nf-actions { display: flex; gap: 12px; margin-top: 14px; flex-wrap: wrap; justify-content: center; }
      `}</style>
      <DotNotFound />
      <div className="nf-copy">
        <h1>Page not found</h1>
        <p>
          The link may be old, or the address has a typo. Try moving the cursor around while you are
          here.
        </p>
        <div className="nf-actions">
          <PrimaryButton href="/">Go to homepage</PrimaryButton>
          <SecondaryButton href="/company/contact">Contact us</SecondaryButton>
        </div>
      </div>
    </main>
  );
}
