export const DEFAULT_LEAD_CITY = 'Hyderabad, Telangana, India';
export const DEFAULT_LEAD_LIMIT = 500;
export const MAX_LEAD_LIMIT = 5000;

export const LEAD_INDUSTRIES = [
  { id: 'restaurants', label: 'Restaurants & Cafes' },
  { id: 'beauty', label: 'Beauty & Salons' },
  { id: 'real-estate', label: 'Real Estate' },
  { id: 'fitness', label: 'Fitness' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'fashion', label: 'Fashion & Retail' },
  { id: 'education', label: 'Education' },
  { id: 'hospitality', label: 'Hospitality & Events' },
] as const;

export type LeadIndustryId = (typeof LEAD_INDUSTRIES)[number]['id'];

export type LeadSearchFilters = {
  city: string;
  area: string;
  industry: string;
  limit: number;
};
