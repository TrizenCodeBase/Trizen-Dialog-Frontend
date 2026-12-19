import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useApproveSignupRequest } from '@/features/platform-admin/hooks/useApproveSignupRequest';
import {
  approveSignupRequestFormSchema,
  type ApproveSignupRequestFormValues,
} from '@/features/platform-admin/schemas';
import type { SignupRequest } from '@/features/platform-admin/types';

type ApproveSignupRequestDialogProps = {
  request: SignupRequest | null;
  onOpenChange: (open: boolean) => void;
};

export function ApproveSignupRequestDialog({
  request,
  onOpenChange,
}: ApproveSignupRequestDialogProps) {
  const approveMutation = useApproveSignupRequest();
  const form = useForm<ApproveSignupRequestFormValues>({
    resolver: zodResolver(approveSignupRequestFormSchema),
    defaultValues: { adminPassword: '' },
  });

  const onSubmit = form.handleSubmit(async ({ adminPassword }) => {
    if (!request) return;
    await approveMutation.mutateAsync({ id: request.id, adminPassword });
    form.reset();
    onOpenChange(false);
  });
  const closeDialog = () => {
    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog
      open={!!request}
      onOpenChange={(open) => {
        if (!open) {
          form.reset();
          onOpenChange(false);
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Approve account request</DialogTitle>
          <DialogDescription>
            This creates an organization and its first admin account. Share the initial password
            with the requester securely.
          </DialogDescription>
        </DialogHeader>
        {request ? (
          <div className="rounded-xl border bg-muted/30 px-4 py-3 text-sm">
            <p className="font-medium">{request.companyName}</p>
            <p className="mt-1 text-muted-foreground">{request.fullName} · {request.email}</p>
          </div>
        ) : null}
        <Form {...form}>
          <form onSubmit={onSubmit} className="space-y-4">
            <FormField
              control={form.control}
              name="adminPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Admin initial password</FormLabel>
                  <FormControl>
                    <Input type="password" autoComplete="new-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={approveMutation.isPending || !request}>
                {approveMutation.isPending ? 'Approving…' : 'Approve and create'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
