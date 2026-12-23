import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { ArrowDownToLine, ArrowLeft, ChevronLeft, ChevronRight, Square } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/EmptyState';
import { ListPageShell } from '@/components/shared/ListPageLayout';
import { QueryErrorPanel } from '@/components/shared/QueryErrorPanel';
import { TableSkeleton } from '@/components/shared/TableSkeleton';
import {
  CampaignStatusBadge,
  RecipientStatusBadge,
} from '@/features/campaigns/components/CampaignStatusBadge';
import {
  getAllCampaignResponses,
  getCampaign,
  listCampaignReplyMappings,
  listCampaignResponses,
  saveCampaignReplyMapping,
  stopCampaign,
} from '@/features/campaigns/api/campaignsApi';
import { formatCampaignTime } from '@/features/campaigns/formatCampaign';
import { campaignKeys } from '@/features/campaigns/queryKeys';
import { formatDisplayPhone } from '@/features/inbox/formatPhone';
import { getResponseCategoryLabel } from '@/features/campaigns/responseCategory';
import type { CampaignResponseCategory } from '@/features/campaigns/types';

const responseCategories: CampaignResponseCategory[] = [
  'INTERESTED',
  'NOT_INTERESTED',
  'CONTACT_REQUESTED',
  'PRICING_INQUIRY',
  'GENERAL_REPLY',
  'UNCLASSIFIED',
];

function csvCell(value: string): string {
  const safe = /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function CampaignHistoryDetailPage() {
  const { campaignId = '' } = useParams();
  const queryClient = useQueryClient();
  const [responseCategory, setResponseCategory] = useState<CampaignResponseCategory | ''>('');
  const [phoneSearch, setPhoneSearch] = useState('');
  const [responsePage, setResponsePage] = useState(1);
  const [isExporting, setIsExporting] = useState(false);
  const [exportFailed, setExportFailed] = useState(false);
  const [mappingPayload, setMappingPayload] = useState('');
  const [mappingCategory, setMappingCategory] = useState<CampaignResponseCategory>('INTERESTED');
  const [mappingReplyText, setMappingReplyText] = useState('');
  const [mappingSaved, setMappingSaved] = useState(false);
  const [mappingFailed, setMappingFailed] = useState(false);
  const detailQuery = useQuery({
    queryKey: campaignKeys.detail(campaignId),
    queryFn: () => getCampaign(campaignId),
    enabled: !!campaignId,
    refetchInterval: (query) => {
      const recipients = query.state.data?.recipients ?? [];
      const pending = recipients.some(
        (row) => row.status === 'queued' || row.status === 'sending' || row.status === 'pending',
      );
      return pending ? 4000 : false;
    },
  });
  const responsesQuery = useQuery({
    queryKey: ['campaign-responses', campaignId, responsePage, responseCategory, phoneSearch],
    queryFn: () =>
      listCampaignResponses(campaignId, {
        page: responsePage,
        limit: 25,
        ...(responseCategory ? { category: responseCategory } : {}),
        ...(phoneSearch.trim() ? { phone: phoneSearch.trim() } : {}),
      }),
    enabled: !!campaignId,
  });
  const mappingsQuery = useQuery({
    queryKey: ['campaign-reply-mappings', campaignId],
    queryFn: () => listCampaignReplyMappings(campaignId),
    enabled: !!campaignId,
  });

  if (detailQuery.isError) {
    return (
      <QueryErrorPanel
        title="Could not load campaign"
        error={detailQuery.error}
        onRetry={() => void detailQuery.refetch()}
      />
    );
  }

  if (detailQuery.isLoading || !detailQuery.data) {
    return (
      <ListPageShell>
        <TableSkeleton columns={2} rows={8} />
      </ListPageShell>
    );
  }

  const campaign = detailQuery.data;
  const recipients = campaign.recipients ?? [];
  const title =
    campaign.name && campaign.name !== campaign.templateName
      ? campaign.name
      : campaign.templateName;
  const responseData = responsesQuery.data;

  async function exportResponses() {
    setIsExporting(true);
    setExportFailed(false);
    try {
      const rows = await getAllCampaignResponses(campaign.id);
      const csv = [
        ['Phone', 'Contact name', 'Category', 'Reply type', 'Payload', 'Reply', 'Received at']
          .map(csvCell)
          .join(','),
        ...rows.map((row) =>
          [
            row.phone,
            row.contactName ?? '',
            getResponseCategoryLabel(row.category),
            row.replyType ?? '',
            row.replyPayload ?? '',
            row.replyText ?? '',
            row.receivedAt,
          ]
            .map(csvCell)
            .join(','),
        ),
      ].join('\r\n');
      const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `campaign-${campaign.id}-responses.csv`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setExportFailed(true);
    } finally {
      setIsExporting(false);
    }
  }

  async function saveMapping(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMappingSaved(false);
    setMappingFailed(false);
    try {
      await saveCampaignReplyMapping(campaign.id, {
        payload: mappingPayload.trim(),
        category: mappingCategory,
        replyText: mappingReplyText.trim() || null,
      });
      setMappingPayload('');
      setMappingReplyText('');
      setMappingSaved(true);
      await queryClient.invalidateQueries({ queryKey: ['campaign-reply-mappings', campaign.id] });
    } catch {
      setMappingFailed(true);
    }
  }

  return (
    <ListPageShell>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm" className="-ml-2">
          <Link to="/campaigns/history">
            <ArrowLeft className="mr-1.5 size-4" />
            History
          </Link>
        </Button>
        <div className="flex gap-2">
          {campaignId && (detailQuery.data?.status === 'sending') ? (
            <Button
              variant="destructive"
              size="sm"
              onClick={async () => {
                await stopCampaign(campaignId);
                await queryClient.invalidateQueries({ queryKey: campaignKeys.detail(campaignId) });
              }}
            >
              <Square className="mr-1.5 size-3.5 fill-current" />
              Stop campaign
            </Button>
          ) : null}
          <Button asChild size="sm">
            <Link to="/campaigns">New campaign</Link>
          </Button>
        </div>
      </div>

      <Card className="border-border/70 shadow-none">
        <CardContent className="p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-semibold tracking-tight">{title}</h2>
                <CampaignStatusBadge status={campaign.status} />
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatCampaignTime(campaign.createdAt)}
                {campaign.language ? ` · ${campaign.language}` : ''}
              </p>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2">
            <Stat label="Sent" value={campaign.sentCount} />
            <Stat label="Queued" value={campaign.queuedCount} />
            <Stat label="Failed" value={campaign.failedCount} />
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/70 shadow-none">
        <CardContent className="p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-semibold">Customer responses</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Unique recipients are counted by their latest campaign response.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void exportResponses()}
              disabled={isExporting}
            >
              <ArrowDownToLine className="mr-1.5 size-4" />
              {isExporting ? 'Preparing…' : 'Export CSV'}
            </Button>
          </div>
          {exportFailed ? (
            <p className="mt-2 text-xs text-destructive">Could not export responses. Please retry.</p>
          ) : null}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Stat label="Customers replied" value={responseData?.analytics.totalCustomersReplied ?? 0} />
            <Stat label="Incoming messages" value={responseData?.analytics.totalIncomingMessages ?? 0} />
            <Stat label="Interested" value={responseData?.analytics.interestedCustomers ?? 0} />
            <Stat label="Not interested" value={responseData?.analytics.notInterestedCustomers ?? 0} />
            <Stat label="Follow-up requested" value={responseData?.analytics.followUpRequested ?? 0} />
            <Stat
              label="Response rate"
              value={
                responseData?.analytics.responseRate == null
                  ? 'N/A'
                  : `${responseData.analytics.responseRate}%`
              }
            />
            <Stat label="Delivered recipients" value={responseData?.analytics.deliveredRecipients ?? 0} />
          </div>
          {responseData?.analytics.latestResponse ? (
            <p className="mt-3 text-xs text-muted-foreground">
              Latest reply: {formatDisplayPhone(responseData.analytics.latestResponse.phone)} ·{' '}
              {getResponseCategoryLabel(responseData.analytics.latestResponse.category)} ·{' '}
              {formatCampaignTime(responseData.analytics.latestResponse.receivedAt)}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card className="border-border/70 shadow-none">
        <CardContent className="p-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-4 py-3">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Response history
            </p>
            <select
              aria-label="Filter campaign responses"
              className="h-8 rounded-md border border-input bg-background px-2 text-xs"
              value={responseCategory}
              onChange={(event) => {
                setResponseCategory(event.target.value as CampaignResponseCategory | '');
                setResponsePage(1);
              }}
            >
              <option value="">All categories</option>
              {responseCategories.map((category) => (
                <option key={category} value={category}>
                  {getResponseCategoryLabel(category)}
                </option>
              ))}
            </select>
            <input
              aria-label="Filter responses by phone"
              className="h-8 w-40 rounded-md border border-input bg-background px-2 text-xs"
              placeholder="Filter by phone"
              value={phoneSearch}
              onChange={(event) => {
                setPhoneSearch(event.target.value);
                setResponsePage(1);
              }}
            />
          </div>
          {responsesQuery.isError ? (
            <div className="p-4 text-sm text-destructive">Could not load campaign responses.</div>
          ) : responseData?.items.length ? (
            <ul className="divide-y divide-border/60">
              {responseData.items.map((row) => (
                <li key={row.id} className="flex flex-wrap items-start justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {row.contactName ? `${row.contactName} · ` : ''}
                      {formatDisplayPhone(row.phone)}
                    </p>
                    <p className="mt-1 whitespace-pre-wrap break-words text-sm text-muted-foreground">
                      {row.replyText || '[No text content]'}
                    </p>
                    {row.replyPayload ? (
                      <p className="mt-1 text-xs text-muted-foreground">Button payload: {row.replyPayload}</p>
                    ) : null}
                  </div>
                  <div className="shrink-0 text-right">
                    <span className="rounded-full bg-primary/10 px-2 py-1 text-[11px] font-medium text-primary">
                      {getResponseCategoryLabel(row.category)}
                    </span>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatCampaignTime(row.receivedAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-6 text-center text-sm text-muted-foreground">
              {responsesQuery.isLoading ? 'Loading responses…' : 'No responses found.'}
            </div>
          )}
          {responseData && responseData.total > responseData.limit ? (
            <div className="flex items-center justify-between border-t border-border/60 px-4 py-2">
              <span className="text-xs text-muted-foreground">
                Page {responseData.page} of {Math.ceil(responseData.total / responseData.limit)}
              </span>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Previous response page"
                  disabled={responsePage <= 1}
                  onClick={() => setResponsePage((page) => page - 1)}
                >
                  <ChevronLeft className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Next response page"
                  disabled={responsePage >= Math.ceil(responseData.total / responseData.limit)}
                  onClick={() => setResponsePage((page) => page + 1)}
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card className="border-border/70 shadow-none">
        <CardContent className="p-4 sm:p-5">
          <h3 className="text-sm font-semibold">Quick-reply mappings</h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Map a template button payload to a response category. Matching payloads are authoritative.
          </p>
          {mappingsQuery.data?.length ? (
            <div className="mt-3 flex flex-wrap gap-2">
              {mappingsQuery.data.map((mapping) => (
                <button
                  key={mapping.payload}
                  type="button"
                  className="rounded-full border border-border px-3 py-1 text-xs hover:bg-muted"
                  onClick={() => {
                    setMappingPayload(mapping.payload);
                    setMappingCategory(mapping.category);
                    setMappingReplyText(mapping.replyText ?? '');
                    setMappingSaved(false);
                  }}
                >
                  {mapping.payload} → {getResponseCategoryLabel(mapping.category)}
                </button>
              ))}
            </div>
          ) : null}
          <form className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]" onSubmit={saveMapping}>
            <input
              aria-label="Button payload"
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              placeholder="Button payload"
              value={mappingPayload}
              onChange={(event) => setMappingPayload(event.target.value)}
              required
              maxLength={200}
            />
            <select
              aria-label="Mapped response category"
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              value={mappingCategory}
              onChange={(event) => setMappingCategory(event.target.value as CampaignResponseCategory)}
            >
              {responseCategories.map((category) => (
                <option key={category} value={category}>
                  {getResponseCategoryLabel(category)}
                </option>
              ))}
            </select>
            <input
              aria-label="Button text (optional)"
              className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              placeholder="Button text (optional)"
              value={mappingReplyText}
              onChange={(event) => setMappingReplyText(event.target.value)}
              maxLength={200}
            />
            <Button type="submit" size="sm">Save mapping</Button>
          </form>
          {mappingSaved ? <p className="mt-2 text-xs text-emerald-600">Mapping saved.</p> : null}
          {mappingFailed ? (
            <p className="mt-2 text-xs text-destructive">Could not save mapping. Please retry.</p>
          ) : null}
        </CardContent>
      </Card>

      {recipients.length === 0 ? (
        <EmptyState title="No recipients" description="This campaign has no stored recipient rows." />
      ) : (
        <Card className="border-border/70 shadow-none">
          <CardContent className="p-0">
            <div className="border-b border-border/60 px-4 py-2.5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Recipients
              </p>
            </div>
            <ul className="max-h-[28rem] divide-y divide-border/60 overflow-y-auto">
              {recipients.map((row) => (
                <li
                  key={row.phone}
                  className="flex items-center justify-between gap-3 px-4 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium tabular-nums">
                      {formatDisplayPhone(row.phone)}
                    </p>
                    {row.error ? (
                      <p className="mt-0.5 line-clamp-2 text-xs text-destructive">{row.error}</p>
                    ) : null}
                  </div>
                  <RecipientStatusBadge status={row.status} />
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </ListPageShell>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg border border-border/60 bg-muted/30 px-3 py-2.5">
      <p className="text-[11px] text-muted-foreground">{label}</p>
      <p className="mt-0.5 text-sm font-semibold tabular-nums">{value}</p>
    </div>
  );
}
