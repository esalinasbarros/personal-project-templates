'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  LogOut,
  LogIn,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@app/ui';
import { useAuth } from '../hooks/use-auth';

function IconLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      title={label}
      aria-label={label}
      className={cn(
        'flex h-10 w-10 items-center justify-center rounded-lg transition-colors',
        active
          ? 'bg-accent text-accent-foreground'
          : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
      )}
    >
      <Icon className="h-[18px] w-[18px]" strokeWidth={1.75} />
    </Link>
  );
}

export function Sidebar() {
  const { user, isLoading, can, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const onLogout = async () => {
    await logout.mutateAsync();
    router.push('/login');
  };

  return (
    <aside className="flex w-14 shrink-0 flex-col items-center border-r bg-card/40 py-4">
      <Link
        href="/"
        title="Home"
        className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground"
      >
        a
      </Link>

      <nav className="mt-6 flex flex-col items-center gap-1">
        <IconLink
          href="/"
          label="Dashboard"
          icon={LayoutDashboard}
          active={pathname === '/'}
        />
        {user && can('invite:users') && (
          <IconLink
            href="/team"
            label="Team"
            icon={Users}
            active={pathname === '/team'}
          />
        )}
        {user && can('manage:roles') && (
          <IconLink
            href="/roles"
            label="Roles"
            icon={ShieldCheck}
            active={pathname === '/roles'}
          />
        )}
      </nav>

      <div className="flex-1" />

      {isLoading ? null : user ? (
        <button
          type="button"
          onClick={onLogout}
          title={`Log out · ${user.email}`}
          aria-label="Log out"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
        >
          <LogOut className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </button>
      ) : (
        <Link
          href="/login"
          title="Log in"
          aria-label="Log in"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
        >
          <LogIn className="h-[18px] w-[18px]" strokeWidth={1.75} />
        </Link>
      )}
    </aside>
  );
}
