'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<'tenant' | 'credentials'>('tenant');
  const [tenant, setTenant] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [oauthError, setOauthError] = useState<string | null>(null);

  // Surface errors bounced back from the Google OAuth callback.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('error') === 'google') {
      setOauthError(params.get('message') || 'Google sign-in failed');
    }
  }, []);

  const onContinue = (e: FormEvent) => {
    e.preventDefault();
    if (tenant.trim()) setStep('credentials');
  };

  const onLogin = (e: FormEvent) => {
    e.preventDefault();
    login.mutate(
      { input: { email, password }, tenant: tenant.trim() },
      { onSuccess: () => router.push('/') },
    );
  };

  const error =
    login.error instanceof ApiError
      ? login.error.message
      : login.error && 'Login failed';

  return (
    <main className="mx-auto max-w-md px-5 py-16">
      <Card>
        <CardHeader>
          <CardTitle>Log in</CardTitle>
          <CardDescription>
            {step === 'tenant' ? (
              'Enter your organization to continue.'
            ) : (
              <>
                Signing in to <span className="font-medium">{tenant}</span>
              </>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {oauthError && (
            <Alert variant="destructive">
              <AlertDescription>{oauthError}</AlertDescription>
            </Alert>
          )}
          {step === 'tenant' ? (
            <form onSubmit={onContinue} className="space-y-4">
              <Field
                label="Organization slug"
                name="tenant"
                required
                autoFocus
                value={tenant}
                onChange={(e) => setTenant(e.target.value)}
                placeholder="acme"
              />
              <Button type="submit" className="w-full">
                Continue
              </Button>
            </form>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setStep('tenant')}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                ← change organization
              </button>
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              <form onSubmit={onLogin} className="space-y-4">
                <Field
                  label="Email"
                  name="email"
                  type="email"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Field
                  label="Password"
                  name="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Button
                  type="submit"
                  className="w-full"
                  disabled={login.isPending}
                >
                  {login.isPending ? 'Signing in…' : 'Log in'}
                </Button>
              </form>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                or
                <span className="h-px flex-1 bg-border" />
              </div>
              <Button variant="outline" className="w-full" asChild>
                <a href={authApi.googleLoginUrl(tenant.trim())}>
                  Continue with Google
                </a>
              </Button>
            </>
          )}
          <p className="text-sm text-muted-foreground">
            No organization yet?{' '}
            <Link href="/signup" className="underline">
              Create one
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
