export const metadata = { title: 'You are offline · autchat' };

export default function Offline() {
  return (
    <main
      style={{
        minHeight: '100svh',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
        textAlign: 'center',
        background: '#141415',
        color: '#fff',
      }}
    >
      <div style={{ maxWidth: 420 }}>
        <h1 style={{ margin: '0 0 10px', fontSize: 30, letterSpacing: '-0.02em' }}>
          You’re offline
        </h1>
        <p style={{ margin: '0 0 22px', color: '#cbc7c5', lineHeight: 1.5 }}>
          autchat needs a connection to load new conversations. Check your network and try again.
          Anything you already sent is safe.
        </p>
        <a href="/dashboard" className="btn btn-primary">
          Try again
        </a>
      </div>
    </main>
  );
}
