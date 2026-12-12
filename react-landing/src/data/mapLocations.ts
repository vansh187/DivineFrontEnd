export type MapLocation = {
  label: string;
  query: string;
};

export const siteMapLocations: MapLocation[] = [
  {
    label: 'Ganaur',
    query: 'Suraksha Enclave, Village Garhi Kesri and Brahi, Sector 15, Ganaur, Sonipat, Haryana',
  },
  {
    label: 'Karnal',
    query:
      'OPS Divine Greens, Village Gangar and Shamgarh, Tehsil Nilokheri, Sec-16, Taraori, Karnal, Haryana 132116',
  },
  {
    label: 'Kurukshetra',
    query: 'Divine City Centre, Opposite New Bus Stand, Pipli Road, Kurukshetra, Haryana 136118',
  },
];

const byLabel = (label: string) => siteMapLocations.find((location) => location.label === label)!;

/** Footer "Locations", west to east along NH-1: Ganaur, Panipat, Karnal, Kurukshetra. */
export const footerLocations: MapLocation[] = [
  byLabel('Ganaur'),
  // No Panipat site address on file yet: opens the city in Google Maps.
  { label: 'Panipat', query: 'Panipat, Haryana' },
  byLabel('Karnal'),
  byLabel('Kurukshetra'),
];

export const corporateOfficeLocation: MapLocation = {
  label: 'Corporate office',
  query: 'Divine Vision Infratech Pvt Ltd, Universal Trade Tower, Sector 49, Gurugram, Haryana 122018',
};

export function getGoogleMapsSearchHref(query: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}
