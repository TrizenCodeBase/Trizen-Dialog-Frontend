import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateProfile } from '@/features/auth/api/updateProfile';
import { authKeys } from '@/features/auth/queryKeys';
import type { AuthUser } from '@/features/auth/types';
import type { UpdateProfileFormValues } from '@/features/auth/schemas';
import { toastMutationError, toastMutationSuccess } from '@/lib/mutation-toast';

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation<AuthUser, Error, UpdateProfileFormValues>({
    mutationFn: updateProfile,
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me(), user);
      toastMutationSuccess('Profile updated');
    },
    onError: (error) => toastMutationError(error, 'Failed to update profile'),
  });
}
