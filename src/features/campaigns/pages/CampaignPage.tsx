import { useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Download, History, Loader2, Megaphone, Pencil, Send, Square, Trash2, Upload } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { EmptyState } from '@/components/shared/EmptyState';
import { ListPageShell } from '@/components/shared/ListPageLayout';
import { isDevMockAuthEnabled } from '@/config/dev-mock-auth';
import {
  filterDevMockTemplates,
  getDevMockTemplateDetail,
} from '@/config/dev-mock-data';
import { useAuth } from '@/features/auth/context/AuthProvider';
import {
  type CampaignRecipientResult,
  parseRecipientPhones,
} from '@/features/campaigns/utils/parseRecipients';
import {
  applyCampaignPreviewSamples,
  buildCampaignPreviewSamples,
} from '@/features/campaigns/utils/campaignPreview';
import { sendTemplateMessage } from '@/features/messages/api/messagesApi';
import { messageKeys } from '@/features/messages/queryKeys';
import { createCampaign, getCampaign, stopCampaign, updateCampaignRecipient } from '@/features/campaigns/api/campaignsApi';
import { campaignKeys } from '@/features/campaigns/queryKeys';
import {
  extractVariableSlots,
  parsePhoneNumberId,
  PHONE_DEFAULT_VALUE,
  templateHasDynamicUrlButton,
} from '@/features/messages/schemas/sendMessageSchema';
import { TemplatePreviewPanel } from '@/features/templates/components/TemplatePreviewPanel';
import { getTemplate } from '@/features/templates/api/getTemplate';
import { listTemplates } from '@/features/templates/api/listTemplates';
import { templateKeys } from '@/features/templates/queryKeys';
import type { TemplateSummaryDto } from '@/features/templates/types';
import { usePhoneNumberOptions } from '@/hooks/use-phone-number-options';
import { useWhatsAppAccounts } from '@/hooks/use-whatsapp-accounts';
import { getApiErrorMessage } from '@/lib/api-error';
import { canSendMessages } from '@/lib/permissions';
import { RecipientStatusBadge } from '@/features/campaigns/components/CampaignStatusBadge';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';
import {
  createContactGroup,
  deleteContactGroup,
  downloadContactGroup,
  listContactGroups,
  previewContactGroup,
  updateContactGroup,
} from '@/features/contact-groups/api/contactGroupsApi';
import type { ContactGroupPreview } from '@/features/contact-groups/types';

const APPROVED_LIST_PARAMS = { page: 1, limit: 100, metaStatus: 'APPROVED' as const };
const MAX_RECIPIENTS = 200;

export function CampaignPage() {
  const useMockData = isDevMockAuthEnabled();
  const { user } = useAuth();
  const canSend = canSendMessages(user);
  const queryClient = useQueryClient();
  const csvFileRef = useRef<HTMLInputElement>(null);
  const phonesQuery = usePhoneNumberOptions(canSend);
  const { defaultAccountId } = useWhatsAppAccounts();
  const templateListParams = useMemo(
    () => ({ ...APPROVED_LIST_PARAMS, whatsAppAccountId: defaultAccountId }),
    [defaultAccountId],
  );

  const [templateId, setTemplateId] = useState('');
  const [phoneNumberId, setPhoneNumberId] = useState(PHONE_DEFAULT_VALUE);
  const [recipientsRaw, setRecipientsRaw] = useState('');
  const [variables, setVariables] = useState<Record<string, string>>({});
  const [buttonUrlSuffix, setButtonUrlSuffix] = useState('');
  const [results, setResults] = useState<CampaignRecipientResult[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [historyId, setHistoryId] = useState<string | null>(null);
  const [recipientsMode, setRecipientsMode] = useState<'groups' | 'numbers'>('groups');
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);
  const [csvName, setCsvName] = useState('');
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<ContactGroupPreview | null>(null);
  const [csvSavedGroupId, setCsvSavedGroupId] = useState<string | null>(null);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [groupError, setGroupError] = useState<string | null>(null);
  const [isSavingCsv, setIsSavingCsv] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const stopRequestedRef = useRef(false);

  const templatesQuery = useQuery({
    queryKey: templateKeys.list(templateListParams),
    queryFn: () =>
      useMockData
        ? Promise.resolve(filterDevMockTemplates(templateListParams))
        : listTemplates(templateListParams),
    enabled: canSend && Boolean(defaultAccountId),
  });

  const templateDetailQuery = useQuery({
    queryKey: templateKeys.detail(templateId),
    queryFn: async () => {
      if (useMockData) {
        const detail = getDevMockTemplateDetail(templateId);
        if (!detail) throw new Error('Template not found');
        return detail;
      }
      return getTemplate({ templateId });
    },
    enabled: canSend && !!templateId,
  });

  const templateOptions: TemplateSummaryDto[] = templatesQuery.data?.items ?? [];
  const selectedTemplate = useMemo(
    () => templateOptions.find((item) => item.id === templateId),
    [templateId, templateOptions],
  );

  const variableSlots = useMemo(
    () => extractVariableSlots(templateDetailQuery.data?.currentVersionDetail?.variableSchema),
    [templateDetailQuery.data?.currentVersionDetail?.variableSchema],
  );

  const needsButtonUrlSuffix = useMemo(
    () => templateHasDynamicUrlButton(templateDetailQuery.data?.currentVersionDetail?.components),
    [templateDetailQuery.data?.currentVersionDetail?.components],
  );

  // Reset the variable inputs whenever the selected template (or its resolved slot
  // list) changes — adjusted during render, React's recommended pattern for this,
  // rather than an effect, so it can't trigger an extra cascading render.
  const variableSlotsKey = `${templateId}:${variableSlots.map((slot) => slot.key).join(',')}`;
  const [prevVariableSlotsKey, setPrevVariableSlotsKey] = useState(variableSlotsKey);
  if (templateId && variableSlotsKey !== prevVariableSlotsKey) {
    setPrevVariableSlotsKey(variableSlotsKey);
    const next: Record<string, string> = {};
    for (const slot of variableSlots) next[slot.key] = '';
    setVariables(next);
    setButtonUrlSuffix('');
  }

  const groupsQuery = useQuery({
    queryKey: ['contact-groups', 'campaign-select'],
    queryFn: () => listContactGroups({ page: 1, limit: 50 }),
    enabled: canSend,
  });

  const parsed = useMemo(() => parseRecipientPhones(recipientsRaw), [recipientsRaw]);
  const overLimit = parsed.phones.length > MAX_RECIPIENTS;
  const hasCsvRecipients = Boolean(
    recipientsMode === 'groups' &&
      csvFile &&
      csvPreview?.validCount &&
      (!csvSavedGroupId || selectedGroupIds.includes(csvSavedGroupId)),
  );
  const activeGroupIds = recipientsMode === 'groups' ? selectedGroupIds : [];
  const activePhones = recipientsMode === 'numbers' ? parsed.phones : [];
  const activeInvalidPhones = recipientsMode === 'numbers' ? parsed.invalid : [];

  const summary = useMemo(() => {
    const queued = results.filter((r) => r.status === 'queued').length;
    const sent = results.filter(
      (r) => r.status === 'sent' || r.status === 'delivered' || r.status === 'read' || r.status === 'duplicate',
    ).length;
    const failed = results.filter((r) => r.status === 'failed').length;
    const pending = results.filter((r) => r.status === 'pending' || r.status === 'sending').length;
    return { queued, sent, failed, pending, total: results.length };
  }, [results]);

  const livePreview = useMemo(() => {
    const detail = templateDetailQuery.data;
    const base = detail?.preview ?? selectedTemplate?.preview;
    if (!base) return null;
    const samples = buildCampaignPreviewSamples(
      detail?.currentVersionDetail?.variableSchema,
      variables,
      buttonUrlSuffix,
    );
    return applyCampaignPreviewSamples(base, samples, buttonUrlSuffix);
  }, [
    templateDetailQuery.data,
    selectedTemplate?.preview,
    variables,
    buttonUrlSuffix,
  ]);

  async function handleCsvPreview(file: File | null) {
    if (csvSavedGroupId) {
      setSelectedGroupIds((current) => current.filter((id) => id !== csvSavedGroupId));
    }
    setCsvFile(file);
    setCsvPreview(null);
    setCsvSavedGroupId(null);
    setCsvError(null);
    if (!file) return;
    try {
      setCsvPreview(await previewContactGroup(file));
    } catch (reason) {
      setCsvError(getApiErrorMessage(reason, 'CSV preview failed'));
    }
  }

  async function saveCampaignCsv(): Promise<string | null> {
    if (!csvFile) return null;
    if (csvSavedGroupId) return csvSavedGroupId;
    if (!csvPreview || csvPreview.validCount === 0) {
      setCsvError('Fix or replace the CSV before saving.');
      return null;
    }
    setIsSavingCsv(true);
    setCsvError(null);
    try {
      const defaultGroupName = csvFile.name.replace(/\.[^.]+$/, '').trim() || 'Campaign recipients';
      const result = await createContactGroup(csvName.trim() || defaultGroupName, csvFile);
      setCsvSavedGroupId(result.group.id);
      setSelectedGroupIds((current) => [...new Set([...current, result.group.id])]);
      void queryClient.invalidateQueries({ queryKey: ['contact-groups'] });
      return result.group.id;
    } catch (reason) {
      setCsvError(getApiErrorMessage(reason, 'CSV upload failed'));
      return null;
    } finally {
      setIsSavingCsv(false);
    }
  }

  async function handleRenameGroup(groupId: string, currentName: string) {
    const name = window.prompt('Group name', currentName)?.trim();
    if (!name || name === currentName) return;
    setGroupError(null);
    try {
      await updateContactGroup(groupId, name);
      await queryClient.invalidateQueries({ queryKey: ['contact-groups'] });
    } catch (reason) {
      setGroupError(getApiErrorMessage(reason, 'Rename failed'));
    }
  }

  async function handleDeleteGroup(groupId: string, name: string) {
    if (!window.confirm(`Delete contact group "${name}"? Historical campaign recipients will be preserved.`)) {
      return;
    }
    setGroupError(null);
    try {
      await deleteContactGroup(groupId);
      setSelectedGroupIds((current) => current.filter((id) => id !== groupId));
      if (csvSavedGroupId === groupId) {
        setCsvSavedGroupId(null);
        setCsvFile(null);
        setCsvPreview(null);
        setCsvName('');
        if (csvFileRef.current) csvFileRef.current.value = '';
      }
      await queryClient.invalidateQueries({ queryKey: ['contact-groups'] });
    } catch (reason) {
      setGroupError(getApiErrorMessage(reason, 'Delete failed'));
    }
  }

  async function handleDownloadGroup(groupId: string, filename: string) {
    setGroupError(null);
    try {
      await downloadContactGroup(groupId, filename);
    } catch (reason) {
      setGroupError(getApiErrorMessage(reason, 'Download failed'));
    }
  }

  async function handleStopCampaign() {
    stopRequestedRef.current = true;
    setIsSending(false);
    setResults((current) => current.map((recipient) =>
      recipient.status === 'pending' || recipient.status === 'sending'
        ? { ...recipient, status: 'cancelled', error: 'Stopped by admin' }
        : recipient,
    ));
    if (historyId) {
      try {
        const stopped = await stopCampaign(historyId);
        if (stopped.recipients?.length) {
          setResults(stopped.recipients.map((recipient) => ({
            phone: recipient.phone,
            variables: recipient.variables,
            status: recipient.status,
            messageId: recipient.messageId,
            error: recipient.error,
          })));
        }
      } catch (reason) {
        setFormError(getApiErrorMessage(reason, 'Could not stop the campaign'));
      }
    }
  }

  async function handleSend() {
    setFormError(null);
    if (!selectedTemplate) {
      setFormError('Select an approved template.');
      return;
    }
    if (activePhones.length === 0 && activeGroupIds.length === 0 && !hasCsvRecipients) {
      setFormError(
        recipientsMode === 'groups'
          ? 'Select a saved group or upload a valid CSV recipient list.'
          : 'Enter at least one valid phone number.',
      );
      return;
    }
    if (recipientsMode === 'numbers' && overLimit) {
      setFormError(`Limit is ${MAX_RECIPIENTS} recipients per campaign.`);
      return;
    }
    if (activeInvalidPhones.length > 0) {
      setFormError(`Fix invalid numbers: ${activeInvalidPhones.slice(0, 3).join(', ')}`);
      return;
    }

    const filledVariables: Record<string, string> = {};
    for (const slot of variableSlots) {
      const value = variables[slot.key]?.trim() ?? '';
      if (!value) {
        setFormError(`${slot.label} is required.`);
        return;
      }
      filledVariables[slot.key] = value;
    }
    const suffix = buttonUrlSuffix.trim();
    if (needsButtonUrlSuffix && !suffix) {
      setFormError('Button link suffix is required for this template.');
      return;
    }
    if (suffix) filledVariables.taskId = suffix;

    let directCsvGroupId: string | null = null;
    if (recipientsMode === 'groups' && csvFile && !csvSavedGroupId) {
      directCsvGroupId = await saveCampaignCsv();
      if (!directCsvGroupId) return;
    }

    if (useMockData) {
      setFormError('Connect the backend to send campaigns.');
      return;
    }

    const initial: CampaignRecipientResult[] = activePhones.map((phone) => ({
      phone,
      status: 'pending',
    }));
    setResults(initial);
    setIsSending(true);
    stopRequestedRef.current = false;
    setHistoryId(null);
    progressRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

    const senderPhoneId = parsePhoneNumberId(phoneNumberId);
    const campaignGroupIds = [
      ...new Set([...activeGroupIds, ...(directCsvGroupId ? [directCsvGroupId] : [])]),
    ];
    let campaignId: string | null = null;
    try {
      const created = await createCampaign({
        name: selectedTemplate.metaTemplateName,
        templateName: selectedTemplate.metaTemplateName,
        language: selectedTemplate.language,
        phoneNumberId: senderPhoneId,
        variables: Object.keys(filledVariables).length > 0 ? filledVariables : undefined,
        recipients: activePhones,
        groupIds: campaignGroupIds,
      });
      campaignId = created.id;
      setHistoryId(created.id);
      if (created.recipients?.length) {
        initial.splice(0, initial.length, ...created.recipients.map((recipient) => ({
          phone: recipient.phone,
          variables: recipient.variables,
          status: recipient.status,
          messageId: recipient.messageId,
          error: recipient.error,
        })));
        setResults([...initial]);
      }
    } catch (reason) {
      if (campaignGroupIds.length > 0) {
        setIsSending(false);
        setResults([]);
        setFormError(
          getApiErrorMessage(reason, 'Could not load recipients from the selected group. Please try again.'),
        );
        return;
      }
    }

    const next = [...initial];
    const BATCH_SIZE = 5;

    for (let batchStart = 0; batchStart < next.length; batchStart += BATCH_SIZE) {
      if (stopRequestedRef.current) {
        for (let index = batchStart; index < next.length; index += 1) {
          if (next[index].status === 'pending' || next[index].status === 'sending') {
            next[index] = { ...next[index], status: 'cancelled', error: 'Stopped by admin' };
          }
        }
        setResults([...next]);
        setIsSending(false);
        break;
      }
      const batch = next.slice(batchStart, batchStart + BATCH_SIZE);

      batch.forEach((recipient) => {
        const index = next.findIndex((item) => item.phone === recipient.phone);
        if (index >= 0) {
          next[index] = { ...next[index], status: 'sending' };
          if (campaignId) {
            void updateCampaignRecipient(campaignId, next[index]).catch(() => undefined);
          }
        }
      });
      setResults([...next]);

      await Promise.all(batch.map(async (recipient) => {
        if (stopRequestedRef.current) {
          const stoppedIndex = next.findIndex((item) => item.phone === recipient.phone);
          if (stoppedIndex >= 0) {
            next[stoppedIndex] = { ...next[stoppedIndex], status: 'cancelled', error: 'Stopped by admin' };
          }
          setResults([...next]);
          return;
        }
        const index = next.findIndex((item) => item.phone === recipient.phone);
        if (index < 0) return;

        try {
          const recipientVariables = {
            ...filledVariables,
            ...next[index].variables,
          };
          const result = await sendTemplateMessage({
            template: selectedTemplate.metaTemplateName,
            language: selectedTemplate.language,
            to: next[index].phone,
            variables: Object.keys(recipientVariables).length > 0 ? recipientVariables : undefined,
            idempotencyKey: `campaign-${crypto.randomUUID()}`,
            phoneNumberId: senderPhoneId,
          });
          const sendStatus: CampaignRecipientResult['status'] = result.duplicate
            ? 'duplicate'
            : result.status === 'FAILED'
              ? 'failed'
              : result.status === 'SENT'
                ? 'sent'
                : result.status === 'DELIVERED'
                  ? 'delivered'
                  : result.status === 'READ'
                    ? 'read'
                    : 'queued';
          next[index] = {
            ...next[index],
            status: sendStatus,
            messageId: result.messageId,
          };
        } catch (error) {
          next[index] = {
            ...next[index],
            status: 'failed',
            error: getApiErrorMessage(error, 'Send failed'),
          };
        }

        setResults([...next]);
        if (campaignId) {
          void updateCampaignRecipient(campaignId, next[index]).catch(() => undefined);
        }
      }));
    }

    setIsSending(false);
    if (stopRequestedRef.current && campaignId) {
      try {
        await stopCampaign(campaignId);
      } catch {
        // The backend stop already handled the campaign; keep local UI consistent.
      }
    }
    if (campaignId) {
      try {
        const latest = await getCampaign(campaignId);
        if (latest.recipients?.length) {
          setResults(
            latest.recipients.map((row) => ({
              phone: row.phone,
              variables: row.variables,
              status: row.status,
              messageId: row.messageId,
              error: row.error,
            })),
          );
        }
      } catch {
        // Keep local results if history refresh fails.
      }
    }
    void queryClient.invalidateQueries({ queryKey: messageKeys.lists() });
    void queryClient.invalidateQueries({ queryKey: campaignKeys.all });
  }

  if (!canSend) {
    return (
      <EmptyState
        title="Campaigns unavailable"
        description="Your role cannot send WhatsApp messages. Ask an admin for Agent or higher access."
      />
    );
  }

  return (
    <ListPageShell>
      <Card className="overflow-hidden rounded-xl border-border/70 shadow-sm shadow-black/[0.02]">
        <CardHeader className="flex flex-col gap-3 border-b border-border/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Megaphone className="size-[18px]" />
            </div>
            <div className="min-w-0">
              <CardTitle className="font-display text-base font-semibold tracking-tight">
                New campaign
              </CardTitle>
              <CardDescription className="mt-1 text-sm leading-relaxed">
                Choose an approved template, then select who should receive your message.
              </CardDescription>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="w-full shrink-0 sm:w-auto">
            <Link to="/campaigns/history">
              <History className="mr-1.5 size-4" />
              Campaign history
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="grid gap-6 p-4 sm:p-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(19rem,0.85fr)] lg:gap-7 lg:p-6">
          <div className="space-y-5">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-foreground/85">Template</Label>
              {templatesQuery.isLoading ? (
                <Skeleton className="h-11 rounded-lg" />
              ) : (
                <Select value={templateId} onValueChange={setTemplateId}>
                  <SelectTrigger className="h-11 rounded-lg">
                    <SelectValue placeholder="Select approved template" />
                  </SelectTrigger>
                  <SelectContent>
                    {templateOptions.map((option) => (
                      <SelectItem key={option.id} value={option.id}>
                        {option.metaTemplateName} ({option.language})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-foreground/85">
                Sender phone (optional)
              </Label>
              {phonesQuery.isLoading ? (
                <Skeleton className="h-11 rounded-lg" />
              ) : (
                <Select value={phoneNumberId} onValueChange={setPhoneNumberId}>
                  <SelectTrigger className="h-11 rounded-lg">
                    <SelectValue placeholder="Default phone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={PHONE_DEFAULT_VALUE}>Default phone</SelectItem>
                    {phonesQuery.data?.map((option) => (
                      <SelectItem key={option.id} value={option.id}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {templateId ? (
              <div className="space-y-4 rounded-xl border border-border/70 bg-muted/15 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                  Shared variables
                </p>
                {templateDetailQuery.isLoading ? (
                  <Skeleton className="h-16" />
                ) : variableSlots.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No body variables for this template.</p>
                ) : (
                  variableSlots.map((slot) => (
                    <div key={slot.key} className="space-y-1.5">
                      <Label className="text-sm">{slot.label}</Label>
                      <Input
                        className="h-10 rounded-lg"
                        value={variables[slot.key] ?? ''}
                        onChange={(event) =>
                          setVariables((prev) => ({ ...prev, [slot.key]: event.target.value }))
                        }
                      />
                    </div>
                  ))
                )}
                {needsButtonUrlSuffix ? (
                  <div className="space-y-1.5">
                    <Label className="text-sm">Button link suffix</Label>
                    <Input
                      className="h-10 rounded-lg"
                      placeholder="task id"
                      value={buttonUrlSuffix}
                      onChange={(event) => setButtonUrlSuffix(event.target.value)}
                    />
                  </div>
                ) : null}
              </div>
            ) : null}

            <section className="space-y-4 rounded-xl border border-border/70 p-4">
              <div>
                <h3 className="text-sm font-medium text-foreground/85">Choose how to add recipients</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Pick one method. You can switch any time before sending.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-2" role="group" aria-label="Recipient method">
                <Button
                  type="button"
                  variant={recipientsMode === 'groups' ? 'default' : 'outline'}
                  aria-pressed={recipientsMode === 'groups'}
                  className="h-auto min-h-11 whitespace-normal px-3 py-2 text-xs sm:text-sm"
                  disabled={isSending}
                  onClick={() => setRecipientsMode('groups')}
                >
                  CSV file or saved group
                </Button>
                <Button
                  type="button"
                  variant={recipientsMode === 'numbers' ? 'default' : 'outline'}
                  aria-pressed={recipientsMode === 'numbers'}
                  className="h-auto min-h-11 whitespace-normal px-3 py-2 text-xs sm:text-sm"
                  disabled={isSending}
                  onClick={() => setRecipientsMode('numbers')}
                >
                  Enter phone numbers
                </Button>
              </div>

              {recipientsMode === 'groups' ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-foreground/85">Saved groups</Label>
                    {groupsQuery.isLoading ? (
                      <Skeleton className="h-16" />
                    ) : (groupsQuery.data?.items.length ?? 0) === 0 ? (
                      <p className="rounded-lg border border-dashed border-border/70 px-3 py-4 text-center text-sm text-muted-foreground">
                        No saved groups yet. Upload a CSV below to create one.
                      </p>
                    ) : (
                      <div className="max-h-56 space-y-2 overflow-y-auto">
                        {groupsQuery.data?.items.map((group) => (
                          <div key={group.id} className="flex items-center gap-2 rounded-lg border border-border/70 px-3 py-2">
                            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                              <Checkbox
                                checked={selectedGroupIds.includes(group.id)}
                                onCheckedChange={(checked) => setSelectedGroupIds((current) => checked
                                  ? [...new Set([...current, group.id])]
                                  : current.filter((id) => id !== group.id))}
                              />
                              <span className="min-w-0 flex-1 truncate text-sm font-medium">{group.name}</span>
                              <span className="shrink-0 text-xs text-muted-foreground">{group.contactCount} contacts</span>
                            </label>
                            <div className="flex shrink-0 items-center">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                aria-label={`Rename ${group.name}`}
                                title="Rename group"
                                disabled={isSending}
                                onClick={() => void handleRenameGroup(group.id, group.name)}
                              >
                                <Pencil className="size-3.5" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8"
                                aria-label={`Download ${group.name} CSV`}
                                title="Download CSV"
                                disabled={isSending}
                                onClick={() => void handleDownloadGroup(group.id, group.originalFilename)}
                              >
                                <Download className="size-3.5" />
                              </Button>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="size-8 text-destructive hover:text-destructive"
                                aria-label={`Delete ${group.name}`}
                                title="Delete group"
                                disabled={isSending}
                                onClick={() => void handleDeleteGroup(group.id, group.name)}
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {groupError ? (
                      <p role="alert" className="text-xs text-destructive">{groupError}</p>
                    ) : null}
                  </div>

                  <div className="space-y-2 border-t border-border/60 pt-4">
                    <details open className="rounded-lg bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
                      <summary className="cursor-pointer font-medium text-foreground/80">
                        CSV format
                      </summary>
                      <div className="space-y-2 pb-1 pt-2">
                        <div className="overflow-x-auto rounded-md border border-border/60 bg-background">
                          <table className="w-full min-w-[28rem] text-left text-xs">
                            <thead className="border-b border-border/60 bg-muted/40 text-foreground">
                              <tr>
                                <th scope="col" className="px-3 py-2 font-semibold">Column</th>
                                <th scope="col" className="px-3 py-2 font-semibold">Required?</th>
                                <th scope="col" className="px-3 py-2 font-semibold">What to enter</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border/60">
                              <tr>
                                <td className="px-3 py-2 font-mono text-foreground">phone</td>
                                <td className="px-3 py-2 text-foreground">Yes</td>
                                <td className="px-3 py-2">Phone number with country code (10–15 digits).</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2 font-mono text-foreground">name</td>
                                <td className="px-3 py-2">Optional</td>
                                <td className="px-3 py-2">Person’s name.</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                        <p className="font-medium text-foreground/80">Example CSV</p>
                        <div className="overflow-x-auto rounded-md border border-border/60 bg-background">
                          <table className="w-full min-w-[20rem] text-left text-xs">
                            <thead className="border-b border-border/60 bg-muted/40 font-mono text-foreground">
                              <tr>
                                <th scope="col" className="px-3 py-2 font-semibold">phone</th>
                                <th scope="col" className="px-3 py-2 font-semibold">name</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-border/60 font-mono text-foreground">
                              <tr>
                                <td className="px-3 py-2">919876543210</td>
                                <td className="px-3 py-2">Asha</td>
                              </tr>
                              <tr>
                                <td className="px-3 py-2">918765432109</td>
                                <td className="px-3 py-2">Ravi</td>
                              </tr>
                            </tbody>
                          </table>
                        </div>
                        <p>
                          Duplicate phone numbers are skipped. For most campaigns, the required{' '}
                          <code className="rounded bg-background px-1">phone</code> column and optional{' '}
                          <code className="rounded bg-background px-1">name</code> column are all you need.
                        </p>
                      </div>
                    </details>
                    <Label htmlFor="campaign-csv" className="text-sm font-medium">
                      Upload a CSV recipient list
                    </Label>
                    <Input
                      ref={csvFileRef}
                      id="campaign-csv"
                      type="file"
                      accept=".csv,text/csv"
                      onChange={(event) => void handleCsvPreview(event.target.files?.[0] ?? null)}
                      disabled={isSending || isSavingCsv}
                    />
                    {csvFile ? (
                      <Input
                        value={csvName}
                        onChange={(event) => setCsvName(event.target.value)}
                        placeholder="Group name (optional)"
                        aria-label="Contact group name"
                        disabled={isSending || isSavingCsv || !!csvSavedGroupId}
                      />
                    ) : null}
                    {csvFile && !csvSavedGroupId ? (
                      <p className="text-xs text-muted-foreground">
                        Leave blank to use the file name. Your CSV contacts will be used automatically.
                      </p>
                    ) : null}
                    {csvPreview ? (
                      <p className="text-xs text-muted-foreground">
                        {csvPreview.validCount} valid contacts
                        {csvPreview.invalidCount > 0 ? ` · ${csvPreview.invalidCount} invalid rows` : ''}
                      </p>
                    ) : null}
                    {csvError ? <p role="alert" className="text-xs text-destructive">{csvError}</p> : null}
                    {csvFile ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant={csvSavedGroupId ? 'secondary' : 'outline'}
                          size="sm"
                          disabled={
                            isSending ||
                            isSavingCsv ||
                            !!csvSavedGroupId ||
                            !csvPreview ||
                            csvPreview.validCount === 0
                          }
                          onClick={() => void saveCampaignCsv()}
                        >
                          {isSavingCsv ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : csvSavedGroupId ? (
                            <Check className="size-4" />
                          ) : (
                            <Upload className="size-4" />
                          )}
                          {csvSavedGroupId ? 'Group saved' : 'Save group'}
                        </Button>
                        {csvSavedGroupId ? (
                          <span className="text-xs text-muted-foreground">Saved for this and future campaigns.</span>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="campaign-recipients" className="text-sm font-medium text-foreground/85">
                      Phone numbers
                    </Label>
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-1 text-xs font-medium tabular-nums',
                        overLimit
                          ? 'bg-destructive/10 text-destructive'
                          : 'bg-muted text-muted-foreground',
                      )}
                    >
                      {parsed.phones.length} entered
                      {parsed.invalid.length > 0 ? ` · ${parsed.invalid.length} invalid` : ''}
                    </span>
                  </div>
                  <Textarea
                    id="campaign-recipients"
                    className="min-h-[144px] resize-y rounded-lg bg-background font-mono text-sm leading-relaxed"
                    placeholder={'919876543210\n918765432109'}
                    value={recipientsRaw}
                    onChange={(event) => setRecipientsRaw(event.target.value)}
                    disabled={isSending}
                  />
                  <p className="text-xs text-muted-foreground">
                    Enter one number per line with its country code. Maximum {MAX_RECIPIENTS} numbers.
                  </p>
                </div>
              )}
            </section>

            {formError ? (
              <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
                {formError}
              </p>
            ) : null}

            <div className="flex flex-wrap gap-2">
            <Button
              className="h-11 w-full rounded-lg px-5 sm:w-auto"
              disabled={
                isSending ||
                !templateId ||
                (activePhones.length === 0 && activeGroupIds.length === 0 && !hasCsvRecipients)
              }
              onClick={() => void handleSend()}
            >
              {isSending ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Sending… {summary.total - summary.pending}/{summary.total}
                </>
              ) : (
                <>
                  <Send className="mr-2 size-4" />
                  Send campaign
                </>
              )}
            </Button>
            {isSending ? (
              <Button
                type="button"
                variant="destructive"
                className="h-11 rounded-lg px-5"
                onClick={() => void handleStopCampaign()}
              >
                <Square className="mr-2 size-4 fill-current" />
                Stop campaign
              </Button>
            ) : null}
            </div>
          </div>

          <div className="space-y-5 lg:sticky lg:top-4 lg:self-start">
            <div className="space-y-2">
              <p className="text-sm font-semibold tracking-tight">Message preview</p>
              {!templateId ? (
                <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-8 text-center text-sm leading-relaxed text-muted-foreground">
                  Select a template to preview how the message will look.
                </div>
              ) : templateDetailQuery.isLoading ? (
                <Skeleton className="h-64 rounded-xl" />
              ) : livePreview ? (
                <TemplatePreviewPanel
                  className="border-border/70 shadow-none"
                  title="How it will look"
                  description="Updates as you fill shared variables"
                  templateKind={livePreview.templateKind}
                  headerType={livePreview.headerType}
                  headerText={livePreview.headerText}
                  headerMediaUrl={livePreview.headerMediaUrl}
                  headerMediaHandle={livePreview.headerMediaHandle}
                  bodyText={livePreview.bodyText}
                  footerText={livePreview.footerText}
                  buttons={livePreview.buttons}
                  carouselCards={livePreview.carouselCards}
                />
              ) : (
                <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-8 text-center text-sm leading-relaxed text-muted-foreground">
                  Preview is not available for this template.
                </div>
              )}
            </div>

            <div ref={progressRef} className="scroll-mt-4 space-y-2">
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
                <p className="text-sm font-semibold tracking-tight">Send progress</p>
                {results.length > 0 ? (
                  <p className="text-xs leading-relaxed text-muted-foreground sm:text-right">
                    {summary.sent} sent · {summary.queued} queued · {summary.failed} failed
                    {isSending ? ` · ${summary.total - summary.pending}/${summary.total}` : ''}
                    {historyId ? (
                      <>
                        {' · '}
                        <Link className="underline" to={`/campaigns/history/${historyId}`}>
                          Open in history
                        </Link>
                      </>
                    ) : null}
                  </p>
                ) : null}
              </div>
              {results.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border/80 bg-muted/20 px-4 py-8 text-center text-sm leading-relaxed text-muted-foreground">
                  Results appear here as each recipient is queued.
                </div>
              ) : (
                <div className="max-h-[22rem] overflow-y-auto rounded-xl border border-border/70">
                  <ul className="divide-y divide-border/60">
                    {results.map((row) => (
                      <li
                        key={row.phone}
                        className="flex items-start justify-between gap-3 px-3 py-2.5 text-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-medium tabular-nums">{row.phone}</p>
                          {row.error ? (
                            <p className="mt-0.5 line-clamp-2 text-xs text-destructive">
                              {row.error}
                            </p>
                          ) : null}
                        </div>
                        <RecipientStatusBadge status={row.status} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </ListPageShell>
  );
}
