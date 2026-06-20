'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@app/ui';
import { useAuth } from '../hooks/use-auth';
import { authApi, ApiError } from '../lib/api';
import { Field } from '../components/field';

export default function DashboardPage() {
  const { user, isLoading, changePassword, refetch } = useAuth();

  if (isLoading)
    return <main className="mx-auto max-w-md px-5 py-16">Loading…</main>;

  if (!user) {
    return (
      <main className="mx-auto max-w-md px-5 py-16">
        <Card>
          <CardHeader>
            <CardTitle>You are signed out</CardTitle>
            <CardDescription>Sign in to view your account.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Button asChild>
              <Link href="/login">Log in</Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/signup">Create org</Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-5 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Account</CardTitle>
          <CardDescription>
            Signed in via httpOnly cookies (CSRF-protected).
          </CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-[120px_1fr] gap-x-6 gap-y-3 text-sm">
          <span className="text-muted-foreground">Name</span>
          <span>
            {[user.firstName, user.lastName].filter(Boolean).join(' ') || '—'}
          </span>
          <span className="text-muted-foreground">Email</span>
          <span>{user.email}</span>
          <span className="text-muted-foreground">Tenant</span>
          <span>
            <Badge variant="secondary">{user.tenantId}</Badge>
          </span>
          <span className="text-muted-foreground">Roles</span>
          <div className="flex flex-wrap gap-1.5">
            {user.roles.map((r) => (
              <Badge key={r} variant="secondary">
                {r}
              </Badge>
            ))}
          </div>
          <span className="text-muted-foreground">Permissions</span>
          <div className="flex flex-wrap gap-1.5">
            {user.permissions.length ? (
              user.permissions.map((p) => (
                <Badge key={p} variant="outline">
                  {p}
                </Badge>
              ))
            ) : (
              <span className="text-muted-foreground">none</span>
            )}
          </div>
        </CardContent>
      </Card>

      <EndpointProbes onRefresh={() => refetch()} />
      <ChangePassword
        submit={(input) => changePassword.mutateAsync(input)}
        pending={changePassword.isPending}
      />
    </main>
  );
}

function EndpointProbes({ onRefresh }: { onRefresh: () => void }) {
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (label: string, fn: () => Promise<{ message: string }>) => {
    setResult(null);
    setError(null);
    try {
      const res = await fn();
      setResult(`${label}: ${res.message}`);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? `${label}: ${err.status} ${err.message}`
          : `${label}: failed`,
      );
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Endpoint probes</CardTitle>
        <CardDescription>
          Exercise the role-gated and session endpoints.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {result && (
          <Alert variant="success">
            <AlertDescription>{result}</AlertDescription>
          </Alert>
        )}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => run('admin', authApi.adminOnly)}>
            GET /auth/admin
          </Button>
          <Button variant="outline" onClick={() => run('owner', authApi.ownerOnly)}>
            GET /auth/owner
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              setResult(null);
              setError(null);
              try {
                await authApi.refresh();
                onRefresh();
                setResult('session: refreshed');
              } catch (err) {
                setError(err instanceof ApiError ? err.message : 'refresh failed');
              }
            }}
          >
            POST /auth/refresh
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function ChangePassword({
  submit,
  pending,
}: {
  submit: (input: {
    currentPassword: string;
    newPassword: string;
  }) => Promise<{ message: string }>;
  pending: boolean;
}) {
  const [currentPassword, setCurrent] = useState('');
  const [newPassword, setNew] = useState('');
  const [ok, setOk] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setOk(null);
    setError(null);
    try {
      const { message } = await submit({ currentPassword, newPassword });
      setOk(message);
      setCurrent('');
      setNew('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Change failed');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Change password</CardTitle>
        <CardDescription>POST /auth/change-password</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {ok && (
          <Alert variant="success">
            <AlertDescription>{ok}</AlertDescription>
          </Alert>
        )}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <form onSubmit={onSubmit} className="space-y-4">
          <Field
            label="Current password"
            name="currentPassword"
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrent(e.target.value)}
          />
          <Field
            label="New password"
            name="newPassword"
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNew(e.target.value)}
          />
          <Button type="submit" disabled={pending}>
            {pending ? 'Updating…' : 'Update password'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
