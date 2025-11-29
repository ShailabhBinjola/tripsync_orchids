
'use client';

import { notFound, useParams, useRouter } from 'next/navigation';
import ActivityCard from '@/components/itinerary/activity-card';
import ProposalsHeader from '@/components/layout/proposals-header';
import { useState, useEffect } from 'react';
import GroupChatPanel from '@/components/trip/group-chat-panel';
import { cn } from '@/lib/utils';
import { Trip, TripEvent, TripMember, UserProfile } from '@/lib/types';
import { supabase } from '@/lib/supabase';
import { Skeleton } from '@/components/ui/skeleton';

function ProposalsPageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-6">
      <div className="mb-6 text-center">
        <Skeleton className="h-9 w-72 mx-auto mb-2" />
        <Skeleton className="h-5 w-96 mx-auto" />
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}

function CardSkeleton() {
    return (
        <div className="flex flex-col space-y-3">
            <Skeleton className="h-48 w-full rounded-lg" />
            <div className="space-y-2 pt-1">
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-10 w-full" />
                 <Skeleton className="h-8 w-full" />
            </div>
        </div>
    )
}

// NOTE: This page is now effectively deprecated by the new dashboard view on the main trip page.
// It is kept for routing purposes but should be considered for removal.
export default function ProposalsPage() {
    const router = useRouter();
    const params = useParams();
    const tripId = params.tripId as string;

    useEffect(() => {
        if(tripId) {
            // Redirect to the main trip page, which now handles proposals
            router.replace(`/trips/${tripId}?view=proposals`);
        }
    }, [tripId, router]);
    
    // Render a loading state while redirecting
    return (
        <div className="flex flex-col min-h-screen bg-muted/20">
            <ProposalsHeader trip={null} isChatOpen={false} setIsChatOpen={() => {}} />
             <main className="flex-1 py-6">
                <ProposalsPageSkeleton />
             </main>
        </div>
    )
}
