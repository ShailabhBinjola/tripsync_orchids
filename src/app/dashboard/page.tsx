
'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { PlusCircle, Loader2 } from 'lucide-react';
import Header from '@/components/layout/header';
import { Trip, UserProfile } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { format, parseISO } from 'date-fns';
import DashboardEmptyState from '@/components/dashboard/empty-state';
import { supabase } from '@/lib/supabase';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { NewTripPage } from '../trips/new/page';
import { useAuth } from '@/providers/auth-provider';


// This type combines Trip with its full member profiles
type TripWithMembers = Trip & { members: UserProfile[] };

function TripCardSkeleton() {
    return (
        <Card className="flex flex-col">
            <CardHeader className="p-0">
                <Skeleton className="h-48 w-full rounded-t-lg" />
            </CardHeader>
            <CardContent className="flex-1 pt-6">
                <Skeleton className="h-6 w-3/4 mb-2" />
                <Skeleton className="h-4 w-1/2" />
            </CardContent>
            <CardFooter className="flex justify-between items-center">
                <div className="flex items-center -space-x-2">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-8 w-8 rounded-full" />
                </div>
                <Skeleton className="h-9 w-20" />
            </CardFooter>
        </Card>
    );
}

function DashboardContent() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  // THE BOUNCER LOGIC
  React.useEffect(() => {
    if (!authLoading && !user) {
      router.replace('/'); // Kick out if not logged in
    }
  }, [user, authLoading, router]);


  const { toast } = useToast();
  const searchParams = useSearchParams();

  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);
  const [trips, setTrips] = React.useState<TripWithMembers[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    if (searchParams.get('action') === 'create') {
      setIsCreateModalOpen(true);
      // Clean the URL
      router.replace('/dashboard', { scroll: false });
    }
  }, [searchParams, router]);


  React.useEffect(() => {
    if (authLoading) {
      setIsLoading(true);
      return;
    }

    if (!user) {
      setIsLoading(false);
      setTrips([]);
      return;
    }

    setIsLoading(true);

    async function fetchDashboardData() {
        if (!user || !user.id || !user.email) return;

        try {
            // Fetch trips the user is a member of with a single relational query
            const { data: memberEntries, error: memberError } = await supabase
                .from('trip_members')
                .select(`
                    trip:trips!inner (
                        *,
                        members:trip_members (
                            role,
                            profile:profiles (
                                id,
                                name,
                                avatar_url
                            )
                        )
                    )
                `)
                .eq('user_id', user.id);

            if (memberError) throw memberError;

            const userTrips = memberEntries.map((row: any) => {
                const trip = row.trip;
                return {
                    ...trip,
                    members: trip.members.map((m: any) => ({
                        uid: m.profile.id,
                        Name: m.profile.name,
                        Profile_Photo: m.profile.avatar_url,
                        role: m.role
                    }))
                };
            }) as TripWithMembers[];
            setTrips(userTrips);

        } catch (error: any) {
            console.error("Error fetching dashboard data:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not load your dashboard.' });
        } finally {
            setIsLoading(false);
        }
    }
    
    fetchDashboardData();
    
    // Set up Supabase real-time subscriptions
    const allTablesChannel = supabase.channel('public-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'trips' }, () => fetchDashboardData())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'trip_members' }, () => fetchDashboardData())
      .subscribe();

    return () => {
        supabase.removeChannel(allTablesChannel);
    }
  }, [user, authLoading, toast]);

    // Show a spinner while checking ID (prevents flashing private content)
    if (authLoading || isLoading) {
      return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1 bg-muted/20">
                <div className="container mx-auto px-4 py-8">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
                        <div>
                            <Skeleton className="h-9 w-64 mb-2" />
                            <Skeleton className="h-5 w-80" />
                        </div>
                    </div>
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        <TripCardSkeleton />
                        <TripCardSkeleton />
                        <TripCardSkeleton />
                    </div>
                </div>
            </main>
        </div>
      )
    }

    // If finished loading but no user, return null (Redirect is happening)
    if (!user) return null;


  return (
    <>
      <NewTripPage isOpen={isCreateModalOpen} setIsOpen={setIsCreateModalOpen} />
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 bg-muted/20">
          <div className="container mx-auto px-4 py-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
              <div>
                <h1 className="text-3xl font-headline font-bold">Welcome, {user?.user_metadata.full_name?.split(' ')[0] || 'Adventurer'}!</h1>
                <p className="text-muted-foreground">Here are your upcoming and past adventures.</p>
              </div>
            </div>
            
            {trips.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {trips.map((trip) => (
                  <Card key={trip.id} className="flex flex-col hover:shadow-lg transition-shadow">
                    <CardHeader className="p-0">
                      <Link href={`/trips/${trip.id}`} className="block relative h-48 w-full">
                        <Image
                          src={trip.coverImageUrl || `https://picsum.photos/seed/${trip.id}/400/250`}
                          alt={`Cover image for trip to ${trip.trip_location}`}
                          fill
                          className="object-cover rounded-t-lg"
                          data-ai-hint="travel destination"
                        />
                      </Link>
                    </CardHeader>
                    <CardContent className="flex-1 pt-6">
                      <CardTitle className="font-headline text-xl mb-2">
                        <Link href={`/trips/${trip.id}`} className="hover:text-primary transition-colors">
                          {trip.trip_name}
                        </Link>
                      </CardTitle>
                      <CardDescription>
                        {format(parseISO(trip.start_date as unknown as string), 'MMM d, yyyy')} - {format(parseISO(trip.end_date as unknown as string), 'MMM d, yyyy')}
                      </CardDescription>
                    </CardContent>
                    <CardFooter className="flex justify-between items-center">
                      <div className="flex items-center -space-x-2">
                        {trip.members.map((member: UserProfile) => (
                          <Avatar key={member.uid} className="h-8 w-8 border-2 border-card">
                            <AvatarImage src={member.Profile_Photo} />
                            <AvatarFallback>{member.Name?.charAt(0)}</AvatarFallback>
                          </Avatar>
                        ))}
                      </div>
                      <Button asChild variant="secondary" size="sm">
                        <Link href={`/trips/${trip.id}`}>View Trip</Link>
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            ) : (
              !authLoading && user && <DashboardEmptyState />
            )}
          </div>
        </main>
      </div>
    </>
  );
}

export default function DashboardPage() {
  return (
    <React.Suspense fallback={<TripCardSkeleton/>}>
      <DashboardContent/>
    </React.Suspense>
  )
}
