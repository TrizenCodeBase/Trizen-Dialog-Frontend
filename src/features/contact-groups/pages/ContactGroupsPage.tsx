import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Eye, Loader2, Megaphone, Pencil, Trash2, Upload, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ListPageShell } from '@/components/shared/ListPageLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { Skeleton } from '@/components/ui/skeleton';
import {
  createContactGroup,
  deleteContactGroup,
  downloadContactGroup,
  getContactGroup,
  listContactGroups,
  previewContactGroup,
  updateContactGroup,
} from '@/features/contact-groups/api/contactGroupsApi';
import type { ContactGroupPreview } from '@/features/contact-groups/types';
import { getApiErrorMessage } from '@/lib/api-error';

export function ContactGroupsPage() {
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [groupName, setGroupName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ContactGroupPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewingGroupId, setViewingGroupId] = useState<string | null>(null);

  const groupsQuery = useQuery({
    queryKey: ['contact-groups'],
    queryFn: () => listContactGroups({ page: 1, limit: 50 }),
  });
  const groupDetailQuery = useQuery({
    queryKey: ['contact-groups', 'detail', viewingGroupId],
    queryFn: () => {
      if (!viewingGroupId) throw new Error('Select a contact group to view.');
      return getContactGroup(viewingGroupId);
    },
    enabled: Boolean(viewingGroupId),
  });

  const uploadMutation = useMutation({
    mutationFn: () => {
      if (!groupName.trim()) throw new Error('Enter a group name.');
      if (!file) throw new Error('Select a CSV file.');
      return createContactGroup(groupName.trim(), file);
    },
    onSuccess: () => {
      setGroupName('');
      setFile(null);
      setPreview(null);
      if (fileRef.current) fileRef.current.value = '';
      void queryClient.invalidateQueries({ queryKey: ['contact-groups'] });
    },
    onError: (reason) => setError(getApiErrorMessage(reason, 'CSV upload failed')),
  });

  async function handlePreview(nextFile: File | null) {
    setFile(nextFile);
    setPreview(null);
    setError(null);
    if (!nextFile) return;
    try {
      setPreview(await previewContactGroup(nextFile));
    } catch (reason) {
      setError(getApiErrorMessage(reason, 'CSV preview failed'));
    }
  }

  async function handleRename(groupId: string, currentName: string) {
    const name = window.prompt('Group name', currentName)?.trim();
    if (!name || name === currentName) return;
    try {
      await updateContactGroup(groupId, name);
      await queryClient.invalidateQueries({ queryKey: ['contact-groups'] });
    } catch (reason) {
      setError(getApiErrorMessage(reason, 'Rename failed'));
    }
  }

  async function handleDelete(groupId: string, name: string) {
    if (!window.confirm(`Delete contact group "${name}"? Historical campaign recipients will be preserved.`)) return;
    try {
      await deleteContactGroup(groupId);
      await queryClient.invalidateQueries({ queryKey: ['contact-groups'] });
    } catch (reason) {
      setError(getApiErrorMessage(reason, 'Delete failed'));
    }
  }

  const groups = groupsQuery.data?.items ?? [];

  return (
    <ListPageShell className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Users className="size-5" />
          </div>
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Contact groups</h1>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              Create reusable recipient lists from CSV phone numbers, then select them when setting up a campaign.
            </p>
          </div>
        </div>
        <Button asChild variant="outline" className="shrink-0">
          <Link to="/campaigns">
            <Megaphone className="size-4" />
            Go to campaigns
          </Link>
        </Button>
      </header>

      <div className="grid gap-6 lg:grid-cols-[minmax(18rem,0.8fr)_minmax(0,1.2fr)]">
        <Card className="overflow-hidden rounded-2xl border-border/70 shadow-sm shadow-black/[0.02]">
          <CardHeader className="border-b border-border/60 px-5 py-5">
            <CardTitle className="flex items-center gap-2 text-base">
              <Upload className="size-4 text-primary" />
              Create a contact group
            </CardTitle>
            <CardDescription>
              Upload a CSV once to reuse these contacts across campaigns.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 p-5">
            <div className="space-y-1.5">
              <Label htmlFor="group-name">Group name</Label>
              <Input
                id="group-name"
                value={groupName}
                onChange={(event) => setGroupName(event.target.value)}
                placeholder="e.g. Summer promotion"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="csv-file">Recipient CSV</Label>
              <Input
                ref={fileRef}
                id="csv-file"
                className="sr-only"
                type="file"
                accept=".csv,text/csv"
                aria-label="Select a CSV contact list"
                onChange={(event) => void handlePreview(event.target.files?.[0] ?? null)}
              />
              <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-border/70 bg-muted/15 p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Upload className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{file?.name ?? 'Choose a CSV file'}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Required column: phone · Optional: name and template variables
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileRef.current?.click()}
                >
                  {file ? 'Change file' : 'Browse'}
                </Button>
              </div>
            </div>
            {preview ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border/70 p-3">
                  <p className="text-xl font-semibold tabular-nums">{preview.validCount}</p>
                  <p className="text-xs text-muted-foreground">Valid contacts</p>
                </div>
                <div className="rounded-xl border border-border/70 p-3">
                  <p className="text-xl font-semibold tabular-nums">{preview.invalidCount}</p>
                  <p className="text-xs text-muted-foreground">Invalid rows</p>
                </div>
              </div>
            ) : null}
            {error ? (
              <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
                {error}
              </p>
            ) : null}
            <Button
              className="w-full"
              disabled={!file || !groupName.trim() || !preview || preview.validCount === 0 || uploadMutation.isPending}
              onClick={() => void uploadMutation.mutateAsync()}
            >
              {uploadMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Upload className="size-4" />
              )}
              {uploadMutation.isPending ? 'Saving group…' : 'Save contact group'}
            </Button>
          </CardContent>
        </Card>

        <Card className="overflow-hidden rounded-2xl border-border/70 shadow-sm shadow-black/[0.02]">
          <CardHeader className="border-b border-border/60 px-5 py-5">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="size-4 text-primary" />
              Saved contact groups
            </CardTitle>
            <CardDescription>
              {groups.length} {groups.length === 1 ? 'group' : 'groups'} available to use in campaigns.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            {groupsQuery.isLoading ? (
              <Skeleton className="h-40 rounded-xl" />
            ) : groupsQuery.isError ? (
              <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">
                {getApiErrorMessage(groupsQuery.error, 'Could not load contact groups.')}
              </p>
            ) : groups.length === 0 ? (
              <EmptyState
                title="No contact groups yet"
                description="Create a group from a CSV on this page. It will then be available in the campaign recipient step."
              />
            ) : (
              <div className="max-h-[36rem] space-y-2 overflow-y-auto">
                {groups.map((group) => (
                  <div
                    key={group.id}
                    className="flex min-w-0 items-center gap-3 rounded-xl border border-border/70 p-3"
                  >
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-sm font-semibold text-muted-foreground">
                      {group.name.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{group.name}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {group.originalFilename}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {group.contactCount} contacts · {group.invalidCount} invalid rows ·{' '}
                        {new Date(group.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`View contacts in ${group.name}`}
                        title="View contacts"
                        onClick={() => setViewingGroupId(group.id)}
                      >
                        <Eye className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Rename ${group.name}`}
                        title="Rename group"
                        onClick={() => void handleRename(group.id, group.name)}
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Download ${group.name} CSV`}
                        title="Download original CSV"
                        onClick={() => void downloadContactGroup(group.id, group.originalFilename)}
                      >
                        <Download className="size-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${group.name}`}
                        title="Delete group"
                        onClick={() => void handleDelete(group.id, group.name)}
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      <Dialog
        open={viewingGroupId !== null}
        onOpenChange={(open) => {
          if (!open) setViewingGroupId(null);
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {groupDetailQuery.data?.name ?? 'Contact group contacts'}
            </DialogTitle>
            <DialogDescription>
              View the contacts saved in this recipient group.
            </DialogDescription>
          </DialogHeader>
          {groupDetailQuery.isLoading ? (
            <Skeleton className="h-40 rounded-lg" />
          ) : groupDetailQuery.isError ? (
            <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
              {getApiErrorMessage(groupDetailQuery.error, 'Could not load contact group contacts.')}
            </p>
          ) : !groupDetailQuery.data ? (
            <p role="alert" className="text-sm text-muted-foreground">
              Contact group details are unavailable. Close this window and try again.
            </p>
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                {groupDetailQuery.data.contacts.length} contacts
              </p>
              {groupDetailQuery.data.contacts.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border/70 px-3 py-6 text-center text-sm text-muted-foreground">
                  This group has no saved contacts.
                </p>
              ) : (
                <div className="max-h-[60vh] overflow-y-auto rounded-lg border border-border/70">
                  <ul className="divide-y divide-border/60">
                    {groupDetailQuery.data.contacts.map((contact) => (
                      <li
                        key={contact.id}
                        className="flex items-center justify-between gap-4 px-3 py-2.5"
                      >
                        <span className="min-w-0 truncate text-sm font-medium">
                          {contact.name || 'Contact'}
                        </span>
                        <span className="shrink-0 font-mono text-sm tabular-nums">
                          {contact.phone}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </ListPageShell>
  );
}
