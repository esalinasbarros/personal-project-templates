'use client';

import { useState, type FormEvent } from 'react';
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

export default function SignupPage() {
  const { signup } = useAuth();
  const router = useRouter();
  const [tenantName, setTenantName] = useState('');
  const [tenantSlug, setTenantSlug] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    signup.mutate(
      {
        tenantName,
        tenantSlug,
        email,
        password,
        firstName: firstName || undefined,
        lastName: lastName || undefined,
      },
      { onSuccess: () => router.push('/') },
    );
  };

  const error =
    signup.error instanceof ApiError
      ? signup.error.message
      : signup.error && 'Signup failed';

  return (
    <main className="mx-auto max-w-md px-5 py-16">
      <Card>
        <CardHeader>
          <CardTitle>Create an organization</CardTitle>
          <CardDescription>
            Provisions a new tenant and makes you its owner.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <form onSubmit={onSubmit} className="space-y-4">
            <Field
              label="Organization name"
              name="tenantName"
              required
              value={tenantName}
              onChange={(e) => setTenantName(e.target.value)}
              placeholder="Acme Inc"
            />
            <Field
              label="Slug (used for login / subdomain)"
              name="tenantSlug"
              required
              value={tenantSlug}
              onChange={(e) => setTenantSlug(e.target.value)}
              placeholder="acme"
            />
            <Field
              label="Email"
              name="email"
              type="email"
              required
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
            <Button type="submit" className="w-full" disabled={signup.isPending}>
              {signup.isPending ? 'Creating…' : 'Create organization'}
            </Button>
          </form>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>
          {tenantName.trim() && tenantSlug.trim() ? (
            <Button variant="outline" className="w-full" asChild>
              <a href={authApi.googleSignupUrl(tenantName, tenantSlug)}>
                Create org with Google
              </a>
            </Button>
          ) : (
            <Button
              variant="outline"
              className="w-full"
              disabled
              title="Enter an organization name and slug first"
            >
              Create org with Google
            </Button>
          )}
          <p className="text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="underline">
              Log in
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
