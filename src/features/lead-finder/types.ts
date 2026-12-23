export type OpenStreetMapLead = {
  id: string;
  osmType: 'node' | 'way' | 'relation';
  osmId: number;
  name: string;
  industry: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  instagram: string;
  facebook: string;
  openingHours: string;
  latitude: number | null;
  longitude: number | null;
  osmUrl: string;
};
