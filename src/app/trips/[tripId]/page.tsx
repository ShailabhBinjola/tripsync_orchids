
'use client';

import * as React from 'react';
import { useParams, notFound, useSearchParams, useRouter, usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/auth-provider';
import { IndianRupee, ArrowLeft, Loader2 } from 'lucide-react';

import { Trip, TripMember, UserProfile, TripEvent, Expense } from '@/lib/types';
import TripHeader from '@/components/trip/trip-header';
import { Skeleton } from '@/components/ui/skeleton';
import ItineraryView from '@/components/trip/itinerary-view';
import ExpenseSplitter from '@/components/expenses/expense-splitter';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import ActivityCard from '@/components/itinerary/activity-card';
import Header from '@/components/layout/header';
import ProposalShelf from '@/components/itinerary/proposal-shelf';
import GroupChatWidget from '@/components/trip/group-chat-widget';
import NewsFeed from '@/components/news/news-feed';


function TripPageSkeleton() {
    return (
        <div>
            <Header />
            <header className="sticky top-14 z-40 w-full border-b bg-background/80 backdrop-blur-sm">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex justify-between items-center">
                        <Skeleton className="h-9 w-64" />
                        <div className="flex items-center gap-2">
                            <div className="flex -space-x-2">
                                <Skeleton className="h-9 w-9 rounded-full" />
                                <Skeleton className="h-9 w-9 rounded-full" />
                            </div>
                            <Skeleton className="h-9 w-9" />
                        </div>
                    </div>
                </div>
            </header>
            <main className="py-8">
                <div className="container mx-auto px-4">
                     <Skeleton className="h-48 w-full mb-8" />
                     <Skeleton className="h-96 w-full" />
                </div>
            </main>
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


export default function TripPage() {
    const params = useParams();
    const tripId = params.tripId as string;
    const { user, loading: authLoading } = useAuth();
    
    const router = useRouter();
    const searchParams = useSearchParams();
    const pathname = usePathname();

    const [trip, setTrip] = React.useState<(Trip & { members: UserProfile[] }) | null>(null);
    const [events, setEvents] = React.useState<TripEvent[]>([]);
    const [expenses, setExpenses] = React.useState<Expense[]>([]);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState('');
    const [isExpensesOpen, setIsExpensesOpen] = React.useState(false);

    // THE BOUNCER LOGIC
    React.useEffect(() => {
        if (!authLoading && !user) {
            router.replace('/'); // Kick out if not logged in
        }
    }, [user, authLoading, router]);


    const viewMode = searchParams.get('view') === 'proposals' ? 'proposals' : 'dashboard';

    const switchView = (mode: 'dashboard' | 'proposals') => {
        const params = new URLSearchParams(searchParams.toString());
        if (mode === 'dashboard') {
            params.delete('view');
        } else {
            params.set('view', mode);
        }
        router.push(`${pathname}?${params.toString()}`);
    };
    
    const fetchTripData = React.useCallback(async () => {
        setLoading(true);
        try {
            const { data: tripData, error: tripError } = await supabase
                .from('trips')
                .select(`
                    *,
                    members:trip_members (
                        role,
                        profile:profiles ( id, name, avatar_url, email )
                    )
                `)
                .eq('id', tripId)
                .single();

            if (tripError) throw tripError;

            const formattedTrip = {
                ...tripData,
                members: tripData.members.map((m: any) => ({
                    uid: m.profile.id,
                    Name: m.profile.name,
                    Profile_Photo: m.profile.avatar_url,
                    Email: m.profile.email,
                    role: m.role
                }))
            };
            setTrip(formattedTrip as (Trip & { members: UserProfile[] }));

            const { data: eventsData, error: eventsError } = await supabase
                .from('events')
                .select('*')
                .eq('trip_id', tripId);
            if (eventsError) throw eventsError;
            setEvents(eventsData as TripEvent[]);

            const { data: expensesData, error: expensesError } = await supabase
                .from('expenses')
                .select('*')
                .eq('trip_id', tripId);
            if (expensesError) throw expensesError;
            setExpenses(expensesData as Expense[]);

        } catch (error: any) {
            console.error("Critical Trip Load Error:", error.message || error);
            setError('Trip not found or permission denied.');
        } finally {
            setLoading(false);
        }
    }, [tripId]);

    React.useEffect(() => {
        if (!tripId || !user) {
            if (!authLoading) setLoading(false);
            return;
        }

        fetchTripData();

        const allTablesChannel = supabase.channel(`trip-page-${tripId}`)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'trips', filter: `id=eq.${tripId}` }, fetchTripData)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'trip_members', filter: `trip_id=eq.${tripId}` }, fetchTripData)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'events', filter: `trip_id=eq.${tripId}` }, fetchTripData)
          .on('postgres_changes', { event: '*', schema: 'public', table: 'expenses', filter: `trip_id=eq.${tripId}` }, fetchTripData)
          .subscribe();

        return () => {
            supabase.removeChannel(allTablesChannel);
        };

    }, [tripId, user, authLoading, fetchTripData]);
    
    // Show a spinner while checking ID (prevents flashing private content)
    if (authLoading || loading) {
        return (
            <div className='flex h-screen w-full items-center justify-center bg-background'>
                <Loader2 className='h-8 w-8 animate-spin text-primary' />
            </div>
        )
    }

    // If finished loading but no user, return null (Redirect is happening)
    if (!user) return null;


    if (error || !trip) {
        return notFound();
    }
    
    const finalizedEvents = events.filter(e => e.is_finalized);
    const pendingProposals = events.filter(e => !e.is_finalized);

    return (
        <>
            <div className="flex flex-col min-h-screen">
                <Header />
                <TripHeader 
                  trip={trip} 
                  onOpenExpenses={() => setIsExpensesOpen(true)}
                  showTimeline={viewMode === 'dashboard'}
                />

                <main className="flex-1">
                    {viewMode === 'dashboard' ? (
                        <div className="container mx-auto px-4 py-8 animate-in fade-in">
                            <ProposalShelf 
                                tripId={tripId} 
                                proposals={pendingProposals} 
                                onClick={() => switchView('proposals')} 
                                onRefresh={fetchTripData}
                            />
                            
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-2xl font-bold text-foreground tracking-tight">Final Itinerary</h2>
                            </div>
                            <ItineraryView events={finalizedEvents} startDate={trip.start_date} />
                        </div>
                    ) : (
                         <div className="container mx-auto px-4 py-8 animate-in fade-in">
                            <div className="mb-6">
                                <Button variant="ghost" onClick={() => switchView('dashboard')} className="mb-4">
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Back to Itinerary
                                </Button>
                                <div className="text-center">
                                     <h1 className="text-3xl font-headline font-bold">Vote on Proposals</h1>
                                    <p className="text-muted-foreground">Set your interest level for each activity. The group's favorites get added to the itinerary!</p>
                                </div>
                            </div>
                            
                            {loading ? (
                                 <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                    <CardSkeleton />
                                    <CardSkeleton />
                                    <CardSkeleton />
                                  </div>
                            ) : pendingProposals.length > 0 ? (
                                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                    {pendingProposals.map(activity => (
                                      <ActivityCard
                                        key={activity.id}
                                        activity={activity}
                                        totalMembers={trip.members.length}
                                        tripId={tripId}
                                        tripAdminId={trip.admin_id}
                                      />
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16">
                                    <h2 className="text-2xl font-semibold">All caught up!</h2>
                                    <p className="text-muted-foreground mt-2">There are no pending proposals to vote on right now.</p>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="container mx-auto px-4 pb-12">
                        <div className="mt-12">
                            <NewsFeed destination={trip.trip_location} tripId={trip.id} />
                        </div>
                    </div>
                </main>
                 {tripId && <GroupChatWidget tripId={tripId} />}
            </div>
             <Dialog open={isExpensesOpen} onOpenChange={setIsExpensesOpen}>
              <DialogContent className="max-w-2xl h-[80vh] flex flex-col bg-slate-900/90 backdrop-blur-xl border border-white/10 text-white rounded-lg">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-bold flex items-center gap-2">
                    <IndianRupee className="w-6 h-6 text-orange-500" />
                    Trip Wallet
                  </DialogTitle>
                </DialogHeader>
                
                <div className="flex-1 overflow-y-auto pr-4 text-slate-100">
                   <ExpenseSplitter initialExpenses={expenses} members={trip.members} tripId={tripId} />
                </div>
              </DialogContent>
            </Dialog>
        </>
    );
}
