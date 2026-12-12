import { patch } from '@/lib/api-client';
import type { AuthUser } from '@/features/auth/types';
import type { UpdateProfileFormValues } from '@/features/auth/schemas';

type UpdateProfileResponse = {
  user: AuthUser;
};

export async function updateProfile(input: UpdateProfileFormValues): Promise<AuthUser> {
  const data = await patch<UpdateProfileResponse, UpdateProfileFormValues>('/auth/me', input);
  return data.user;
}
