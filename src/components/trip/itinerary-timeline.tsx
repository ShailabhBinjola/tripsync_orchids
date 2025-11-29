'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ItineraryTimelineProps {
  duration: number; // in days
  onMilestoneClick: (day: number, timeSegment: string) => void;
}

const timeSegments = ['morning', 'afternoon', 'evening', 'night'];

export default function ItineraryTimeline({ duration, onMilestoneClick }: ItineraryTimelineProps) {
  const dayArray = Array.from({ length: duration }, (_, i) => i + 1);

  return (
    <div className="w-full overflow-x-auto no-scrollbar pb-2">
      <div className="flex w-max min-w-full justify-center mx-auto">
        <div className="flex items-start gap-8">
          {dayArray.map((day) => (
            <div key={day} className="flex flex-col items-center flex-shrink-0">
              <div className="text-slate-400 font-bold tracking-tight text-sm mb-2">Day {day}</div>
              <div className="flex items-center gap-3">
                {timeSegments.map((segment) => (
                  <div
                    key={`${day}-${segment}`}
                    onClick={() => onMilestoneClick(day, segment)}
                    className="flex flex-col items-center group cursor-pointer flex-shrink-0"
                  >
                    <div
                      className={cn(
                        'w-9 h-9 rounded-full border flex items-center justify-center transition-all duration-300 shadow-lg',
                        'bg-slate-800/60 border-white/10 text-slate-400 hover:border-orange-500/50 hover:text-white hover:bg-slate-700'
                      )}
                    >
                      <Plus className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mt-2 group-hover:text-orange-400 capitalize">
                      {segment}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
