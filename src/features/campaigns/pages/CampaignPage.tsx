import { useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Download, Eye, History, Loader2, Mail, Megaphone, Pencil, Plus, Send, Square, Trash2, Upload, Users } from 'lucide-react';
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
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
  getContactGroup,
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
  const [currentStep, setCurrentStep] = useState(0);
  const [recipientsMode, setRecipientsMode] = useState<'groups' | 'numbers'>('groups');
  const [showRecipientOptions, setShowRecipientOptions] = useState(false);
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);
  const [viewingGroupId, setViewingGroupId] = useState<string | null>(null);
  const [csvName, setCsvName] = useState('');
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [csvPreview, setCsvPreview] = useState<ContactGroupPreview | null>(null);
  const [csvSavedGroupId, setCsvSavedGroupId] = useState<string | null>(null);
  const [csvError, setCsvError] = useState<string | null>(null);
  const [groupError, setGroupError] = useState<string | null>(null);
  const [isSavingCsv, setIsSavingCsv] = useState(false);
  const [phoneGroupName, setPhoneGroupName] = useState('');
  const [phoneGroupError, setPhoneGroupError] = useState<string | null>(null);
  const [isSavingPhoneGroup, setIsSavingPhoneGroup] = useState(false);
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
  const phoneOptions = phonesQuery.data ?? [];
  const defaultPhoneOption = phoneOptions.find((option) => option.isDefault);
  const solePhoneOption = phoneOptions.length === 1 ? phoneOptions[0] : null;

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
  const groupDetailQuery = useQuery({
    queryKey: ['contact-groups', 'detail', viewingGroupId],
    queryFn: () => {
      if (!viewingGroupId) throw new Error('Select a contact group to view.');
      return getContactGroup(viewingGroupId);
    },
    enabled: Boolean(viewingGroupId),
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
  const hasCampaignRecipients =
    activePhones.length > 0 || activeGroupIds.length > 0 || hasCsvRecipients;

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

  async function savePhoneNumbersAsGroup() {
    setPhoneGroupError(null);
    if (!phoneGroupName.trim()) {
      setPhoneGroupError('Enter a name for this contact group.');
      return;
    }
    if (parsed.phones.length === 0) {
      setPhoneGroupError('Enter at least one valid phone number.');
      return;
    }
    if (overLimit) {
      setPhoneGroupError(`This campaign allows up to ${MAX_RECIPIENTS} phone numbers.`);
      return;
    }
    if (parsed.invalid.length > 0) {
      setPhoneGroupError('Fix or remove invalid phone numbers before saving this group.');
      return;
    }

    setIsSavingPhoneGroup(true);
    try {
      const csvFile = new File(
        [`phone\n${parsed.phones.join('\n')}\n`],
        'phone-numbers.csv',
        { type: 'text/csv' },
      );
      const result = await createContactGroup(phoneGroupName.trim(), csvFile);
      setSelectedGroupIds((current) => [...new Set([...current, result.group.id])]);
      setRecipientsMode('groups');
      setPhoneGroupName('');
      void queryClient.invalidateQueries({ queryKey: ['contact-groups'] });
      setShowRecipientOptions(false);
    } catch (reason) {
      setPhoneGroupError(getApiErrorMessage(reason, 'Could not save phone numbers as a group.'));
    } finally {
      setIsSavingPhoneGroup(false);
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

    const senderPhoneId = solePhoneOption?.id ?? parsePhoneNumberId(phoneNumberId);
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
            ...(campaignId ? { campaignId } : {}),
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

  function handleContinue() {
    setFormError(null);
    if (currentStep === 0) {
      if (!selectedTemplate) {
        setFormError('Select an approved template.');
        return;
      }
      if (templateDetailQuery.isLoading) {
        setFormError('Template details are still loading. Please try again.');
        return;
      }
      if (templateDetailQuery.isError) {
        setFormError(getApiErrorMessage(templateDetailQuery.error, 'Could not load template details.'));
        return;
      }
      for (const slot of variableSlots) {
        if (!variables[slot.key]?.trim()) {
          setFormError(`${slot.label} is required.`);
          return;
        }
      }
      if (needsButtonUrlSuffix && !buttonUrlSuffix.trim()) {
        setFormError('Button link suffix is required for this template.');
        return;
      }
    } else if (currentStep === 1) {
      if (!hasCampaignRecipients) {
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
    }

    setCurrentStep((step) => Math.min(step + 1, 2));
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
            <ol aria-label="Campaign steps" className="flex items-center rounded-xl border border-border/70 bg-background px-3 py-3 sm:px-5">
              {['Message', 'Recipients', 'Send'].map((step, index) => (
                <li key={step} className="flex min-w-0 flex-1 items-center last:flex-none">
                  <button
                    type="button"
                    className="flex shrink-0 items-center gap-2 disabled:cursor-default"
                    disabled={index > currentStep || isSending}
                    aria-current={index === currentStep ? 'step' : undefined}
                    onClick={() => {
                      setFormError(null);
                      setCurrentStep(index);
                    }}
                  >
                    <span
                      className={cn(
                        'flex size-8 items-center justify-center rounded-full border text-xs font-semibold',
                        index < currentStep
                          ? 'border-primary bg-primary text-primary-foreground'
                          : index === currentStep
                            ? 'border-primary text-primary'
                            : 'border-border text-muted-foreground',
                      )}
                    >
                      {index < currentStep ? <Check className="size-4" /> : index + 1}
                    </span>
                    <span className={cn(
                      'hidden text-sm font-medium sm:inline',
                      index === currentStep ? 'text-foreground' : 'text-muted-foreground',
                    )}>
                      {step}
                    </span>
                  </button>
                  {index < 2 ? <span className="mx-3 h-px flex-1 bg-border sm:mx-4" /> : null}
                </li>
              ))}
            </ol>

            {currentStep === 0 ? (
            <>
            <section className="space-y-5 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
              <div className="flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Mail className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold tracking-tight">Choose a message</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Only approved WhatsApp templates are listed
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-medium">Template</Label>
                {templatesQuery.isLoading ? (
                  <Skeleton className="h-11 rounded-lg" />
                ) : (
                  <Select value={templateId} onValueChange={setTemplateId}>
                    <SelectTrigger className="h-11 rounded-lg">
                      <SelectValue placeholder="Select an approved template" />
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

              <details className="group border-t border-border/60 pt-3">
                <summary className="cursor-pointer list-none text-sm font-medium text-foreground/85 marker:hidden">
                  <span className="mr-2 inline-block text-muted-foreground transition-transform group-open:rotate-90">›</span>
                  Sending number & advanced settings
                </summary>
                <div className="space-y-4 pt-4">
                  <p className="text-xs text-muted-foreground">
                    Choose the linked WhatsApp number that sends this campaign, or review the only number available.
                  </p>
                  <div className="space-y-1.5">
                    {phonesQuery.isLoading ? (
                      <Skeleton className="h-11 rounded-lg" />
                    ) : phonesQuery.isError ? (
                      <p role="alert" className="text-sm text-destructive">
                        {getApiErrorMessage(phonesQuery.error, 'Could not load linked WhatsApp numbers.')}
                      </p>
                    ) : solePhoneOption ? (
                      <div className="rounded-lg border border-border/70 bg-muted/15 px-3 py-2.5">
                        <p className="text-xs font-medium text-muted-foreground">Sending through</p>
                        <p className="mt-1 text-sm font-semibold tabular-nums">
                          {solePhoneOption.label.replace(/\s+\(default\)$/i, '')}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          This account has one linked WhatsApp number.
                        </p>
                      </div>
                    ) : phoneOptions.length > 1 ? (
                      <>
                        <Label className="text-sm font-medium">Sending from</Label>
                        <Select value={phoneNumberId} onValueChange={setPhoneNumberId}>
                          <SelectTrigger className="h-11 rounded-lg">
                            <SelectValue placeholder="Choose a linked number" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value={PHONE_DEFAULT_VALUE}>
                              {defaultPhoneOption?.label ?? 'Account default'}
                            </SelectItem>
                            {phoneOptions.filter((option) => option.id !== defaultPhoneOption?.id).map((option) => (
                              <SelectItem key={option.id} value={option.id}>
                                {option.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">
                          Choose which linked WhatsApp number sends this campaign.
                        </p>
                      </>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        No WhatsApp numbers are linked to this account.
                      </p>
                    )}
                  </div>

                  {templateId &&
                  !templateDetailQuery.isLoading &&
                  (variableSlots.length > 0 || needsButtonUrlSuffix) ? (
                    <div className="space-y-4 rounded-xl border border-border/70 bg-muted/15 p-4">
                      {variableSlots.length > 0 ? (
                        <>
                          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                            Template variables
                          </p>
                          {variableSlots.map((slot) => (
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
                          ))}
                        </>
                      ) : null}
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
                </div>
              </details>
            </section>
            {formError ? (
              <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
                {formError}
              </p>
            ) : null}
            <div className="flex justify-end">
              <Button type="button" className="h-11 rounded-lg px-5" onClick={handleContinue}>
                Continue to recipients
              </Button>
            </div>
            </>
            ) : null}

            {currentStep === 1 ? (
            <>
            <section className="space-y-4 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Users className="size-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold tracking-tight">Choose who receives it</h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      Select one or more saved groups
                    </p>
                  </div>
                </div>
                <Button asChild type="button" variant="outline" size="sm" className="shrink-0">
                  <Link to="/contact-groups" target="_blank" rel="noreferrer">
                    Manage groups
                  </Link>
                </Button>
              </div>

              {recipientsMode === 'groups' ? (
                groupsQuery.isLoading ? (
                  <Skeleton className="h-16 rounded-xl" />
                ) : (groupsQuery.data?.items.length ?? 0) === 0 ? (
                  <p className="rounded-xl border border-dashed border-border/70 px-3 py-5 text-center text-sm text-muted-foreground">
                    No saved groups yet. Add recipients to upload a CSV.
                  </p>
                ) : (
                  <div className="max-h-64 space-y-2 overflow-y-auto">
                    {groupsQuery.data?.items.map((group) => (
                      <div
                        key={group.id}
                        className="flex min-h-[72px] items-center gap-2 rounded-xl border border-border/70 px-3 py-2"
                      >
                        <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                          <Checkbox
                            checked={selectedGroupIds.includes(group.id)}
                            disabled={isSending}
                            onCheckedChange={(checked) => setSelectedGroupIds((current) => checked
                              ? [...new Set([...current, group.id])]
                              : current.filter((id) => id !== group.id))}
                          />
                          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-muted text-sm font-semibold text-muted-foreground">
                            {group.name.slice(0, 2).toUpperCase()}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">{group.name}</span>
                            <span className="mt-0.5 block text-xs text-muted-foreground">
                              {group.contactCount} contacts · Saved group
                            </span>
                          </span>
                        </label>
                        <div className="flex shrink-0 items-center">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="size-8"
                            aria-label={`View numbers in ${group.name}`}
                            title="View phone numbers"
                            onClick={() => setViewingGroupId(group.id)}
                          >
                            <Eye className="size-3.5" />
                          </Button>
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
                )
              ) : (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-border/70 px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">Phone numbers</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {parsed.phones.length} entered
                      {parsed.invalid.length > 0 ? ` · ${parsed.invalid.length} invalid` : ''}
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isSending}
                    onClick={() => setShowRecipientOptions(true)}
                  >
                    Edit numbers
                  </Button>
                </div>
              )}

              {groupError ? <p role="alert" className="text-xs text-destructive">{groupError}</p> : null}

              <Button
                type="button"
                variant="outline"
                className="h-14 w-full rounded-xl border-dashed text-primary hover:text-primary"
                disabled={isSending}
                aria-expanded={showRecipientOptions}
                onClick={() => setShowRecipientOptions(true)}
              >
                <Plus className="size-4" />
                Add new recipients
              </Button>

              {formError ? (
                <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
                  {formError}
                </p>
              ) : null}

              <div className="flex justify-between gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 rounded-lg px-5"
                  onClick={() => {
                    setFormError(null);
                    setCurrentStep(0);
                  }}
                >
                  Back
                </Button>
                <Button type="button" className="h-11 rounded-lg px-5" onClick={handleContinue}>
                  Review campaign
                </Button>
              </div>
            </section>
            </>
            ) : null}

            {currentStep === 2 ? (
            <section className="space-y-5 rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
              <div className="flex items-center gap-3">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Send className="size-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold tracking-tight">Review and send</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Check your campaign details before sending.
                  </p>
                </div>
              </div>

              <div className="space-y-3 rounded-xl border border-border/70 p-4">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Message template</p>
                  <p className="mt-1 text-sm font-semibold">
                    {selectedTemplate?.metaTemplateName ?? 'No template selected'}
                    {selectedTemplate ? ` (${selectedTemplate.language})` : ''}
                  </p>
                </div>
                <div className="border-t border-border/60 pt-3">
                  <p className="text-xs font-medium text-muted-foreground">Recipients</p>
                  {recipientsMode === 'numbers' ? (
                    <p className="mt-1 text-sm font-semibold">
                      {activePhones.length} phone number{activePhones.length === 1 ? '' : 's'}
                    </p>
                  ) : (
                    <div className="mt-1 space-y-1">
                      {groupsQuery.data?.items
                        .filter((group) => activeGroupIds.includes(group.id))
                        .map((group) => (
                          <p key={group.id} className="text-sm font-semibold">
                            {group.name} <span className="font-normal text-muted-foreground">· {group.contactCount} contacts</span>
                          </p>
                        ))}
                      {hasCsvRecipients && csvFile ? (
                        <p className="text-sm font-semibold">
                            {csvName || csvFile.name}
                          <span className="font-normal text-muted-foreground"> · {csvPreview?.validCount ?? 0} contacts</span>
                        </p>
                      ) : null}
                    </div>
                  )}
                </div>
              </div>

              {formError ? (
                <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
                  {formError}
                </p>
              ) : null}

              <div className="flex flex-wrap justify-between gap-3">
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 rounded-lg px-5"
                  disabled={isSending}
                  onClick={() => {
                    setFormError(null);
                    setCurrentStep(1);
                  }}
                >
                  Back
                </Button>
                <div className="flex flex-wrap gap-2">
                  <Button
                    className="h-11 rounded-lg px-5"
                    disabled={isSending || !selectedTemplate || !hasCampaignRecipients}
                    onClick={() => void handleSend()}
                  >
                    {isSending ? (
                      <>
                        <Loader2 className="size-4 animate-spin" />
                        Sending… {summary.total - summary.pending}/{summary.total}
                      </>
                    ) : (
                      <>
                        <Send className="size-4" />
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
                      <Square className="size-4 fill-current" />
                      Stop campaign
                    </Button>
                  ) : null}
                </div>
              </div>
            </section>
            ) : null}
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
      <Sheet
        open={showRecipientOptions}
        onOpenChange={setShowRecipientOptions}
      >
        <SheetContent
          side="right"
          className="box-border flex h-full w-full min-w-0 max-w-[100vw] flex-col gap-0 overflow-x-hidden overflow-y-auto p-0 sm:max-w-xl"
        >
          <SheetHeader className="border-b border-border/70 px-6 py-5 pr-14">
            <SheetTitle>Add recipients</SheetTitle>
            <SheetDescription>
              Choose how to add contacts to this campaign.
            </SheetDescription>
          </SheetHeader>
          <div className="min-h-0 min-w-0 flex-1 space-y-5 overflow-x-hidden overflow-y-auto px-6 py-6">

          <div className="grid grid-cols-2 gap-2" role="group" aria-label="Recipient method">
            <Button
              type="button"
              variant={recipientsMode === 'groups' ? 'default' : 'outline'}
              aria-pressed={recipientsMode === 'groups'}
              disabled={isSending}
              onClick={() => setRecipientsMode('groups')}
            >
              Upload CSV
            </Button>
            <Button
              type="button"
              variant={recipientsMode === 'numbers' ? 'default' : 'outline'}
              aria-pressed={recipientsMode === 'numbers'}
              disabled={isSending}
              onClick={() => setRecipientsMode('numbers')}
            >
              Phone numbers
            </Button>
          </div>

          {recipientsMode === 'groups' ? (
            <div className="space-y-4">
              <details className="rounded-lg bg-muted/40 px-3 py-2 text-sm text-muted-foreground">
                <summary className="cursor-pointer font-medium text-foreground/80">
                  CSV format
                </summary>
                <p className="pt-2">
                  Include a required <code className="rounded bg-background px-1">phone</code> column with country codes.
                  Optional columns: <code className="rounded bg-background px-1">name</code> and template variables.
                </p>
              </details>

              <div className="flex items-center justify-between gap-3 rounded-xl border border-dashed border-border/70 bg-muted/15 p-4">
                <Input
                  ref={csvFileRef}
                  id="campaign-csv"
                  className="sr-only"
                  type="file"
                  accept=".csv,text/csv"
                  aria-label="Upload a CSV recipient list"
                  onChange={(event) => void handleCsvPreview(event.target.files?.[0] ?? null)}
                  disabled={isSending || isSavingCsv}
                />
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Upload className="size-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {csvFile?.name ?? 'Choose a CSV file'}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {csvPreview
                        ? `${csvPreview.validCount} valid · ${csvPreview.invalidCount} invalid`
                        : 'Upload contacts with a phone column'}
                    </p>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isSending || isSavingCsv}
                  onClick={() => csvFileRef.current?.click()}
                >
                  {csvFile ? 'Change file' : 'Browse'}
                </Button>
              </div>

              {csvFile ? (
                <div className="space-y-2">
                  <Label htmlFor="campaign-group-name">Group name (optional)</Label>
                  <Input
                    id="campaign-group-name"
                    value={csvName}
                    onChange={(event) => setCsvName(event.target.value)}
                    placeholder="Use the file name"
                    disabled={isSending || isSavingCsv || !!csvSavedGroupId}
                  />
                </div>
              ) : null}
              {csvError ? (
                <p role="alert" className="text-sm text-destructive">{csvError}</p>
              ) : null}
              {csvFile ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-muted-foreground">
                    Valid contacts in this file will be included in the campaign.
                  </p>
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
                </div>
              ) : null}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="campaign-recipients" className="text-sm font-medium">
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
                onChange={(event) => {
                  setRecipientsRaw(event.target.value);
                  setPhoneGroupError(null);
                }}
                disabled={isSending}
              />
              <p className="text-xs text-muted-foreground">
                Enter one number per line with its country code. Maximum {MAX_RECIPIENTS} numbers.
              </p>
              <div className="space-y-3 rounded-xl border border-border/70 bg-muted/15 p-4">
                <div>
                  <p className="text-sm font-semibold">Save these numbers as a group</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    The saved group will be added to this campaign and available next time.
                  </p>
                </div>
                <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
                  <Input
                    className="min-w-0 flex-1"
                    value={phoneGroupName}
                    onChange={(event) => {
                      setPhoneGroupName(event.target.value);
                      setPhoneGroupError(null);
                    }}
                    placeholder="Group name"
                    aria-label="Phone number group name"
                    disabled={isSavingPhoneGroup || isSending}
                  />
                  <Button
                    type="button"
                    className="w-full shrink-0 sm:w-auto"
                    disabled={isSavingPhoneGroup || isSending}
                    onClick={() => void savePhoneNumbersAsGroup()}
                  >
                    {isSavingPhoneGroup ? (
                      <Loader2 className="size-4 animate-spin" />
                    ) : (
                      <Users className="size-4" />
                    )}
                    Save as group
                  </Button>
                </div>
                {phoneGroupError ? (
                  <p role="alert" className="text-sm text-destructive">{phoneGroupError}</p>
                ) : null}
              </div>
            </div>
          )}

          </div>
          <div className="mt-auto flex w-full min-w-0 flex-col-reverse gap-2 border-t border-border/60 px-4 py-4 sm:flex-row sm:justify-end sm:px-6">
            <Button
              type="button"
              variant="outline"
              className="w-full min-w-0 sm:w-auto"
              onClick={() => setShowRecipientOptions(false)}
            >
              Close
            </Button>
            <Button
              type="button"
              className="w-full min-w-0 sm:w-auto"
              onClick={() => setShowRecipientOptions(false)}
            >
              Add to campaign
            </Button>
          </div>
        </SheetContent>
      </Sheet>
      <Dialog
        open={viewingGroupId !== null}
        onOpenChange={(open) => {
          if (!open) setViewingGroupId(null);
        }}
      >
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {groupDetailQuery.data?.name ?? 'Contact group numbers'}
            </DialogTitle>
            <DialogDescription>
              View the phone numbers saved in this recipient group.
            </DialogDescription>
          </DialogHeader>
          {groupDetailQuery.isLoading ? (
            <Skeleton className="h-40 rounded-lg" />
          ) : groupDetailQuery.isError ? (
            <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
              {getApiErrorMessage(groupDetailQuery.error, 'Could not load contact group numbers.')}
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
