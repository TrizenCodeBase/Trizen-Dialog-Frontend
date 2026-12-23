import { useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  resolveSearchBounds,
  searchOpenStreetMapLeads,
} from '@/features/lead-finder/api/openStreetMap';
import { leadFinderKeys } from '@/features/lead-finder/queryKeys';
import type { LeadSearchFilters } from '@/features/lead-finder/constants';

export function useLeadSearch(filters: LeadSearchFilters | null) {
  const queryClient = useQueryClient();
  const nextNominatimRequestAt = useRef(0);

  return useQuery({
    queryKey: leadFinderKeys.search(filters),
    queryFn: async ({ signal }) => {
      if (!filters) throw new Error('Choose filters before searching.');
      const bounds = await queryClient.fetchQuery({
        queryKey: leadFinderKeys.location(
          filters.city.trim().toLowerCase(),
          filters.area.trim().toLowerCase(),
        ),
        queryFn: async ({ signal: locationSignal }) => {
          const delay = Math.max(0, nextNominatimRequestAt.current - Date.now());
          if (delay) await new Promise((resolve) => window.setTimeout(resolve, delay));
          locationSignal.throwIfAborted();
          nextNominatimRequestAt.current = Date.now() + 1000;
          return resolveSearchBounds(filters.city, filters.area, locationSignal);
        },
        staleTime: 24 * 60 * 60 * 1000, // Cache the user-requested geocode to respect public Nominatim limits.
      });
      return searchOpenStreetMapLeads(filters, bounds, signal);
    },
    enabled: filters !== null,
    staleTime: 15 * 60 * 1000, // Reuse recent results to reduce requests to the public Overpass service.
    // Public Overpass queries can be resource-intensive; retry only when the user asks.
    retry: false,
  });
}
