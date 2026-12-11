import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Loader2, Pencil, Trash2, Upload, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ListPageShell } from '@/components/shared/ListPageLayout';
import { EmptyState } from '@/components/shared/EmptyState';
import { Skeleton } from '@/components/ui/skeleton';
import {
  createContactGroup,
  deleteContactGroup,
  downloadContactGroup,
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

  const groupsQuery = useQuery({
    queryKey: ['contact-groups'],
    queryFn: () => listContactGroups({ page: 1, limit: 50 }),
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
    <ListPageShell>
      <div className="grid gap-6 lg:grid-cols-[minmax(18rem,0.75fr)_minmax(0,1.25fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><Upload className="size-4" /> Upload contact group</CardTitle>
            <CardDescription>Upload a CSV for reuse across campaigns.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="group-name">Group name</Label>
              <Input id="group-name" value={groupName} onChange={(event) => setGroupName(event.target.value)} placeholder="Engineering Students" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="csv-file">CSV file</Label>
              <Input ref={fileRef} id="csv-file" type="file" accept=".csv,text/csv" onChange={(event) => void handlePreview(event.target.files?.[0] ?? null)} />
              <p className="text-xs text-muted-foreground">Required header: phone. Optional: name and template variables.</p>
            </div>
            {preview ? (
              <div className="rounded-lg border border-border p-3 text-sm">
                <p><strong>{preview.validCount}</strong> valid contacts</p>
                <p className="text-destructive">{preview.invalidCount} invalid rows</p>
              </div>
            ) : null}
            {error ? <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm text-destructive">{error}</p> : null}
            <Button className="w-full" disabled={!file || !groupName.trim() || !preview || preview.validCount === 0 || uploadMutation.isPending} onClick={() => void uploadMutation.mutateAsync()}>
              {uploadMutation.isPending ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Upload className="mr-2 size-4" />}
              Save contact group
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base"><Users className="size-4" /> Saved contact groups</CardTitle>
            <CardDescription>{groups.length} groups in this organization</CardDescription>
          </CardHeader>
          <CardContent>
            {groupsQuery.isLoading ? <Skeleton className="h-40" /> : groups.length === 0 ? (
              <EmptyState title="No contact groups" description="Upload a CSV to create the first reusable group." />
            ) : (
              <div className="divide-y divide-border">
                {groups.map((group) => (
                  <div key={group.id} className="flex items-start justify-between gap-3 py-4 first:pt-0">
                    <div className="min-w-0">
                      <p className="font-medium">{group.name}</p>
                      <p className="mt-1 truncate text-xs text-muted-foreground">{group.originalFilename}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{group.contactCount} contacts · {group.invalidCount} invalid · {new Date(group.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <Button variant="ghost" size="icon" aria-label="Rename group" onClick={() => void handleRename(group.id, group.name)}><Pencil className="size-4" /></Button>
                      <Button variant="ghost" size="icon" aria-label="Download original CSV" onClick={() => void downloadContactGroup(group.id, group.originalFilename)}><Download className="size-4" /></Button>
                      <Button variant="ghost" size="icon" aria-label="Delete group" onClick={() => void handleDelete(group.id, group.name)}><Trash2 className="size-4 text-destructive" /></Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ListPageShell>
  );
}
