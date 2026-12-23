import type { OpenStreetMapLead } from '@/features/lead-finder/types';

type CsvField =
  | keyof OpenStreetMapLead
  | 'city'
  | 'area'
  | 'socialActivity'
  | 'package'
  | 'source'
  | 'license';

const CSV_COLUMNS: Array<[string, CsvField]> = [
  ['Business Name', 'name'],
  ['Industry', 'industry'],
  ['City', 'city'],
  ['City Sector', 'area'],
  ['Location / Address', 'address'],
  ['Contact Number', 'phone'],
  ['Business Email', 'email'],
  ['Website', 'website'],
  ['Instagram Profile', 'instagram'],
  ['Facebook Profile', 'facebook'],
  ['Social Media Activity', 'socialActivity'],
  ['Suggested Package', 'package'],
  ['Opening Hours', 'openingHours'],
  ['Latitude', 'latitude'],
  ['Longitude', 'longitude'],
  ['OSM Type', 'osmType'],
  ['OSM ID', 'osmId'],
  ['OSM URL', 'osmUrl'],
  ['Source Attribution', 'source'],
  ['Data License', 'license'],
];

function safeCell(value: unknown): string {
  const text = value === null || value === undefined ? '' : String(value);
  const safeText = /^[\s]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replace(/"/g, '""')}"`;
}

export function buildLeadsCsv(leads: OpenStreetMapLead[], city: string, area: string): string {
  const headers = CSV_COLUMNS.map(([label]) => safeCell(label)).join(',');
  const rows = leads.map((lead) =>
    CSV_COLUMNS.map(([, key]) => {
      switch (key) {
        case 'city':
          return safeCell(city);
        case 'area':
          return safeCell(area || 'All areas');
        case 'socialActivity':
          return safeCell('Not available in OpenStreetMap');
        case 'package':
          return safeCell('Needs manual qualification');
        case 'source':
          return safeCell('© OpenStreetMap contributors');
        case 'license':
          return safeCell('ODbL 1.0 - https://www.openstreetmap.org/copyright');
        default:
          return safeCell(lead[key]);
      }
    }).join(','),
  );

  return `\uFEFF${[headers, ...rows].join('\r\n')}`;
}

export function downloadLeadsCsv(
  leads: OpenStreetMapLead[],
  city: string,
  area: string,
  filename: string,
): void {
  const blob = new Blob([buildLeadsCsv(leads, city, area)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
