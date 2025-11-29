export type PrePlannedTrip = {
  id: string;
  slug: string;
  title: string;
  description: string;
  duration: string;
  estimatedBudget: string;
  imageId: string;
};

export const mockPrePlannedTrips: PrePlannedTrip[] = [
  {
    id: 'ppt1',
    slug: 'goa-beach-tour',
    title: '4-Day Goa Beach Tour',
    description: 'Soak up the sun on the beautiful beaches of Goa. A perfect tropical getaway.',
    duration: '4 Days',
    estimatedBudget: '$400',
    imageId: 'goa-beaches',
  },
  {
    id: 'ppt2',
    slug: 'weekend-in-the-mountains',
    title: 'Weekend in the Mountains',
    description: 'Escape the city and enjoy the fresh mountain air with this relaxing weekend itinerary.',
    duration: '3 Days',
    estimatedBudget: '$300',
    imageId: 'mountain-retreat',
  },
  {
    id: 'ppt3',
    slug: 'manali-adventure',
    title: 'Manali Adventure',
    description: 'For the thrill-seekers, this trip is packed with trekking, rafting, and amazing views.',
    duration: '5 Days',
    estimatedBudget: '$600',
    imageId: 'city-adventure',
  },
];
