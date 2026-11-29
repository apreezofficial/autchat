import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Script from 'next/script';

export const metadata: Metadata = {
  title: 'Chat with us',
  robots: { index: false, follow: false },
};

// A shareable page that opens the chat for one workspace. The widget script does the work.
export default async function ChatPage({ params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!/^pk_live_[a-z0-9]{8,64}$/.test(key)) notFound();
  return (
    <main
      style={{
        minHeight: '100svh',
        display: 'grid',
        placeItems: 'center',
        textAlign: 'center',
        padding: 24,
        background: '#f6f5f4',
      }}
    >
      <div>
        <h1 style={{ margin: '0 0 8px', fontSize: 32 }}>Chat with us</h1>
        <p style={{ margin: 0, color: '#6b6866' }}>
          The chat opens at the bottom right. Ask a question and we will reply here.
        </p>
      </div>
      <Script src="/widget.js" data-key={key} data-open="true" strategy="afterInteractive" />
    </main>
  );
}
