'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import type { RoleDto } from '@app/shared-types';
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
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Label,
} from '@app/ui';
import { useAuth } from '../../hooks/use-auth';
import { useRoles, usePermissionCatalog } from '../../hooks/use-roles';
import { ApiError } from '../../lib/api';
import { Field } from '../../components/field';

export default function RolesPage() {
  const { user, isLoading, can } = useAuth();

  if (isLoading)
    return <main className="mx-auto max-w-md px-6 py-16">Loading…</main>;
  if (!user) return <Gate title="Sign in required" cta />;
  if (!can('manage:roles'))
    return (
      <Gate
        title="No access"
        description="You need the manage:roles permission."
      />
    );

  return <RolesMatrix />;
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
    <main className="mx-auto max-w-md px-6 py-16">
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

function RolesMatrix() {
  const { roles, isLoading, updateRole, removeRole } = useRoles();
  const { data: catalog = [] } = usePermissionCatalog();

  const [draft, setDraft] = useState<Record<string, string[]>>({});
  const [saving, setSaving] = useState(false);

  const selectedFor = (role: RoleDto) => draft[role.name] ?? role.permissions;

  const toggle = (role: RoleDto, perm: string) => {
    const base = selectedFor(role);
    const next = base.includes(perm)
      ? base.filter((p) => p !== perm)
      : [...base, perm];
    setDraft((d) => ({ ...d, [role.name]: next }));
  };

  const dirtyRoles = roles.filter((role) => {
    const sel = draft[role.name];
    if (!sel) return false;
    return (
      sel.length !== role.permissions.length ||
      sel.some((p) => !role.permissions.includes(p))
    );
  });

  const save = async () => {
    setSaving(true);
    try {
      await Promise.all(
        dirtyRoles.map((role) =>
          updateRole.mutateAsync({
            name: role.name,
            input: { permissions: draft[role.name] },
          }),
        ),
      );
      setDraft({});
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl space-y-6 px-6 py-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-medium tracking-tight">Roles</h1>
          <p className="text-sm text-muted-foreground">
            Toggle permissions per role, then save.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <CreateRoleDialog catalog={catalog} />
          <Button onClick={save} disabled={dirtyRoles.length === 0 || saving}>
            {saving
              ? 'Saving…'
              : dirtyRoles.length
                ? `Save ${dirtyRoles.length}`
                : 'Saved'}
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <p className="p-6 text-sm text-muted-foreground">Loading…</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="sticky left-0 z-10 bg-card p-3 text-left font-medium">
                      Permission
                    </th>
                    {roles.map((role) => (
                      <th key={role.id} className="p-3 align-bottom">
                        <div className="flex flex-col items-center gap-1">
                          <span className="font-medium">{role.name}</span>
                          {role.isSystem ? (
                            <Badge variant="outline">built-in</Badge>
                          ) : (
                            <button
                              type="button"
                              onClick={() => removeRole.mutate(role.name)}
                              className="text-xs text-muted-foreground hover:text-destructive"
                            >
                              delete
                            </button>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {catalog.map((perm) => (
                    <tr key={perm} className="border-b last:border-0">
                      <td className="sticky left-0 z-10 bg-card p-3 font-mono text-xs text-muted-foreground">
                        {perm}
                      </td>
                      {roles.map((role) => (
                        <td key={role.id} className="p-3 text-center">
                          <div className="flex justify-center">
                            <Checkbox
                              checked={selectedFor(role).includes(perm)}
                              onCheckedChange={() => toggle(role, perm)}
                            />
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

function CreateRoleDialog({ catalog }: { catalog: string[] }) {
  const { createRole } = useRoles();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [permissions, setPermissions] = useState<string[]>([]);

  const toggle = (perm: string) =>
    setPermissions((cur) =>
      cur.includes(perm) ? cur.filter((p) => p !== perm) : [...cur, perm],
    );

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    createRole.mutate(
      {
        name,
        description: description || undefined,
        permissions: permissions.length ? permissions : undefined,
      },
      {
        onSuccess: () => {
          setOpen(false);
          setName('');
          setDescription('');
          setPermissions([]);
        },
      },
    );
  };

  const error =
    createRole.error instanceof ApiError
      ? createRole.error.message
      : createRole.error && 'Create failed';

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">Add role</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create role</DialogTitle>
          <DialogDescription>
            Name the role and pick its permissions.
          </DialogDescription>
        </DialogHeader>
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <form onSubmit={onSubmit} className="space-y-4">
          <Field
            label="Name"
            name="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="editor"
          />
          <Field
            label="Description"
            name="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <div className="space-y-2">
            <Label>Permissions</Label>
            <div className="grid grid-cols-2 gap-2">
              {catalog.map((perm) => (
                <label key={perm} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={permissions.includes(perm)}
                    onCheckedChange={() => toggle(perm)}
                  />
                  <span className="font-mono text-xs">{perm}</span>
                </label>
              ))}
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={createRole.isPending}>
              {createRole.isPending ? 'Creating…' : 'Create role'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
