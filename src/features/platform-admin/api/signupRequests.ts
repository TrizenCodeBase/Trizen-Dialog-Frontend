import { platformGetPaginated, platformPost } from '@/lib/platform-api-client';
import type {
  ApproveSignupRequestResult,
  SignupRequest,
} from '@/features/platform-admin/types';

export async function listSignupRequests(params: {
  page: number;
  limit: number;
}): Promise<{
  items: SignupRequest[];
  meta: { page: number; limit: number; total: number; totalPages: number };
}> {
  const result = await platformGetPaginated<SignupRequest>('/platform/signup-requests', params);
  return { items: result.items, meta: result.meta as never };
}

export async function approveSignupRequest(
  id: string,
  adminPassword: string,
): Promise<ApproveSignupRequestResult> {
  return platformPost<ApproveSignupRequestResult, { adminPassword: string }>(
    `/platform/signup-requests/${encodeURIComponent(id)}/approve`,
    { adminPassword },
  );
}
