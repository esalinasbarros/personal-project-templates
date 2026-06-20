'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { AuthUser } from '@nestjs-auth/shared-types';
import { getProfile, logout } from '../../lib/auth-api';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProfile()
      .then(setUser)
      .catch(() => router.replace('/login'))
      .finally(() => setLoading(false));
  }, [router]);

  async function onLogout() {
    await logout().catch(() => undefined);
    router.replace('/login');
  }

  if (loading) return <main>Loading…</main>;
  if (!user) return null;

  return (
    <main>
      <h1>Dashboard</h1>
      <p>
        Signed in as <strong>{user.email}</strong>
      </p>
      <p>Roles: {user.roles?.join(', ') || '—'}</p>
      <p>Permissions: {user.permissions?.join(', ') || '—'}</p>
      <button onClick={onLogout}>Log out</button>
    </main>
  );
}
