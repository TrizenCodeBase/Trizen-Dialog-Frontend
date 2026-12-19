import { useMutation, useQueryClient } from '@tanstack/react-query';
import { approveSignupRequest } from '@/features/platform-admin/api/signupRequests';
import {
  platformOrganizationKeys,
  platformSignupRequestKeys,
} from '@/features/platform-admin/queryKeys';
import { toastMutationError, toastMutationSuccess } from '@/lib/mutation-toast';

export function useApproveSignupRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: { id: string; adminPassword: string }) =>
      approveSignupRequest(input.id, input.adminPassword),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: platformSignupRequestKeys.all });
      void queryClient.invalidateQueries({ queryKey: platformOrganizationKeys.all });
      toastMutationSuccess(`${result.organization.name} approved and created`);
    },
    onError: (error) => toastMutationError(error, 'Failed to approve signup request'),
  });
}
