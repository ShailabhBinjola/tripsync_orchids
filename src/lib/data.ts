
import { UserProfile, Trip, Expense, Comment, NewsItem } from './types';
import { Timestamp } from 'firebase/firestore';

// This file now primarily serves to provide mock data for UI development where backend is not yet connected.
// The primary type definitions are now in src/lib/types.ts.

const users: UserProfile[] = [
  { uid: 'user1', Name: 'Alex', Profile_Photo: 'https://i.pravatar.cc/150?u=alex', Email: 'alex@example.com' },
  { uid: 'user2', Name: 'Maria', Profile_Photo: 'https://i.pravatar.cc/150?u=maria', Email: 'maria@example.com' },
  { uid: 'user3', Name: 'Chen', Profile_Photo: 'https://i.pravatar.cc/150?u=chen', Email: 'chen@example.com' },
  { uid: 'user4', Name: 'Sofia', Profile_Photo: 'https://i.pravatar.cc/150?u=sofia', Email: 'sofia@example.com' },
];

export const mockTrips: any[] = [
  {
    id: 'trip1',
    trip_name: 'Kyoto Adventure',
    trip_location: 'Kyoto, Japan',
    start_date: Timestamp.fromDate(new Date('2024-10-15')),
    end_date: Timestamp.fromDate(new Date('2024-10-22')),
    admin_id: 'user1',
    members: users, // This is mock, in real life it would be fetched from trip_members
    coverImageUrl: 'https://picsum.photos/seed/kyoto/400/250',
    activities: [
      {
        id: 'activity1',
        event_name: 'Kinkaku-ji (Golden Pavilion)',
        address: '1 Kinkakujicho, Kita Ward, Kyoto', // This field is not in the final TripEvent interface
        itinerary_day: 2,
        itinerary_slot: 'morning',
        proposed_by_user_id: users[1].uid,
        votes: { 'user1': 100, 'user2': 90, 'user4': 75 },
        status: 'approved',
        comments: [
          { id: 'comment1', user: users[0], commented_by: users[0].uid, comment: "Absolutely stunning, can't wait!", sentiment: { emoji: '😍', score: 0.9 }, timestamp: Timestamp.now() },
          { id: 'comment2', user: users[3], commented_by: users[3].uid, comment: 'Heard it can be crowded, maybe we should go early?', sentiment: { emoji: '🤔', score: 0.1 }, timestamp: Timestamp.now() },
        ],
        is_finalized: true,
      },
      {
        id: 'activity2',
        event_name: 'Arashiyama Bamboo Grove',
        address: 'Sagaogurayama Tabuchiyamacho, Ukyo Ward, Kyoto',
        itinerary_day: 3,
        itinerary_slot: 'morning',
        proposed_by_user_id: users[2].uid,
        votes: { 'user2': 95, 'user3': 100 },
        status: 'pending',
        comments: [],
        is_finalized: false,
      },
       {
        id: 'activity3',
        event_name: 'Fushimi Inari Shrine',
        address: '68 Fukakusa Yabunouchicho, Fushimi Ward, Kyoto',
        itinerary_day: 1,
        itinerary_slot: 'afternoon',
        proposed_by_user_id: users[0].uid,
        votes: { 'user1': 100, 'user2': 100, 'user3': 100, 'user4': 100 },
        status: 'approved',
        comments: [],
        is_finalized: true,
      }
    ],
    expenses: [
      { id: 'exp1', expense_description: 'Flights', amount: 3200, payer_id: users[0].uid, timestamp: '3 days ago' },
      { id: 'exp2', expense_description: 'Airbnb Deposit', amount: 800, payer_id: users[1].uid, timestamp: '2 days ago' },
    ],
  },
  {
    id: 'trip2',
    trip_name: 'Alpine Ski Trip',
    trip_location: 'Swiss Alps',
    start_date: Timestamp.fromDate(new Date('2025-02-05')),
    end_date: Timestamp.fromDate(new Date('2025-02-12')),
    admin_id: 'user1',
    members: [users[0], users[3]],
    coverImageUrl: 'https://picsum.photos/seed/alps/400/250',
    activities: [],
    expenses: [],
  },
];


export const mockNewsHeadlines = [
  'Yen fluctuations: What it means for your Japan trip',
  'Kyoto announces new measures for over-tourism in Gion',
  'Autumn foliage season expected to peak in mid-November in Kyoto',
  'New Shinkansen line to open, cutting travel time to northern Japan',
  'Ghibli Park expansion: new attractions opening this fall',
];

export const mockNews: NewsItem[] = [
    {
        id: 'news1',
        headline: 'Yen fluctuations: What it means for your Japan trip',
        summary: 'Recent shifts in the Japanese Yen have made it a more affordable time for many international tourists to visit. Experts analyze the trends and offer tips on how to maximize your budget.',
        fullContent: 'The Japanese Yen has seen significant fluctuations over the past quarter, largely influenced by global economic trends and the Bank of Japan\'s policies. For travelers, this has translated into increased purchasing power, making everything from accommodation to dining more accessible. Financial analysts suggest that this trend may continue for the next few months, presenting a golden opportunity for those planning a trip. However, they also advise tourists to be mindful of potential volatility and consider locking in prices for big-ticket items like hotels and tours in advance. Local businesses in tourist-heavy areas like Tokyo and Kyoto are reportedly seeing a surge in spending from foreign visitors.',
        imageUrl: 'https://picsum.photos/seed/yen/800/600',
        source: 'Global Finance Times'
    },
    {
        id: 'news2',
        headline: 'Kyoto announces new measures for over-tourism in Gion',
        summary: 'In response to growing concerns from residents, Kyoto\'s municipal government has implemented new regulations to manage tourist flow in the historic Gion district, famous for its geishas.',
        fullContent: 'The city of Kyoto has rolled out a series of measures aimed at curbing the negative effects of over-tourism in its popular Gion district. These include designated photography zones, fines for unauthorized photography of geiko and maiko (geishas and their apprentices), and increased multilingual signage reminding tourists of local etiquette. The government has also launched a campaign to encourage visitors to explore lesser-known areas of the city to distribute the tourist load more evenly. "We want to ensure that Gion remains a living, breathing part of our culture, not just a photo opportunity," said a city official. The new rules will be strictly enforced starting next month.',
        imageUrl: 'https://picsum.photos/seed/gion/800/600',
        source: 'Kyoto Chronicle'
    },
    {
        id: 'news3',
        headline: 'Autumn foliage season expected to peak in mid-November in Kyoto',
        summary: 'Meteorological agencies have released their annual forecast for the "koyo" season, predicting that the famous autumn colors in Kyoto will be at their most vibrant around the middle of November.',
        fullContent: 'Japan\'s annual autumn leaf-viewing season, or "koyo," is a major draw for tourists, and this year\'s forecast for Kyoto is looking spectacular. The Japan Weather Association predicts that due to temperature and rainfall patterns over the summer, the maple and ginkgo trees will reach their peak colors around November 15-25. Popular spots like Arashiyama, Tofuku-ji Temple, and Kiyomizu-dera are expected to be exceptionally beautiful but also crowded. The agency advises visitors to consider early morning trips or visiting less famous temples to enjoy the scenery with fewer people. Some temples are also extending their hours for special evening illuminations during the peak season.',
        imageUrl: 'https://picsum.photos/seed/foliage/800/600',
        source: 'Japan Weather News'
    },
    {
        id: 'news4',
        headline: 'New Shinkansen line to open, cutting travel time to northern Japan',
        summary: 'JR East has announced the official opening date for a new extension of its Shinkansen bullet train network, which will dramatically reduce travel times to the Tohoku and Hokkaido regions.',
        fullContent: 'Travel to Japan\'s scenic northern regions is about to get much faster. JR East confirmed that the new Shinkansen extension connecting Aomori to Hakodate via the Seikan Tunnel will begin full service in March of next year. This high-speed link will reduce the travel time from Tokyo to Hakodate by over an hour, making the southern part of Hokkaido more accessible for weekend trips from the capital. The new line will feature the latest H5 series trains, offering enhanced comfort and amenities. The move is expected to boost tourism and business in the Tohoku and Hokkaido regions, which are known for their natural beauty, ski resorts, and fresh seafood.',
        imageUrl: 'https://picsum.photos/seed/train/800/600',
        source: 'The Japan Rail Times'
    },
     {
        id: 'news5',
        headline: 'Ghibli Park expansion: new attractions opening this fall',
        summary: 'Studio Ghibli\'s theme park has announced the opening of its highly anticipated "Mononoke Village" and "Valley of Witches" areas, inspired by the beloved animated films.',
        fullContent: 'Fans of Studio Ghibli have reason to celebrate as Ghibli Park, located near Nagoya, is set to open two new major areas this fall. "Mononoke Village," inspired by "Princess Mononoke," will transport visitors to the world of the Irontown (Tatara-ba) and feature hands-on learning experiences. Meanwhile, the "Valley of Witches," drawing inspiration from "Kiki\'s Delivery Service" and "Howl\'s Moving Castle," will feature European-style townscapes, Kiki\'s family home, and a full-scale, moving replica of Howl\'s Castle. These additions are part of the park\'s second phase of development and are expected to draw large crowds. Tickets will continue to be sold via a lottery system to manage capacity.',
        imageUrl: 'https://picsum.photos/seed/ghibli/800/600',
        source: 'Anime News Network'
    }
];

// This function is deprecated and will be removed once the backend is connected.
export const getTripById = (id: string): any | undefined => mockTrips.find((trip) => trip.id === id);

// This function is deprecated and will be removed. Auth is handled by useFirebase hook.
export const getCurrentUser = (): any => users[0];
