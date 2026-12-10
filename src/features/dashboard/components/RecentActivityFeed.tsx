import { Link } from 'react-router-dom';
import { ArrowRight, Bell, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/shared/EmptyState';
import { InlineError } from '@/components/shared/InlineError';
import { MessageStatusPill } from '@/components/shared/MessageStatusPill';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { RecentActivityItemDto } from '@/features/dashboard/types';

type RecentActivityFeedProps = {
  items: RecentActivityItemDto[] | undefined;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  onRetry: () => void;
};

function ActivityRow({ item }: { item: RecentActivityItemDto }) {
  const isMessage = item.type === 'message';
  const label = isMessage
    ? item.metaTemplateName ?? 'Template message'
    : item.eventKey;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border/60 bg-background p-3 transition-colors hover:bg-muted/40 sm:flex-nowrap sm:gap-3.5 sm:p-3.5">
      <div
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-xl',
          isMessage ? 'bg-sky-500/10 text-sky-600 dark:text-sky-400' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
        )}
      >
        {isMessage ? (
          <MessageSquare className="size-3.5" strokeWidth={2.25} />
        ) : (
          <Bell className="size-3.5" strokeWidth={2.25} />
        )}
      </div>

      <div className="min-w-0 flex-1 basis-[calc(100%-3rem)] space-y-1.5 sm:basis-auto">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate text-sm font-semibold text-foreground">{label}</p>
          <Badge variant="outline" className="text-[10px] font-medium uppercase">
            {item.type}
          </Badge>
        </div>
        <p className="truncate text-xs font-medium text-muted-foreground">{item.recipientPhone}</p>
        {item.correlationId ? (
          <p className="truncate font-mono text-[11px] text-muted-foreground">{item.correlationId}</p>
        ) : null}
      </div>

      <div className="flex w-full shrink-0 flex-row items-center justify-between gap-2 sm:w-auto sm:flex-col sm:items-end sm:gap-1.5">
        {isMessage ? (
          <MessageStatusPill status={item.status} />
        ) : (
          <StatusBadge status={item.status} />
        )}
        <span className="text-xs text-muted-foreground">
          {formatDateTime(item.occurredAt)}
        </span>
      </div>
    </div>
  );
}

export function RecentActivityFeed({
  items,
  isLoading,
  isError,
  error,
  onRetry,
}: RecentActivityFeedProps) {
  return (
    <Card className="border-border/70 shadow-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b border-border/60 px-4 py-3">
        <div className="space-y-0.5">
          <CardTitle className="font-display text-base font-semibold tracking-tight text-foreground">
            Recent activity
          </CardTitle>
          <p className="text-xs text-muted-foreground">Latest messages and ingested events</p>
        </div>
        <Button variant="ghost" size="sm" asChild className="h-8 shrink-0 text-foreground">
          <Link to="/messages">
            View all
            <ArrowRight className="ml-1 size-3.5" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="p-4 sm:p-5">
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-24 rounded-xl" />
            ))}
          </div>
        ) : isError ? (
          <InlineError error={error} onRetry={onRetry} />
        ) : items && items.length > 0 ? (
          <div className="space-y-2">
            {items.map((item) => (
              <ActivityRow key={`${item.type}-${item.id}`} item={item} />
            ))}
          </div>
        ) : (
          <EmptyState
            title="No recent activity"
            description="Messages and events will appear here as they are processed."
          />
        )}
      </CardContent>
    </Card>
  );
}
