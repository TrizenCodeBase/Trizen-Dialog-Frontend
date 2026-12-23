import { useState } from 'react';
import { ChevronLeft, ChevronRight, ExternalLink, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { OpenStreetMapLead } from '@/features/lead-finder/types';

const PAGE_SIZE = 25;

function DetailField({ label, value, href }: { label: string; value: string; href?: string }) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className="break-words text-sm">
        {value ? (
          href ? (
            <a className="text-primary underline-offset-4 hover:underline" href={href} target="_blank" rel="noreferrer">
              {value}
              <ExternalLink className="ml-1 inline size-3" aria-hidden />
            </a>
          ) : (
            value
          )
        ) : (
          <span className="text-muted-foreground">Not listed in OpenStreetMap</span>
        )}
      </dd>
    </div>
  );
}

export function LeadResultsTable({
  leads,
  city,
  area,
}: {
  leads: OpenStreetMapLead[];
  city: string;
  area: string;
}) {
  const [selectedLead, setSelectedLead] = useState<OpenStreetMapLead | null>(null);
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(leads.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const firstResultIndex = (currentPage - 1) * PAGE_SIZE;
  const visibleLeads = leads.slice(firstResultIndex, firstResultIndex + PAGE_SIZE);

  return (
    <>
      <div className="w-full overflow-x-auto">
        <Table>
          <TableHeader className="bg-muted/95">
            <TableRow>
              <TableHead className="min-w-52">Business</TableHead>
              <TableHead className="w-32">Details</TableHead>
              <TableHead className="min-w-40">Industry</TableHead>
              <TableHead className="min-w-56">Address</TableHead>
              <TableHead className="min-w-36">Phone</TableHead>
              <TableHead className="min-w-48">Email</TableHead>
              <TableHead className="min-w-48">Website</TableHead>
              <TableHead className="w-24">Map record</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleLeads.map((lead) => (
              <TableRow key={lead.id}>
                <TableCell className="font-medium">{lead.name}</TableCell>
                <TableCell>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={`View details for ${lead.name}`}
                    onClick={() => setSelectedLead(lead)}
                  >
                    <Eye />
                    Details
                  </Button>
                </TableCell>
                <TableCell>{lead.industry}</TableCell>
                <TableCell>{lead.address || <span className="text-muted-foreground">—</span>}</TableCell>
                <TableCell>{lead.phone || <span className="text-muted-foreground">—</span>}</TableCell>
                <TableCell>{lead.email || <span className="text-muted-foreground">—</span>}</TableCell>
                <TableCell>
                  {lead.website ? (
                    <a
                      className="inline-flex max-w-48 items-center gap-1 truncate text-primary hover:underline"
                      href={lead.website}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {new URL(lead.website).hostname}
                      <ExternalLink className="size-3 shrink-0" aria-hidden />
                    </a>
                  ) : (
                    <span className="text-muted-foreground">—</span>
                  )}
                </TableCell>
                <TableCell>
                  <a
                    className="text-primary hover:underline"
                    href={lead.osmUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View in OSM
                  </a>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-col gap-3 border-t border-border/60 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          Showing {firstResultIndex + 1}–{Math.min(firstResultIndex + PAGE_SIZE, leads.length)} of{' '}
          {leads.length} businesses · Page {currentPage} of {pageCount}
        </p>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
            aria-label="Previous results page"
          >
            <ChevronLeft />
            Previous
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={currentPage === pageCount}
            onClick={() => setPage(currentPage + 1)}
            aria-label="Next results page"
          >
            Next
            <ChevronRight />
          </Button>
        </div>
      </div>

      <Dialog
        open={selectedLead !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedLead(null);
        }}
      >
        <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
          {selectedLead ? (
            <>
              <DialogHeader>
                <DialogTitle>{selectedLead.name}</DialogTitle>
                <DialogDescription>
                  {selectedLead.industry} · Business details currently available in OpenStreetMap.
                </DialogDescription>
              </DialogHeader>
              <dl className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2">
                <DetailField label="City" value={city} />
                <DetailField label="City sector" value={area || 'All areas'} />
                <DetailField label="Address" value={selectedLead.address} />
                <DetailField
                  label="Contact number"
                  value={selectedLead.phone}
                  href={selectedLead.phone ? `tel:${selectedLead.phone}` : undefined}
                />
                <DetailField
                  label="Business email"
                  value={selectedLead.email}
                  href={selectedLead.email ? `mailto:${selectedLead.email}` : undefined}
                />
                <DetailField
                  label="Website"
                  value={selectedLead.website}
                  href={selectedLead.website || undefined}
                />
                <DetailField
                  label="Instagram profile"
                  value={selectedLead.instagram}
                  href={selectedLead.instagram || undefined}
                />
                <DetailField
                  label="Facebook profile"
                  value={selectedLead.facebook}
                  href={selectedLead.facebook || undefined}
                />
                <DetailField label="Opening hours" value={selectedLead.openingHours} />
                <DetailField label="Social media activity" value="Not available in OpenStreetMap" />
                <DetailField label="Suggested package" value="Needs manual qualification" />
                <DetailField
                  label="Coordinates"
                  value={
                    selectedLead.latitude !== null && selectedLead.longitude !== null
                      ? `${selectedLead.latitude}, ${selectedLead.longitude}`
                      : ''
                  }
                />
                <DetailField label="OpenStreetMap type" value={selectedLead.osmType} />
                <DetailField
                  label="OpenStreetMap ID"
                  value={String(selectedLead.osmId)}
                  href={selectedLead.osmUrl}
                />
                <DetailField label="Source attribution" value="© OpenStreetMap contributors" />
                <DetailField
                  label="Data license"
                  value="ODbL 1.0"
                  href="https://www.openstreetmap.org/copyright"
                />
              </dl>
              <p className="text-xs text-muted-foreground">
                Data ©{' '}
                <a
                  className="text-primary underline-offset-4 hover:underline"
                  href="https://www.openstreetmap.org/copyright"
                  target="_blank"
                  rel="noreferrer"
                >
                  OpenStreetMap contributors
                </a>{' '}
                · ODbL 1.0.
              </p>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
