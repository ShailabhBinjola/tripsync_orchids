'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Header from '@/components/layout/header';
import { motion } from 'framer-motion';
import { PublicTrip } from '@/lib/types';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Rocket, Copy, X, Calendar, DollarSign, User, Star, PlusCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';


function PublicTripCard({ trip, onClick }: { trip: PublicTrip; onClick: () => void }) {
  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="relative w-72 h-96 flex-shrink-0 cursor-pointer overflow-hidden rounded-xl group"
      onClick={onClick}
    >
      <Image
        src={trip.image_url}
        alt={trip.title}
        fill
        className="object-cover transition-transform duration-500 group-hover:scale-105"
        data-ai-hint="travel location"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
      <div className="absolute bottom-0 left-0 p-4 text-white">
        <h3 className="text-xl font-headline font-bold">{trip.title}</h3>
        <p className="text-sm font-bold mt-1">
          From ${trip.budget_estimate}
        </p>
      </div>
    </motion.div>
  );
}

function ItineraryDetailModal({
  trip,
  isOpen,
  setIsOpen,
}: {
  trip: PublicTrip | null;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}) {
  if (!trip) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="p-0 max-w-2xl w-[95vw] h-[90vh] flex flex-col bg-slate-900/90 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/50 rounded-2xl">
        <DialogClose className="absolute right-4 top-4 z-50 h-8 w-8 rounded-full bg-black/50 text-white hover:bg-black/70">
          <X className="w-4 h-4" />
        </DialogClose>
        
        <div className="relative h-56 w-full flex-shrink-0">
          <Image src={trip.image_url} alt={trip.title} fill className="object-cover rounded-t-2xl" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 p-6">
            <DialogTitle asChild>
                <h2 className="text-3xl font-headline font-bold text-white shadow-lg">{trip.title}</h2>
            </DialogTitle>
             {trip.author_name && (
                <div className="flex items-center gap-2 mt-2">
                    <Avatar className="h-6 w-6">
                        <AvatarImage src={trip.author_avatar} />
                        <AvatarFallback>{trip.author_name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <p className="text-xs text-white/80 font-semibold">Shared by {trip.author_name}</p>
                </div>
            )}
          </div>
           <div className="absolute top-4 left-4 flex gap-2">
             <Badge className="bg-black/50 border-white/20 text-white backdrop-blur-sm">
                <Calendar className="w-3 h-3 mr-1.5"/>
                {trip.duration}
             </Badge>
             <Badge className="bg-black/50 border-white/20 text-white backdrop-blur-sm">
                <DollarSign className="w-3 h-3 mr-1.5"/>
                {trip.budget_estimate} / person
             </Badge>
           </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="relative px-6 py-4 space-y-8">
            {/* The Vertical Line */}
            <div className="absolute left-9 top-4 bottom-4 w-0.5 bg-slate-700/50" />

            {trip.itinerary_preview.map((item, index) => (
              <div key={`${item.day}-${index}`} className="relative flex items-start gap-4">
                <div className="relative z-10 flex-shrink-0">
                    <div className="h-6 w-6 flex items-center justify-center rounded-full bg-slate-800 border-2 border-slate-600">
                      <div className="h-3 w-3 rounded-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.7)]" />
                    </div>
                </div>
                <div className="flex-1 bg-slate-800/50 p-4 rounded-xl border border-white/10 min-w-0">
                  <h4 className="text-orange-400 font-bold text-xs uppercase tracking-wider mb-1">Day {item.day}</h4>
                  <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                  <p className="text-slate-400 text-sm mt-1">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
        
        <DialogFooter className="p-6 mt-auto border-t border-white/10">
          <Button className="w-full text-base font-bold h-12 bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 transition-opacity">
            <Copy className="mr-2 h-5 w-5" />
            Use as Trip Template
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


function PublicTripsShowcase() {
  const [publicTrips, setPublicTrips] = React.useState<PublicTrip[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedTrip, setSelectedTrip] = React.useState<PublicTrip | null>(null);

  React.useEffect(() => {
    const fetchPublicTrips = async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
            .from('public_trips')
            .select('*')
            .order('published_at', { ascending: false });
        if (error) throw error;
        setPublicTrips(data as PublicTrip[]);
      } catch (error) {
        console.error("Error fetching public trips: ", error);
        setPublicTrips([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPublicTrips();
  }, []);

  if (loading) {
    return (
        <div className="py-8 space-y-6">
            <div className="flex gap-6">
                <Skeleton className="w-72 h-96 rounded-xl" />
                <Skeleton className="w-72 h-96 rounded-xl opacity-80" />
                <Skeleton className="w-72 h-96 rounded-xl opacity-60" />
                <Skeleton className="w-72 h-96 rounded-xl opacity-40" />
            </div>
            <div className="flex gap-6">
                <Skeleton className="w-72 h-96 rounded-xl" />
                <Skeleton className="w-72 h-96 rounded-xl opacity-80" />
                <Skeleton className="w-72 h-96 rounded-xl opacity-60" />
                <Skeleton className="w-72 h-96 rounded-xl opacity-40" />
            </div>
        </div>
    );
  }
  
  if (publicTrips.length === 0) {
    return null;
  }

  const firstRow = publicTrips.slice(0, Math.ceil(publicTrips.length / 2));
  const secondRow = publicTrips.slice(Math.ceil(publicTrips.length / 2));

  return (
    <>
      <div className="relative w-full overflow-hidden py-8">
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent z-10" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-background to-transparent z-10" />
        <motion.div
          className="flex gap-6"
          animate={{ x: ['0%', '-100%'] }}
          transition={{
            ease: 'linear',
            duration: 40,
            repeat: Infinity,
          }}
        >
          {[...firstRow, ...firstRow].map((trip, i) => (
            <PublicTripCard key={`first-${i}-${trip.id}`} trip={trip} onClick={() => setSelectedTrip(trip)} />
          ))}
        </motion.div>
        <motion.div
          className="flex gap-6 mt-6"
          animate={{ x: ['-100%', '0%'] }}
          transition={{
            ease: 'linear',
            duration: 40,
            repeat: Infinity,
          }}
        >
          {[...secondRow, ...secondRow].map((trip, i) => (
            <PublicTripCard key={`second-${i}-${trip.id}`} trip={trip} onClick={() => setSelectedTrip(trip)} />
          ))}
        </motion.div>
      </div>
      <ItineraryDetailModal trip={selectedTrip} isOpen={!!selectedTrip} setIsOpen={() => setSelectedTrip(null)} />
    </>
  );
}

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const handleCtaClick = () => {
    if (user) {
      router.push('/trips/new');
    } else {
      router.push(`/login?redirect=${encodeURIComponent('/dashboard?action=create')}`);
    }
  };
  
  const displayName = user?.user_metadata.full_name?.split(' ')[0];

  return (
    <div className="relative flex flex-col min-h-screen bg-background text-white">
      <Header />
      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 pt-16 -mt-14">
        
        <h1 className="text-5xl md:text-7xl font-headline font-bold tracking-tight bg-gradient-to-br from-white to-slate-400 bg-clip-text text-transparent">
          {user ? `Welcome, ${displayName || 'Adventurer'}!` : "TripSync"}
        </h1>
        <p className="mt-4 max-w-2xl text-lg md:text-xl text-slate-300/80">
          {user ? "Where will your next story begin?" : "Collaborative trip planning made easy. Your next adventure starts here."}
        </p>

        {!loading && (
           <Button onClick={handleCtaClick} size="lg" className="mt-8 font-bold text-base bg-orange-500 text-white hover:bg-orange-600 shadow-lg shadow-orange-500/20 transition-all hover:shadow-xl hover:shadow-orange-500/40 transform hover:-translate-y-0.5">
              <PlusCircle className="mr-2 h-5 w-5"/>
              {user ? "Start a New Adventure" : "Start Planning"}
          </Button>
        )}
      </main>

      <PublicTripsShowcase />
    </div>
  );
}
