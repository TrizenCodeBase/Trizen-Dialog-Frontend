import { BarChart3 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { PeriodSelector } from '@/features/dashboard/components/PeriodSelector';
import type { DashboardPeriod } from '@/features/dashboard/types';

const PERIOD_SUMMARY: Record<DashboardPeriod, string> = {
  '7d': 'Last 7 days',
  '30d': 'Last 30 days',
  '90d': 'Last 90 days',
};

type OverviewPageHeaderProps = {
  period: DashboardPeriod;
  onPeriodChange: (period: DashboardPeriod) => void;
  periodStart?: string;
};

export function OverviewPageHeader({
  period,
  onPeriodChange,
  periodStart,
}: OverviewPageHeaderProps) {
  return (
    <Card className="overflow-hidden border-border/70 bg-gradient-to-r from-card via-card to-primary/[0.04] shadow-none">
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <BarChart3 className="size-5" strokeWidth={2.25} />
          </div>
          <div className="min-w-0 space-y-1">
            <h2 className="text-base font-semibold tracking-tight text-foreground">
              Performance summary
            </h2>
            <p className="text-sm text-muted-foreground">
              {PERIOD_SUMMARY[period]}
              {periodStart
                ? ` · since ${new Date(periodStart).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}`
                : ''}
            </p>
          </div>
        </div>
        <div className="flex justify-start sm:justify-end">
          <PeriodSelector value={period} onChange={onPeriodChange} />
        </div>
      </CardContent>
    </Card>
  );
}
