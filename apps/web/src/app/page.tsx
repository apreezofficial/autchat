export default function Home() {
  return (
    <main style={{ maxWidth: 720, margin: '80px auto', padding: '0 24px' }}>
      <h1>autchat</h1>
      <p>Web app is running. API: {process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'}</p>
    </main>
  );
}
