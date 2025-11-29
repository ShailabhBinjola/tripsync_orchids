
'use client';

import Link from 'next/link';
import { ArrowLeft, MessageSquareText, Plane, X } from 'lucide-react';
import { UserNav } from './user-nav';
import { Button } from '../ui/button';
import { Trip } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Skeleton } from '../ui/skeleton';

type ProposalsHeaderProps = {
    trip: Trip | null;
    isChatOpen: boolean;
    setIsChatOpen: (isOpen: boolean) => void;
};

export default function ProposalsHeader({ trip, isChatOpen, setIsChatOpen }: ProposalsHeaderProps) {
  const router = useRouter();
  const unreadMessages = 3; // Mock unread messages

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className={cn("container flex h-14 items-center transition-all duration-300 ease-in-out", isChatOpen && "pr-[380px]")}>
          
          <Button variant="ghost" size="icon" onClick={() => router.push(trip ? `/trips/${trip.id}` : '/dashboard')} className="mr-2">
            <ArrowLeft className="w-5 h-5" />
            <span className="sr-only">Back</span>
          </Button>
            
          {trip ? (
            <Link href="/" className="flex items-center gap-2 font-bold font-headline text-lg">
                <Plane className="w-6 h-6 text-primary" />
                <span className="hidden sm:inline">TripSync</span>
            </Link>
          ): (
            <Skeleton className="h-6 w-32" />
          )}
          
          <div className={cn("flex flex-1 items-center justify-end space-x-2")}>
            <Button variant="ghost" size="icon" onClick={() => setIsChatOpen(!isChatOpen)}>
                {isChatOpen ? <X className="w-5 h-5" /> :<MessageSquareText className="w-5 h-5" />}
                <span className="sr-only">Toggle Group Chat</span>
            </Button>
            <nav className="flex items-center space-x-1">
              <UserNav />
            </nav>
          </div>
        </div>
      </header>

      {/* Floating Chat Button when panel is closed */}
      {!isChatOpen && (
        <div className="fixed top-1/2 right-0 z-50 -translate-y-1/2">
          <Button 
            size="lg"
            className="h-auto py-4 pl-4 pr-5 rounded-r-none rounded-l-full shadow-lg relative"
            onClick={() => setIsChatOpen(true)}
          >
            <MessageSquareText className="w-6 h-6" />
            {unreadMessages > 0 && (
              <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-destructive text-xs font-bold text-destructive-foreground">
                {unreadMessages}
              </span>
            )}
          </Button>
        </div>
      )}
    </>
  );
}
