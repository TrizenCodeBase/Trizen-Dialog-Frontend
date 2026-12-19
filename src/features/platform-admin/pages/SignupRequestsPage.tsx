import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { EmptyState } from '@/components/shared/EmptyState';
import { ListPageShell, TablePanel } from '@/components/shared/ListPageLayout';
import { QueryErrorPanel } from '@/components/shared/QueryErrorPanel';
import { TablePagination } from '@/components/shared/TablePagination';
import { TableSkeleton } from '@/components/shared/TableSkeleton';
import { useTableParams } from '@/hooks/use-table-params';
import { ApproveSignupRequestDialog } from '@/features/platform-admin/components/ApproveSignupRequestDialog';
import { PlatformPageHeader } from '@/features/platform-admin/components/PlatformPageHeader';
import { listSignupRequests } from '@/features/platform-admin/api/signupRequests';
import { platformSignupRequestKeys } from '@/features/platform-admin/queryKeys';
import type { SignupRequest } from '@/features/platform-admin/types';
import { formatDate } from '@/lib/format';

export function SignupRequestsPage() {
  const { params, setParams } = useTableParams({});
  const [selectedRequest, setSelectedRequest] = useState<SignupRequest | null>(null);
  const queryParams = { page: params.page, limit: params.limit };
  const requestsQuery = useQuery({
    queryKey: platformSignupRequestKeys.list(queryParams),
    queryFn: () => listSignupRequests(queryParams),
  });
  const total = requestsQuery.data?.meta.total;

  return (
    <ListPageShell className="space-y-6">
      <PlatformPageHeader
        title="Access requests"
        description={
          total === undefined
            ? 'Review new workspace requests from prospective clients.'
            : `${total} pending request${total === 1 ? '' : 's'}`
        }
      />

      {requestsQuery.isLoading ? (
        <TableSkeleton columns={4} />
      ) : requestsQuery.isError ? (
        <QueryErrorPanel error={requestsQuery.error} onRetry={() => void requestsQuery.refetch()} />
      ) : requestsQuery.data && requestsQuery.data.items.length > 0 ? (
        <div className="space-y-4">
          <TablePanel className="border-border/80 shadow-none">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="pl-5">Contact</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead className="hidden sm:table-cell">Requested</TableHead>
                  <TableHead className="pr-5 text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {requestsQuery.data.items.map((request) => (
                  <TableRow key={request.id}>
                    <TableCell className="pl-5">
                      <p className="font-medium">{request.fullName}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Mail className="size-3" aria-hidden="true" />
                        {request.email}
                      </p>
                    </TableCell>
                    <TableCell>{request.companyName}</TableCell>
                    <TableCell className="hidden sm:table-cell text-muted-foreground">
                      {formatDate(request.createdAt)}
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      <Button size="sm" onClick={() => setSelectedRequest(request)}>
                        <Check className="mr-2 size-4" aria-hidden="true" />
                        Review & approve
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TablePanel>
          <TablePagination
            page={requestsQuery.data.meta.page}
            totalPages={requestsQuery.data.meta.totalPages}
            total={requestsQuery.data.meta.total}
            onPageChange={(page) => setParams({ page })}
          />
        </div>
      ) : (
        <EmptyState
          title="No pending requests"
          description="New account access requests submitted on the website will appear here."
        />
      )}

      <ApproveSignupRequestDialog
        request={selectedRequest}
        onOpenChange={(open) => {
          if (!open) setSelectedRequest(null);
        }}
      />
    </ListPageShell>
  );
}
