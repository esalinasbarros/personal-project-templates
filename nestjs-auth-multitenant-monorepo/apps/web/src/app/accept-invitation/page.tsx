'use client';

import { Suspense, useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Alert,
  AlertDescription,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@app/ui';
import { useAuth } from '../../hooks/use-auth';
import { authApi, ApiError } from '../../lib/api';
import { Field } from '../../components/field';

function AcceptInvitationForm() {
  const { acceptInvitation } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const [token, setToken] = useState(params.get('token') ?? '');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    acceptInvitation.mutate(
      {
        token,
        password,
        firstName: firstName || undefined,
        lastName: lastName || undefined,
      },
      { onSuccess: () => router.push('/') },
    );
  };

  const error =
    acceptInvitation.error instanceof ApiError
      ? acceptInvitation.error.message
      : acceptInvitation.error && 'Could not accept invitation';

  return (
    <main className="mx-auto max-w-md px-5 py-16">
      <Card>
        <CardHeader>
          <CardTitle>Accept invitation</CardTitle>
          <CardDescription>Set a password to join the team.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <form onSubmit={onSubmit} className="space-y-4">
            <Field
              label="Invitation token"
              name="token"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <Field
              label="Password"
              name="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <Field
              label="First name"
              name="firstName"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <Field
              label="Last name"
              name="lastName"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
            <Button
              type="submit"
              className="w-full"
              disabled={acceptInvitation.isPending}
            >
              {acceptInvitation.isPending ? 'Joining…' : 'Accept & join'}
            </Button>
          </form>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>
          <Button variant="outline" className="w-full" asChild>
            <a href={authApi.googleUrl(token)}>Accept with Google</a>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}

export default function AcceptInvitationPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-md px-5 py-16">Loading…</main>}>
      <AcceptInvitationForm />
    </Suspense>
  );
}
