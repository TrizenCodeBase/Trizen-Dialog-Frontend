import {
  LEAD_INDUSTRIES,
  MAX_LEAD_LIMIT,
  type LeadIndustryId,
  type LeadSearchFilters,
} from '@/features/lead-finder/constants';
import type { OpenStreetMapLead } from '@/features/lead-finder/types';

const NOMINATIM_ENDPOINT = 'https://nominatim.openstreetmap.org/search';
const OVERPASS_ENDPOINT = 'https://overpass-api.de/api/interpreter';

const INDUSTRY_SELECTORS: Record<LeadIndustryId, string[]> = {
  restaurants: [
    '["amenity"~"^(restaurant|cafe|fast_food|food_court)$"]',
    '["shop"="bakery"]',
  ],
  beauty: ['["shop"~"^(beauty|hairdresser)$"]', '["amenity"="spa"]'],
  'real-estate': ['["office"~"^(estate_agent|property_management)$"]'],
  fitness: ['["leisure"~"^(fitness_centre|sports_centre)$"]'],
  healthcare: [
    '["amenity"~"^(dentist|doctors|clinic|hospital)$"]',
    '["healthcare"~"^(dentist|clinic|doctor|hospital)$"]',
  ],
  fashion: ['["shop"~"^(clothes|jewelry|jewellery|fashion|shoes)$"]'],
  education: [
    '["amenity"~"^(school|college|university|language_school|driving_school)$"]',
    '["office"="educational_institution"]',
  ],
  hospitality: [
    '["tourism"~"^(hotel|resort|guest_house|motel)$"]',
    '["office"="event_management"]',
    '["amenity"~"^(conference_centre|events_venue)$"]',
  ],
};

const INDUSTRY_ALIASES: Record<LeadIndustryId, string[]> = {
  restaurants: [
    'restaurant', 'restaurants', 'cafe', 'cafes', 'coffee shop', 'bakery', 'bakeries',
    'cloud kitchen', 'food', 'fast food',
  ],
  beauty: [
    'beauty', 'salon', 'salons', 'spa', 'makeup', 'makeup studio', 'beauty parlour',
    'beauty parlor',
  ],
  'real-estate': [
    'real estate', 'realtor', 'realty', 'estate agent', 'property', 'builder',
    'property developer',
  ],
  fitness: ['fitness', 'gym', 'gyms', 'yoga', 'fitness studio'],
  healthcare: [
    'healthcare', 'clinic', 'clinics', 'dental', 'dentist', 'hospital', 'doctor',
    'skin clinic',
  ],
  fashion: [
    'fashion', 'retail', 'clothes', 'clothing', 'jewellery', 'jewelry', 'boutique',
    'clothing store',
  ],
  education: [
    'education', 'school', 'schools', 'coaching', 'coaching centre', 'coaching center',
    'training institute', 'college', 'university', 'tuition',
  ],
  hospitality: [
    'hospitality', 'hotel', 'hotels', 'resort', 'resorts', 'wedding planner',
    'event management', 'event planner', 'events',
  ],
};

const INDUSTRY_LABELS = Object.fromEntries(
  LEAD_INDUSTRIES.map(({ id, label }) => [id, label]),
) as Record<LeadIndustryId, string>;

type OsmElementType = 'node' | 'way' | 'relation';

type OsmElement = {
  type: OsmElementType;
  id: number;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags: Record<string, string>;
};

export type SearchBounds = {
  south: number;
  west: number;
  north: number;
  east: number;
  displayName: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function normalizeIndustry(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

function resolveIndustryIds(input: string): LeadIndustryId[] {
  if (!input.trim() || normalizeIndustry(input) === 'all') {
    return LEAD_INDUSTRIES.map(({ id }) => id);
  }

  const terms = input
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[/|]/g, ' and ')
    .split(/\s*,\s*|\s*;\s*|\s+and\s+/)
    .map(normalizeIndustry)
    .filter(Boolean);
  const selected = new Set<LeadIndustryId>();

  for (const term of terms) {
    const industry = LEAD_INDUSTRIES.find(({ id }) =>
      INDUSTRY_ALIASES[id].some((alias) => normalizeIndustry(alias) === term),
    );
    if (!industry) {
      throw new Error(
        `Industry "${term}" is not supported. Try restaurant, salon, real estate, gym, clinic, fashion, education, or hotel.`,
      );
    }
    selected.add(industry.id);
  }

  return LEAD_INDUSTRIES.filter(({ id }) => selected.has(id)).map(({ id }) => id);
}

function parseOsmElement(value: unknown): OsmElement | null {
  if (!isRecord(value) || !isRecord(value.tags)) return null;
  if (
    (value.type !== 'node' && value.type !== 'way' && value.type !== 'relation') ||
    typeof value.id !== 'number'
  ) {
    return null;
  }

  const tags = Object.fromEntries(
    Object.entries(value.tags).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
  );
  const center = isRecord(value.center) ? value.center : null;

  return {
    type: value.type,
    id: value.id,
    tags,
    ...(typeof value.lat === 'number' ? { lat: value.lat } : {}),
    ...(typeof value.lon === 'number' ? { lon: value.lon } : {}),
    ...(center &&
    typeof center.lat === 'number' &&
    typeof center.lon === 'number'
      ? { center: { lat: center.lat, lon: center.lon } }
      : {}),
  };
}

function selectedIndustry(tags: Record<string, string>): LeadIndustryId | null {
  const amenity = tags.amenity;
  const shop = tags.shop;
  const office = tags.office;
  const healthcare = tags.healthcare;
  const leisure = tags.leisure;
  const tourism = tags.tourism;

  if (
    ['restaurant', 'cafe', 'fast_food', 'food_court', 'bakery'].includes(amenity) ||
    shop === 'bakery'
  ) {
    return 'restaurants';
  }
  if (['beauty', 'hairdresser'].includes(shop) || amenity === 'spa') return 'beauty';
  if (['estate_agent', 'property_management'].includes(office)) return 'real-estate';
  if (['fitness_centre', 'sports_centre'].includes(leisure)) return 'fitness';
  if (
    ['dentist', 'doctors', 'clinic', 'hospital'].includes(amenity) ||
    ['dentist', 'clinic', 'doctor', 'hospital'].includes(healthcare)
  ) {
    return 'healthcare';
  }
  if (['clothes', 'jewelry', 'jewellery', 'fashion', 'shoes'].includes(shop)) return 'fashion';
  if (
    ['school', 'college', 'university', 'language_school', 'driving_school'].includes(amenity) ||
    office === 'educational_institution'
  ) {
    return 'education';
  }
  if (
    ['hotel', 'resort', 'guest_house', 'motel'].includes(tourism) ||
    office === 'event_management' ||
    ['conference_centre', 'events_venue'].includes(amenity)
  ) {
    return 'hospitality';
  }
  return null;
}

function normalizeWebsite(value: string | undefined): string {
  if (!value) return '';
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(candidate);
    return url.protocol === 'http:' || url.protocol === 'https:' ? url.toString() : '';
  } catch {
    return '';
  }
}

function normalizeSocial(value: string | undefined, network: 'instagram' | 'facebook'): string {
  if (!value) return '';
  const candidate = /^https?:\/\//i.test(value)
    ? value
    : `https://${network}.com/${encodeURIComponent(value.replace(/^@/, ''))}`;
  try {
    const url = new URL(candidate);
    const allowedHosts = [`${network}.com`, `www.${network}.com`, `m.${network}.com`];
    return (url.protocol === 'http:' || url.protocol === 'https:') &&
      allowedHosts.includes(url.hostname.toLowerCase())
      ? url.toString()
      : '';
  } catch {
    return '';
  }
}

function getAddress(tags: Record<string, string>): string {
  const address = [
    tags['addr:unit'],
    tags['addr:housenumber'],
    tags['addr:street'],
    tags['addr:suburb'] ?? tags['addr:neighbourhood'],
    tags['addr:city'],
    tags['addr:postcode'],
    tags['addr:state'],
  ]
    .filter(Boolean)
    .join(', ');
  return address || tags['addr:full'] || '';
}

export async function resolveSearchBounds(
  city: string,
  area: string,
  signal?: AbortSignal,
): Promise<SearchBounds> {
  if (!city.trim()) throw new Error('Enter a city before searching.');
  const locationQuery = [area.trim(), city.trim()].filter(Boolean).join(', ');
  const params = new URLSearchParams({
    q: locationQuery,
    format: 'jsonv2',
    limit: '1',
    addressdetails: '0',
    'accept-language': 'en',
  });
  const response = await fetch(`${NOMINATIM_ENDPOINT}?${params}`, {
    signal,
    headers: { Accept: 'application/json' },
    referrerPolicy: 'strict-origin-when-cross-origin',
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('OpenStreetMap location search is rate-limited. Wait a moment, then try again.');
    }
    throw new Error(`OpenStreetMap location lookup failed (HTTP ${response.status}).`);
  }

  const payload: unknown = await response.json().catch(() => {
    throw new Error('OpenStreetMap returned an unreadable location response.');
  });
  if (!Array.isArray(payload) || payload.length === 0 || !isRecord(payload[0])) {
    throw new Error(`Could not find "${locationQuery}". Try adding the state or country.`);
  }

  const result = payload[0];
  if (!Array.isArray(result.boundingbox) || result.boundingbox.length !== 4) {
    throw new Error(`OpenStreetMap has no searchable boundary for "${locationQuery}".`);
  }
  const [south, north, west, east] = result.boundingbox.map(Number);
  if (
    ![south, north, west, east].every(Number.isFinite) ||
    south >= north ||
    west >= east ||
    north - south > 2 ||
    east - west > 2
  ) {
    throw new Error(
      `The match for "${locationQuery}" is too broad or ambiguous. Enter a city or smaller area.`,
    );
  }

  return {
    south,
    west,
    north,
    east,
    displayName: typeof result.display_name === 'string' ? result.display_name : locationQuery,
  };
}

export function buildOverpassQuery(
  filters: LeadSearchFilters,
  bounds: SearchBounds,
): string {
  if (!Number.isInteger(filters.limit) || filters.limit < 1 || filters.limit > MAX_LEAD_LIMIT) {
    throw new Error(`Choose a row limit between 1 and ${MAX_LEAD_LIMIT}.`);
  }

  const locationFilter = `(${bounds.south},${bounds.west},${bounds.north},${bounds.east})`;
  const selectors = resolveIndustryIds(filters.industry).flatMap((id) =>
    INDUSTRY_SELECTORS[id].map((selector) => `  nwr["name"]${selector}${locationFilter};`),
  );

  return [
    '[out:json][timeout:45][maxsize:134217728];',
    '(',
    ...selectors,
    ');',
    `out center tags ${filters.limit};`,
  ].join('\n');
}

function mapElement(element: OsmElement): OpenStreetMapLead | null {
  const industryId = selectedIndustry(element.tags);
  const name = element.tags.name ?? element.tags['name:en'];
  if (!industryId || !name?.trim()) return null;

  const latitude = element.lat ?? element.center?.lat ?? null;
  const longitude = element.lon ?? element.center?.lon ?? null;
  return {
    id: `${element.type}/${element.id}`,
    osmType: element.type,
    osmId: element.id,
    name: name.trim(),
    industry: INDUSTRY_LABELS[industryId],
    address: getAddress(element.tags),
    phone:
      element.tags['contact:phone'] ??
      element.tags['contact:mobile'] ??
      element.tags.phone ??
      element.tags.mobile ??
      element.tags['contact:whatsapp'] ??
      element.tags.whatsapp ??
      '',
    email: element.tags['contact:email'] ?? element.tags.email ?? '',
    website: normalizeWebsite(
      element.tags['contact:website'] ?? element.tags.website ?? element.tags.url,
    ),
    instagram: normalizeSocial(
      element.tags['contact:instagram'] ?? element.tags.instagram,
      'instagram',
    ),
    facebook: normalizeSocial(
      element.tags['contact:facebook'] ?? element.tags.facebook,
      'facebook',
    ),
    openingHours: element.tags.opening_hours ?? '',
    latitude,
    longitude,
    osmUrl: `https://www.openstreetmap.org/${element.type}/${element.id}`,
  };
}

export async function searchOpenStreetMapLeads(
  filters: LeadSearchFilters,
  bounds: SearchBounds,
  signal?: AbortSignal,
): Promise<OpenStreetMapLead[]> {
  const response = await fetch(OVERPASS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: new URLSearchParams({ data: buildOverpassQuery(filters, bounds) }),
    signal,
  });

  if (!response.ok) {
    if (response.status === 429 || response.status === 502 || response.status === 504) {
      throw new Error('OpenStreetMap is busy right now. Wait a moment, then try again.');
    }
    throw new Error(`OpenStreetMap search failed (HTTP ${response.status}).`);
  }

  const payload: unknown = await response.json().catch(() => {
    throw new Error('OpenStreetMap returned an unreadable response. Please try again later.');
  });
  if (!isRecord(payload)) throw new Error('OpenStreetMap returned an invalid response.');
  if (typeof payload.remark === 'string' && payload.remark) {
    throw new Error(`OpenStreetMap could not complete this search: ${payload.remark}`);
  }
  if (!Array.isArray(payload.elements)) {
    throw new Error('OpenStreetMap returned no results data.');
  }

  const seen = new Set<string>();
  const leads: OpenStreetMapLead[] = [];
  for (const rawElement of payload.elements) {
    const element = parseOsmElement(rawElement);
    if (!element) continue;
    const lead = mapElement(element);
    if (!lead || seen.has(lead.id)) continue;
    seen.add(lead.id);
    leads.push(lead);
    if (leads.length === filters.limit) break;
  }
  return leads;
}
