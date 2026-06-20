import Link from 'next/link';
import { Button } from '@creditok/ui';

export default function HomePage() {
  return (
    <main className="flex flex-col gap-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          NestJS Auth — Web
        </h1>
        <p className="text-sm text-muted-foreground">
          Cookie-based authentication demo.
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <Button asChild>
          <Link href="/login">Log in</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/register">Register</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard">Dashboard (protected)</Link>
        </Button>
      </div>
    </main>
  );
}
