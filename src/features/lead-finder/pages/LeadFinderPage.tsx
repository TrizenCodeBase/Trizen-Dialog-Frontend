import { useState } from 'react';
import { Download, MapPinned } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/shared/EmptyState';
import { InlineError } from '@/components/shared/InlineError';
import { ListPageShell } from '@/components/shared/ListPageLayout';
import { Skeleton } from '@/components/ui/skeleton';
import { downloadLeadsCsv } from '@/features/lead-finder/api/csv';
import { LeadFinderFilters } from '@/features/lead-finder/components/LeadFinderFilters';
import { LeadResultsTable } from '@/features/lead-finder/components/LeadResultsTable';
import {
  DEFAULT_LEAD_CITY,
  DEFAULT_LEAD_LIMIT,
  MAX_LEAD_LIMIT,
  type LeadSearchFilters,
} from '@/features/lead-finder/constants';
import { useLeadSearch } from '@/features/lead-finder/hooks/useLeadSearch';

function readFilters(params: URLSearchParams): LeadSearchFilters {
  const parsedLimit = Number(params.get('limit'));
  const limit =
    Number.isInteger(parsedLimit) && parsedLimit >= 1 && parsedLimit <= MAX_LEAD_LIMIT
      ? parsedLimit
      : DEFAULT_LEAD_LIMIT;

  return {
    city:
      params.get('city') === 'hyderabad'
        ? DEFAULT_LEAD_CITY
        : params.get('city')?.trim() || DEFAULT_LEAD_CITY,
    area: params.get('area') === 'all' ? '' : params.get('area')?.trim() || '',
    industry: params.get('industry') === 'all' ? '' : params.get('industry')?.trim() || '',
    limit,
  };
}

function filenamePart(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
}

export function LeadFinderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = readFilters(searchParams);
  const hasSearched = searchParams.get('run') === '1';
  const query = useLeadSearch(hasSearched ? filters : null);
  const [pendingFilters, setPendingFilters] = useState<LeadSearchFilters | null>(null);
  const selectedFilters = pendingFilters ?? filters;
  const leads = query.data ?? [];
  const contactCoverage = leads.reduce(
    (counts, lead) => {
      if (lead.phone) counts.phone += 1;
      if (lead.email) counts.email += 1;
      if (lead.website) counts.website += 1;
      if (lead.instagram) counts.instagram += 1;
      if (lead.facebook) counts.facebook += 1;
      return counts;
    },
    { phone: 0, email: 0, website: 0, instagram: 0, facebook: 0 },
  );

  function updateFilters(value: LeadSearchFilters) {
    setPendingFilters(value);
  }

  function runSearch() {
    const next = new URLSearchParams(searchParams);
    next.set('city', selectedFilters.city.trim());
    if (selectedFilters.area.trim()) next.set('area', selectedFilters.area.trim());
    else next.delete('area');
    if (selectedFilters.industry.trim()) next.set('industry', selectedFilters.industry.trim());
    else next.delete('industry');
    next.set('limit', String(selectedFilters.limit));
    next.set('run', '1');
    setSearchParams(next);
    setPendingFilters(null);
  }

  function exportLeads() {
    const areaSlug = filenamePart(filters.area || 'all-areas');
    const industrySlug = filenamePart(filters.industry || 'all-industries');
    const citySlug = filenamePart(filters.city);
    downloadLeadsCsv(
      leads,
      filters.city,
      filters.area,
      `trizen-osm-leads-${citySlug}-${areaSlug}-${industrySlug}.csv`,
    );
  }

  const isPending = pendingFilters !== null;

  return (
    <ListPageShell className="space-y-5">
      <header className="flex items-center gap-3">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <MapPinned className="size-5" aria-hidden />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">OpenStreetMap lead finder</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Find and export named businesses for the city, area, and industries you enter.
          </p>
        </div>
      </header>

      <Card className="border-border/70 shadow-none">
        <CardHeader className="pb-4">
          <CardTitle className="text-base">Search businesses</CardTitle>
          <CardDescription>
            Search OpenStreetMap and set how many rows to return, up to{' '}
            {MAX_LEAD_LIMIT.toLocaleString()}.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LeadFinderFilters
            value={selectedFilters}
            onChange={updateFilters}
            onSearch={runSearch}
            isSearching={query.isFetching}
          />
          <p className="mt-3 text-xs text-muted-foreground">
            Area searches use the matching OpenStreetMap place boundary or bounding box. Results may
            be fewer than your requested maximum.
          </p>
        </CardContent>
      </Card>

      <div className="rounded-lg border border-border/70 bg-muted/20 px-4 py-3 text-sm text-muted-foreground">
        <p>
          Data ©{' '}
          <a
            className="font-medium text-primary underline-offset-4 hover:underline"
            href="https://www.openstreetmap.org/copyright"
            target="_blank"
            rel="noreferrer"
          >
            OpenStreetMap contributors
          </a>{' '}
          under ODbL 1.0. Keep attribution with exports; review share-alike terms before
          redistributing the database. Community data may be incomplete. Social activity and
          package fit are not provided and need manual qualification.
        </p>
      </div>

      {query.isFetching ? (
        <Card>
          <CardContent className="space-y-3 p-5">
            <Skeleton className="h-5 w-56" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <p className="text-sm text-muted-foreground" role="status">
              Searching OpenStreetMap…
            </p>
          </CardContent>
        </Card>
      ) : null}

      {query.isError ? <InlineError error={query.error} onRetry={() => void query.refetch()} /> : null}

      {query.isSuccess && leads.length === 0 ? (
        <EmptyState
          title="No named businesses found"
          description="Try a nearby area or another supported industry. OpenStreetMap coverage varies by location."
        />
      ) : null}

      {query.isSuccess && leads.length > 0 ? (
        <Card className="overflow-hidden border-border/70 shadow-none">
          <CardHeader className="flex flex-col gap-3 border-b border-border/60 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <CardTitle className="text-base">{leads.length} businesses found</CardTitle>
              <CardDescription>
                {filters.area || `All areas in ${filters.city}`} ·{' '}
                {filters.industry || 'All supported industries'} · requested up to {filters.limit}{' '}
                rows.
              </CardDescription>
              <p className="text-xs text-muted-foreground">
                OpenStreetMap contact tags found: phone {contactCoverage.phone}/{leads.length},
                email {contactCoverage.email}/{leads.length}, website {contactCoverage.website}/
                {leads.length}, Instagram {contactCoverage.instagram}/{leads.length}, Facebook{' '}
                {contactCoverage.facebook}/{leads.length}. Missing tags are not available in the
                OSM records.
              </p>
            </div>
            <Button type="button" variant="outline" onClick={exportLeads}>
              <Download />
              Export CSV
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <LeadResultsTable
              key={`${filters.city}|${filters.area}|${filters.industry}|${filters.limit}`}
              leads={leads}
              city={filters.city}
              area={filters.area}
            />
          </CardContent>
        </Card>
      ) : null}

      {isPending && hasSearched && !query.isFetching ? (
        <p className="text-sm text-muted-foreground">Apply the changed filters to run a new search.</p>
      ) : null}
    </ListPageShell>
  );
}
