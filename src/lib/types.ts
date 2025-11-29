// --- 1. USERS/PROFILES TABLE ---
// Supabase Table: profiles
export interface UserProfile {
  uid: string;           // Matches auth.users.id
  Name: string;          // name
  Email: string;         // email
  Phone?: string;        // phone
  Profile_Photo?: string;// avatar_url
  Age?: string;          // age
  location?: string;     // location
}

// --- 2. TRIPS TABLE ---
// Supabase Table: trips
export interface Trip {
  id: string;
  trip_name: string;
  trip_location: string;
  start_date: string; // ISO 8601 format
  end_date: string;   // ISO 8601 format
  admin_id: string;
  per_person_budget?: number;
  trip_total_expense?: number;
  pending_invitations: string[];
  coverImageUrl?: string;
  timestamp_created?: string;
}

// --- 3. TRIP MEMBERS TABLE ---
// Supabase Table: trip_members
export interface TripMember {
  trip_id: string;
  user_id: string;
  role: 'admin' | 'member';
  joined_date: string; // ISO 8601 format
}

// --- 4. TRIP EVENTS TABLE ---
// Supabase Table: events
export interface TripEvent {
  id: string;
  trip_id: string; // Foreign Key to trips
  event_name: string;
  event_photo_url?: string;
  proposed_by: string;
  
  itinerary_day: number;
  itinerary_slot: 'morning' | 'afternoon' | 'evening' | 'night';
  
  google_place_id?: string;
  address?: string;
  gps_coordinates?: { lat: number; lng: number };
  rating?: number;

  avg_interest_percent?: number;
  like_count?: number;
  comment_count?: number;
  
  is_finalized: boolean;
  created_at: string; // ISO 8601 format
  finalized_at?: string;
}

// --- 5. TRIP EXPENSES TABLE ---
// Supabase Table: expenses
export interface Expense {
  id: string;
  trip_id: string; // Foreign Key to trips
  description: string;
  amount: number;
  entered_by: string;
  payer_id: string;
  
  split_method: 'equal' | 'percentage' | 'shares';
  members_to_split: string[];
  created_at: string; // ISO 8601 format
}

// --- 7. INTERACTIONS (VOTES, LIKES, COMMENTS) ---

// Supabase Table: comments
export interface Comment {
  id: string;
  event_id: string;
  comment: string;
  user_id: string; 
  created_at: string; // ISO 8601 format
  user?: UserProfile;
  sentiment?: {
    score: number;
    emoji: string;
  }
}

// Supabase Table: likes
export interface Like {
  event_id: string;
  user_id: string;
  created_at: string; // ISO 8601 format
}

// Supabase Table: votes
export interface Vote {
  event_id: string;
  user_id: string;
  vote_value: number; // 0-100
}


// --- NON-DB TYPES ---

export interface PublicTrip {
  id: string;
  title: string;
  image_url: string;
  duration: string;
  budget_estimate: number;
  itinerary_preview: {
    day: number;
    title: string;
    description: string;
  }[];
  author_name?: string;
  author_avatar?: string;
}

export interface PrePlannedTrip {
  id: string;
  slug: string;
  title: string;
  description: string;
  duration: string;
  estimatedBudget: string;
  imageId: string;
}

export interface NewsItem {
  id:string;
  headline: string;
  summary: string;
  fullContent: string;
  imageUrl: string;
  source: string;
}
