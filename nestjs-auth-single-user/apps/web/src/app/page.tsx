import Link from 'next/link';

export default function HomePage() {
  return (
    <main>
      <h1>NestJS Auth — Web</h1>
      <p>Cookie-based authentication demo.</p>
      <ul>
        <li>
          <Link href="/login">Log in</Link>
        </li>
        <li>
          <Link href="/register">Register</Link>
        </li>
        <li>
          <Link href="/dashboard">Dashboard (protected)</Link>
        </li>
      </ul>
    </main>
  );
}
