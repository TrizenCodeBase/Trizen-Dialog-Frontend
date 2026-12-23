import { get, getPaginated, patch, post, put } from '@/lib/api-client';
import { toApiQueryParams } from '@/lib/query-params';
import type {
  Campaign,
  CampaignRecipient,
  CampaignReplyMapping,
  CampaignResponseCategory,
  CampaignResponsesPage,
} from '../types';

export async function listCampaigns(req: { page?: number; limit?: number; search?: string }) {
  return getPaginated<Campaign>(
    '/campaigns',
    toApiQueryParams(req as Record<string, string | number | undefined>),
  );
}

export async function getCampaign(campaignId: string): Promise<Campaign> {
  return get<Campaign>(`/campaigns/${campaignId}`);
}

export async function listCampaignResponses(
  campaignId: string,
  req: { page?: number; limit?: number; category?: CampaignResponseCategory; phone?: string },
): Promise<CampaignResponsesPage> {
  return get<CampaignResponsesPage>(`/campaigns/${campaignId}/responses`, req);
}

export async function listCampaignReplyMappings(campaignId: string): Promise<CampaignReplyMapping[]> {
  return get<CampaignReplyMapping[]>(`/campaigns/${campaignId}/reply-mappings`);
}

export async function saveCampaignReplyMapping(
  campaignId: string,
  body: CampaignReplyMapping,
): Promise<CampaignReplyMapping> {
  return put<CampaignReplyMapping, CampaignReplyMapping>(
    `/campaigns/${campaignId}/reply-mappings`,
    body,
  );
}

export async function getAllCampaignResponses(
  campaignId: string,
): Promise<CampaignResponsesPage['items']> {
  const limit = 100;
  const first = await listCampaignResponses(campaignId, { page: 1, limit });
  const pages = Math.ceil(first.total / limit);
  const remaining = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, index) =>
      listCampaignResponses(campaignId, { page: index + 2, limit }),
    ),
  );
  return [...first.items, ...remaining.flatMap((page) => page.items)];
}

export async function createCampaign(body: {
  name?: string;
  templateName: string;
  language: string;
  phoneNumberId?: string;
  variables?: Record<string, string>;
  recipients: string[];
  groupIds?: string[];
}): Promise<Campaign> {
  return post<Campaign, typeof body>('/campaigns', body);
}

export async function stopCampaign(campaignId: string): Promise<Campaign> {
  return patch<Campaign, Record<string, never>>(`/campaigns/${campaignId}/stop`, {});
}

export async function updateCampaignRecipient(
  campaignId: string,
  body: CampaignRecipient,
): Promise<Campaign> {
  return patch<Campaign, CampaignRecipient>(`/campaigns/${campaignId}/recipients`, body);
}
