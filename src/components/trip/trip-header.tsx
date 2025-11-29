'use client';

import * as React from 'react';
import { Trip, UserProfile } from '@/lib/types';
import { ArrowLeft, CheckCircle, IndianRupee, Loader2, Settings, Share2, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import ItineraryTimeline from './itinerary-timeline';
import { ProposeActivityDialog } from './propose-activity-dialog';
import { AddMemberDialog } from './add-member-dialog';
import { differenceInDays, isPast, parseISO } from 'date-fns';
import { useAuth } from '@/providers/auth-provider';
import { publishTripToCommunity } from '@/lib/community';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

interface TripHeaderProps {
  trip: Trip & { members: UserProfile[] };
  onOpenExpenses: () => void;
  showTimeline?: boolean;
}

export default function TripHeader({ trip, onOpenExpenses, showTimeline = true }: TripHeaderProps) {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();

  const [proposalModalState, setProposalModalState] = React.useState<{
    isOpen: boolean;
    day?: number;
    slot?: string;
  }>({ isOpen: false });

  const [isAddMemberOpen, setIsAddMemberOpen] = React.useState(false);

  const [isPublishing, setIsPublishing] = React.useState(false);
  const [isPublished, setIsPublished] = React.useState(false);

  const duration = trip ? differenceInDays(
    parseISO(trip.end_date as unknown as string),
    parseISO(trip.start_date as unknown as string)
  ) + 1 : 1;

  const handleMilestoneClick = (day: number, timeSegment: string) => {
    setProposalModalState({ isOpen: true, day, slot: timeSegment });
  };
  
  const handleProposeClick = () => {
    setProposalModalState({ isOpen: true });
  };
  
  const handlePublish = async () => {
    if (!currentUser || !currentUser.user_metadata.full_name) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not verify your identity.' });
        return;
    }
    setIsPublishing(true);
    try {
        await publishTripToCommunity(trip.id, {
            author_name: currentUser.user_metadata.full_name,
            author_avatar: currentUser.user_metadata.avatar_url || '',
        });
        toast({
            title: 'Success!',
            description: 'Your trip has been published to the community showcase.',
            className: 'bg-green-600 text-white'
        });
        setIsPublished(true);
    } catch(error: any) {
        toast({ variant: 'destructive', title: 'Publishing Failed', description: error.message });
    } finally {
        setIsPublishing(false);
    }
  };

  const isAdmin = currentUser?.id === trip.admin_id;
  const isTripOver = isPast(parseISO(trip.end_date as unknown as string));
  const canPublish = isAdmin && isTripOver;

  return (
    <>
      <header className="relative z-40 w-full overflow-hidden border-b bg-background/80 backdrop-blur-sm h-48 flex flex-col justify-end py-4">
        <div className="container mx-auto px-4">
          <div className="absolute top-4 left-4">
            <Button asChild variant="ghost" size="icon" className="h-9 w-9 rounded-full bg-slate-800/60 hover:bg-slate-700/80 border border-white/10 text-white">
                <Link href="/dashboard">
                    <ArrowLeft className="w-5 h-5"/>
                </Link>
            </Button>
          </div>
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-headline font-bold text-white leading-tight">{trip.trip_name}</h1>
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <div className="flex -space-x-2">
                  {trip.members.map((member) => (
                    <Tooltip key={member.uid}>
                      <TooltipTrigger asChild>
                        <Avatar className="h-9 w-9 border-2 border-background">
                          <AvatarImage src={member.Profile_Photo} alt={member.Name} />
                          <AvatarFallback>{member.Name?.charAt(0)}</AvatarFallback>
                        </Avatar>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>{member.Name}</p>
                      </TooltipContent>
                    </Tooltip>
                  ))}
                </div>
              </TooltipProvider>

              <Button variant="outline" size="icon" className="h-9 w-9" onClick={onOpenExpenses}>
                <IndianRupee className="h-4 w-4" />
                <span className="sr-only">Open Trip Wallet</span>
              </Button>
              
              {canPublish && (
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                             <Button variant="outline" size="icon" className="h-9 w-9" onClick={handlePublish} disabled={isPublishing || isPublished}>
                                {isPublishing ? <Loader2 className="h-4 w-4 animate-spin" /> : isPublished ? <CheckCircle className="h-4 w-4 text-green-500"/> : <Share2 className="h-4 w-4" />}
                             </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                           <p>{isPublished ? 'Published to community!' : 'Publish to community showcase'}</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
              )}

              <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => setIsAddMemberOpen(true)}>
                <UserPlus className="h-4 w-4" />
                <span className="sr-only">Add Members</span>
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="h-9 w-9">
                    <Settings className="h-4 w-4" />
                    <span className="sr-only">Trip Settings</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Update Trip Name</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setIsAddMemberOpen(true)}>Add Members</DropdownMenuItem>
                  <DropdownMenuItem>Remove Members</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          
          <div className="absolute top-4 left-1/2 -translate-x-1/2">
            <Button
              onClick={handleProposeClick}
              className="font-bold text-sm bg-primary/90 text-primary-foreground hover:bg-primary/100 shadow-lg animate-button-glow transition-all"
            >
              Propose Activity
            </Button>
          </div>


          {showTimeline && (
            <ItineraryTimeline duration={duration} onMilestoneClick={handleMilestoneClick} />
          )}

        </div>
      </header>
      <ProposeActivityDialog
        isOpen={proposalModalState.isOpen}
        setIsOpen={(open) => setProposalModalState({ isOpen: open })}
        day={proposalModalState.day}
        timeSegment={proposalModalState.slot}
        tripId={trip.id}
      />
      <AddMemberDialog
        isOpen={isAddMemberOpen}
        setIsOpen={setIsAddMemberOpen}
        tripId={trip.id}
      />
    </>
  );
}
