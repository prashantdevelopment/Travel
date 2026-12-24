'use client';

export default function AdminError() {
  return (
    <main className="login"><div className="panel">
      <h1>This did not load</h1>
      <p>The database did not answer. Your bookings are safe there.</p>
      <button className="btn btn-y btn-w after" type="button" onClick={() => location.reload()}>Try again</button>
    </div></main>
  );
}
