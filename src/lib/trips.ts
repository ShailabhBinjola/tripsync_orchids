
'use client';

import { supabase } from './supabase';
import { Trip, TripMember } from './types';

interface TripFormData {
  trip_name: string;
  trip_location: string;
  start_date: Date;
  end_date: Date;
  per_person_budget?: number;
  pending_invitations?: string[];
}

export async function createTrip(formData: TripFormData, creatorUid: string): Promise<string> {
  if (!creatorUid) {
    throw new Error('User is not authenticated.');
  }
  
  if (formData.per_person_budget && (formData.per_person_budget < 0 || isNaN(formData.per_person_budget))) {
    throw new Error('Please enter a valid budget amount.');
  }
  
  const payload = {
    name: formData.trip_name,
    location: formData.trip_location,
    start_dt: formData.start_date.toISOString(),
    end_dt: formData.end_date.toISOString(),
    invites: formData.pending_invitations || [],
    budget: Number(formData.per_person_budget) || 0
  };

  console.log("RPC Payload for create_trip_with_admin:", payload);

  const { data, error } = await supabase.rpc('create_trip_with_admin', payload);

  if (error) {
    console.error('Error creating trip via RPC:', error.message || error.details || error);
    throw new Error(`Failed to create trip: ${error.message}`);
  }
  
  if (!data) {
    throw new Error('Failed to create trip, RPC did not return a trip ID.');
  }

   return data;
}


export async function sendInvites(tripId: string, emails: string[]) {
  if (!emails || emails.length === 0) {
    console.log('No invites to process. Skipping.');
    return;
  }

  console.log('Sending invites via RPC...', emails);

  const { error } = await supabase.rpc('send_trip_invites', { 
    p_trip_id: tripId, 
    p_invites: emails 
  });

  if (error) {
    console.error('Error sending invites:', error.message || error);
    throw error;
  }

  console.log('Invites sent successfully.');
}


export async function acceptInvite(tripId: string, userId: string, userEmail: string) {
    const { error } = await supabase.rpc('accept_trip_invite', {
        p_trip_id: tripId,
        p_user_id: userId,
        p_user_email: userEmail
    });

    if (error) {
        console.error("Error accepting invite via RPC:", error.message);
        throw new Error(`Failed to accept invite: ${error.message}`);
    }
}
