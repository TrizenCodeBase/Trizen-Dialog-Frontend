import type { CampaignResponseCategory } from './types';

const labels: Record<CampaignResponseCategory, string> = {
  INTERESTED: 'Interested',
  NOT_INTERESTED: 'Not interested',
  CONTACT_REQUESTED: 'Follow-up requested',
  PRICING_INQUIRY: 'Pricing inquiry',
  GENERAL_REPLY: 'General reply',
  UNCLASSIFIED: 'Unclassified',
};

export function getResponseCategoryLabel(category: CampaignResponseCategory): string {
  return labels[category];
}
