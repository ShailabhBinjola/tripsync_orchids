'use client';

import { supabase } from './supabase';
import { Trip, TripEvent } from './types';
import { differenceInDays, parseISO } from 'date-fns';

interface PublicTripAuthor {
  author_name: string;
  author_avatar: string;
}

export async function publishTripToCommunity(tripId: string, author: PublicTripAuthor): Promise<void> {
  console.log('Attempting to publish Trip:', tripId);

  const { data: trip, error: tripError } = await supabase
    .from('trips')
    .select('*')
    .eq('id', tripId)
    .single();
  
  if (tripError || !trip) {
    throw new Error('Trip not found.');
  }

  if (new Date(trip.end_date) >= new Date()) {
    throw new Error('Cannot publish a trip that has not ended yet.');
  }

  const { data: events, error: eventsError } = await supabase
    .from('events')
    .select('*')
    .eq('trip_id', tripId)
    .eq('is_finalized', true);

  if (eventsError) throw eventsError;
  
  if (!events || events.length === 0) {
    throw new Error('Cannot publish a trip with an empty itinerary.');
  }

  const durationInDays = differenceInDays(parseISO(trip.end_date as unknown as string), parseISO(trip.start_date as unknown as string)) + 1;

  const publicTripObject = {
    title: trip.trip_name,
    image_url: trip.coverImageUrl || `https://picsum.photos/seed/${tripId}/400/250`,
    duration: `${durationInDays} Day${durationInDays > 1 ? 's' : ''}`,
    budget_estimate: trip.per_person_budget || 0,
    author_name: author.author_name,
    author_avatar: author.author_avatar,
    // published_at is set by the DB with a default value
    itinerary_preview: events
      .sort((a, b) => a.itinerary_day - b.itinerary_day)
      .map(e => ({
        day: e.itinerary_day,
        title: e.event_name,
        description: `Activity during the ${e.itinerary_slot}.`
      })),
  };

  const { error: insertError } = await supabase
    .from('public_trips')
    .insert(publicTripObject);

  if (insertError) {
    throw new Error(`Failed to publish trip: ${insertError.message}`);
  }
}
