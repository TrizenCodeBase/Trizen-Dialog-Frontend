import { useEffect, useState } from 'react';
import { isAxiosError } from 'axios';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { InlineError } from '@/components/shared/InlineError';
import { ListPageShell } from '@/components/shared/ListPageLayout';
import { Skeleton } from '@/components/ui/skeleton';
import { useWhatsAppAccounts } from '@/hooks/use-whatsapp-accounts';
import { useAuth } from '@/features/auth/context/AuthProvider';
import { TemplateCreateForm } from '@/features/templates/components/TemplateCreateForm';
import { TemplateFormPageHeader } from '@/features/templates/components/TemplateFormPageHeader';
import { useCreateTemplate } from '@/features/templates/hooks/useCreateTemplate';
import { toCreateTemplateRequest, type TemplateCreateFormValues } from '@/features/templates/schemas';
import type { ApiErrorBody } from '@/types/api';
import { canSyncTemplates } from '@/lib/permissions';

function getSubmitErrorDetails(error: unknown): Record<string, unknown> | null {
  if (!isAxiosError<ApiErrorBody>(error)) return null;
  const details = error.response?.data?.details;
  return details && typeof details === 'object' && !Array.isArray(details) ? details : null;
}

export function CreateTemplatePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const createMutation = useCreateTemplate();
  const { defaultAccountId, connectedAccounts, isLoading, isError, error } = useWhatsAppAccounts();
  const locationState = location.state as
    | { initialValues?: Partial<TemplateCreateFormValues>; whatsAppAccountId?: string }
    | null;
  const [selectedAccountId, setSelectedAccountId] = useState<string | undefined>(
    locationState?.whatsAppAccountId,
  );
  const [submitError, setSubmitError] = useState<unknown>(null);

  const wizardInitialValues = locationState?.initialValues;

  const canCreate = canSyncTemplates(user);
  const activeAccountId = selectedAccountId ?? defaultAccountId;
  const submitErrorDetails = getSubmitErrorDetails(submitError);

  useEffect(() => {
    if (selectedAccountId && connectedAccounts.some((account) => account.id === selectedAccountId)) {
      return;
    }
    if (defaultAccountId) {
      setSelectedAccountId(defaultAccountId);
    }
  }, [connectedAccounts, defaultAccountId, selectedAccountId]);

  if (!canCreate) {
    return <Navigate to="/templates" replace />;
  }

  const handleSubmit = async (values: TemplateCreateFormValues) => {
    if (!activeAccountId) return;
    setSubmitError(null);
    try {
      await createMutation.mutateAsync(toCreateTemplateRequest(values, activeAccountId));
      navigate('/templates', { state: { whatsAppAccountId: activeAccountId } });
    } catch (error) {
      setSubmitError(error);
    }
  };

  return (
    <ListPageShell>
      <TemplateFormPageHeader
        mode="create"
        connectedAccounts={connectedAccounts}
        selectedAccountId={activeAccountId}
        onSelectedAccountIdChange={setSelectedAccountId}
      />

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      ) : isError ? (
        <InlineError error={error} />
      ) : !activeAccountId || !connectedAccounts.length ? (
        <Card className="border-dashed shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <p className="text-sm font-medium text-foreground">
              Connect a WhatsApp Business account before creating templates.
            </p>
            <p className="text-sm text-muted-foreground">
              Templates are submitted to Meta through your connected WABA.
            </p>
            <Button asChild variant="outline">
              <Link to="/whatsapp">Go to WhatsApp setup</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {submitError ? (
            <div className="space-y-2">
              <InlineError error={submitError} />
              {submitErrorDetails ? (
                <pre className="max-h-48 overflow-auto rounded-lg border border-border/70 bg-muted/30 p-3 text-xs">
                  {JSON.stringify(submitErrorDetails, null, 2)}
                </pre>
              ) : null}
            </div>
          ) : null}
          <TemplateCreateForm
            whatsAppAccountId={activeAccountId}
            onSubmit={handleSubmit}
            isSubmitting={createMutation.isPending}
            onCancel={() => navigate('/templates', { state: { whatsAppAccountId: activeAccountId } })}
            initialValues={wizardInitialValues}
          />
        </>
      )}
    </ListPageShell>
  );
}
