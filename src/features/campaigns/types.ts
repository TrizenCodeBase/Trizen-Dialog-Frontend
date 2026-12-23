export type CampaignRecipientStatus =
  | 'pending'
  | 'sending'
  | 'queued'
  | 'sent'
  | 'delivered'
  | 'read'
  | 'failed'
  | 'duplicate'
  | 'cancelled';

export type CampaignRecipient = {
  phone: string;
  variables?: Record<string, string>;
  status: CampaignRecipientStatus;
  messageId?: string;
  error?: string;
};

export type CampaignResponseCategory =
  | 'INTERESTED'
  | 'NOT_INTERESTED'
  | 'CONTACT_REQUESTED'
  | 'PRICING_INQUIRY'
  | 'GENERAL_REPLY'
  | 'UNCLASSIFIED';

export type CampaignReplyMapping = {
  payload: string;
  replyText: string | null;
  category: CampaignResponseCategory;
};

export type CampaignResponse = {
  id: string;
  phone: string;
  contactName: string | null;
  category: CampaignResponseCategory;
  replyType: string | null;
  replyPayload: string | null;
  replyText: string | null;
  receivedAt: string;
};

export type CampaignResponseAnalytics = {
  totalCustomersReplied: number;
  totalIncomingMessages: number;
  interestedCustomers: number;
  notInterestedCustomers: number;
  followUpRequested: number;
  deliveredRecipients: number;
  responseRate: number | null;
  latestResponse: {
    phone: string;
    category: CampaignResponseCategory;
    receivedAt: string;
  } | null;
};

export type CampaignResponsesPage = {
  items: CampaignResponse[];
  total: number;
  page: number;
  limit: number;
  analytics: CampaignResponseAnalytics;
};

export type Campaign = {
  id: string;
  name: string;
  templateName: string;
  language: string;
  phoneNumberId: string | null;
  variables: Record<string, string> | null;
  status: 'sending' | 'completed' | 'stopped';
  recipientCount: number;
  queuedCount: number;
  sentCount: number;
  failedCount: number;
  duplicateCount: number;
  createdAt: string;
  completedAt: string | null;
  recipients?: CampaignRecipient[];
};
