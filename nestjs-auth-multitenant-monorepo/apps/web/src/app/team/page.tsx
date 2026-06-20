'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import type { InvitationDto } from '@app/shared-types';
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
  Checkbox,
  Label,
} from '@app/ui';
import { useAuth } from '../../hooks/use-auth';
import { useInvitations } from '../../hooks/use-invitations';
import { useRoles } from '../../hooks/use-roles';
import { ApiError } from '../../lib/api';
import { Field } from '../../components/field';

export default function TeamPage() {
  const { user, isLoading, can } = useAuth();

  if (isLoading)
    return <main className="mx-auto max-w-md px-5 py-16">Loading…</main>;
  if (!user) return <Gate title="Sign in required" cta />;
  if (!can('invite:users'))
    return <Gate title="No access" description="You need the invite:users permission." />;

  return <TeamManager />;
}

function Gate({
  title,
  description,
  cta,
}: {
  title: string;
  description?: string;
  cta?: boolean;
}) {
  return (
    <main className="mx-auto max-w-md px-5 py-16">
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          {description && <CardDescription>{description}</CardDescription>}
        </CardHeader>
        {cta && (
          <CardContent>
            <Button asChild>
              <Link href="/login">Log in</Link>
            </Button>
          </CardContent>
        )}
      </Card>
    </main>
  );
}

function TeamManager() {
  const { invitations, revokeInvitation } = useInvitations();
  const { roles } = useRoles();
  const roleNames = roles.map((r) => r.name);

  return (
    <main className="mx-auto max-w-3xl space-y-5 px-5 py-10">
      <InviteForm roleNames={roleNames} />
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pending invitations</CardTitle>
        </CardHeader>
        <CardContent>
          {invitations.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No pending invitations.
            </p>
          ) : (
            <ul className="divide-y">
              {invitations.map((inv) => (
                <InvitationRow
                  key={inv.id}
                  invitation={inv}
                  onRevoke={() => revokeInvitation.mutate(inv.id)}
                  revoking={revokeInvitation.isPending}
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

function InviteForm({ roleNames }: { roleNames: string[] }) {
  const { createInvitation } = useInvitations();
  const [email, setEmail] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [rolesText, setRolesText] = useState('');
  const [ok, setOk] = useState<string | null>(null);

  const hasCatalog = roleNames.length > 0;

  const toggle = (name: string) =>
    setSelected((cur) =>
      cur.includes(name) ? cur.filter((n) => n !== name) : [...cur, name],
    );

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setOk(null);
    const chosen = hasCatalog
      ? selected
      : rolesText.split(',').map((s) => s.trim()).filter(Boolean);
    createInvitation.mutate(
      { email, roles: chosen.length ? chosen : undefined },
      {
        onSuccess: (inv) => {
          setOk(`Invitation created for ${inv.email} (link emailed / in server logs).`);
          setEmail('');
          setSelected([]);
          setRolesText('');
        },
      },
    );
  };

  const error =
    createInvitation.error instanceof ApiError
      ? createInvitation.error.message
      : createInvitation.error && 'Invite failed';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Invite a teammate</CardTitle>
        <CardDescription>
          POST /invitations — they join your tenant on accept.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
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
            label="Email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {hasCatalog ? (
            <div className="space-y-2">
              <Label>Roles {selected.length === 0 && '(defaults to user)'}</Label>
              <div className="flex flex-wrap gap-x-4 gap-y-2">
                {roleNames.map((name) => (
                  <label
                    key={name}
                    className="flex items-center gap-2 text-sm"
                  >
                    <Checkbox
                      checked={selected.includes(name)}
                      onCheckedChange={() => toggle(name)}
                    />
                    {name}
                  </label>
                ))}
              </div>
            </div>
          ) : (
            <Field
              label="Roles (comma-separated, defaults to user)"
              name="roles"
              value={rolesText}
              onChange={(e) => setRolesText(e.target.value)}
              placeholder="admin, editor"
            />
          )}
          <Button type="submit" disabled={createInvitation.isPending}>
            {createInvitation.isPending ? 'Sending…' : 'Send invitation'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

function InvitationRow({
  invitation,
  onRevoke,
  revoking,
}: {
  invitation: InvitationDto;
  onRevoke: () => void;
  revoking: boolean;
}) {
  return (
    <li className="flex items-center gap-3 py-3">
      <div className="flex-1">
        <div className="text-sm">{invitation.email}</div>
        <div className="text-xs text-muted-foreground">
          {invitation.roles.join(', ') || 'user'} · expires{' '}
          {new Date(invitation.expiresAt).toLocaleDateString()}
        </div>
      </div>
      <Badge variant="secondary">{invitation.status}</Badge>
      <Button variant="outline" size="sm" onClick={onRevoke} disabled={revoking}>
        Revoke
      </Button>
    </li>
  );
}
