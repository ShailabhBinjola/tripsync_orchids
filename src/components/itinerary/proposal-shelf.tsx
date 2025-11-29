
'use client';

import * as React from 'react';
import Image from 'next/image';
import { TripEvent } from '@/lib/types';
import { ArrowRight, Plus, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { ProposeActivityDialog } from '../trip/propose-activity-dialog';
import { supabase } from '@/lib/supabase';
import { Skeleton } from '../ui/skeleton';

interface ProposalShelfProps {
  tripId: string;
  proposals: TripEvent[];
  onClick: () => void;
  onRefresh: () => void;
}

function MiniCard({ activity, onClick }: { activity: TripEvent; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      className="relative w-64 h-40 flex-shrink-0 group overflow-hidden rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-white/20 transition-transform duration-300 ease-in-out hover:scale-105 cursor-pointer"
    >
      <Image
        src={activity.event_photo_url || `https://picsum.photos/seed/${activity.id}/400/250`}
        alt={activity.event_name}
        fill
        className="object-cover"
        data-ai-hint="activity location"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent" />
      <div className="absolute bottom-0 left-0 p-3 text-white">
        <h4 className="font-bold text-base leading-tight truncate">{activity.event_name}</h4>
        {activity.avg_interest_percent !== undefined && (
          <Badge variant="destructive" className="mt-1.5 bg-orange-500/90 text-white border-none text-xs px-1.5 py-0.5">
            <Sparkles className="w-3 h-3 mr-1" />
            {activity.avg_interest_percent.toFixed(0)}% Group Interest
          </Badge>
        )}
      </div>
    </div>
  );
}

export default function ProposalShelf({ tripId, proposals, onClick, onRefresh }: ProposalShelfProps) {
  const [isProposeOpen, setIsProposeOpen] = React.useState(false);

  const handleSuccess = () => {
    setIsProposeOpen(false);
    onRefresh();
  };

  if (proposals.length === 0) {
    // A simplified view when there are no pending proposals
    return (
        <div className="mb-8">
             <div
                onClick={() => setIsProposeOpen(true)}
                className="cursor-pointer min-h-[10rem] rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 hover:border-orange-400 hover:text-orange-500 transition-colors"
            >
                <Plus className="w-8 h-8 mb-2" />
                <span className="text-sm font-bold">Propose an Activity</span>
                 <p className="text-xs mt-1">There are no pending proposals. Be the first!</p>
            </div>
             <ProposeActivityDialog
                isOpen={isProposeOpen}
                setIsOpen={setIsProposeOpen}
                onSuccess={handleSuccess}
                day={1}
                timeSegment="morning"
                tripId={tripId}
            />
        </div>
    );
  }

  return (
    <div className="mb-8 space-y-4">
      {/* Header Section */}
      <div className="flex items-center justify-between px-1">
         <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold font-headline text-slate-800 dark:text-white">
               Pending Proposals
            </h2>
            <span className="bg-orange-100 text-orange-600 text-xs font-bold px-2 py-1 rounded-full">
               {proposals.length} New
            </span>
         </div>
         
         <button onClick={onClick} className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-orange-500 transition-colors">
            View & Vote <ArrowRight className="w-4 h-4" />
         </button>
      </div>

      {/* The Scrollable Stream */}
      <ScrollArea className="w-full">
          <div className="flex gap-6 pb-4">
            {proposals.map(activity => (
              <MiniCard key={activity.id} activity={activity} onClick={onClick} />
            ))}

             {/* The 'Add New' Ghost Card at the end */}
             <div
                onClick={() => setIsProposeOpen(true)}
                className="cursor-pointer min-w-[200px] h-40 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 hover:border-orange-400 hover:text-orange-500 transition-colors"
            >
                <Plus className="w-8 h-8 mb-2" />
                <span className="text-sm font-bold">Propose Activity</span>
            </div>
          </div>
          <ScrollBar orientation="horizontal" />
      </ScrollArea>
       <ProposeActivityDialog
            isOpen={isProposeOpen}
            setIsOpen={setIsProposeOpen}
            onSuccess={handleSuccess}
            day={1}
            timeSegment="morning"
            tripId={tripId}
        />
    </div>
  );
}
