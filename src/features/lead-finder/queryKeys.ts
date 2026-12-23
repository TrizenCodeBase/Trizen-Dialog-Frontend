import type { LeadSearchFilters } from '@/features/lead-finder/constants';

export const leadFinderKeys = {
  all: ['openstreetmap-leads'] as const,
  search: (filters: LeadSearchFilters | null) => [...leadFinderKeys.all, filters] as const,
  location: (city: string, area: string) => [...leadFinderKeys.all, 'location', city, area] as const,
};
