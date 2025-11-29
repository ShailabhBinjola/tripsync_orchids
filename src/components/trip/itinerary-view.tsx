
'use client'

import { TripEvent } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Clock, MapPin } from 'lucide-react';
import Image from 'next/image';
import { format, parseISO } from 'date-fns';

interface ItineraryViewProps {
  events: TripEvent[];
  startDate: string | Date;
}

const slotOrder = ['morning', 'afternoon', 'evening', 'night'];

export default function ItineraryView({ events, startDate }: ItineraryViewProps) {
  if (events.length === 0) {
    return (
      <div className="text-center py-16 border-2 border-dashed rounded-lg">
        <h2 className="text-2xl font-semibold">Itinerary Under Construction</h2>
        <p className="text-muted-foreground mt-2">Approved activities will appear here once the trip admin finalizes them.</p>
      </div>
    );
  }

  // Group events by day, then sort slots
  const groupedByDay = events.reduce((acc, event) => {
    const day = event.itinerary_day;
    if (!acc[day]) {
      acc[day] = [];
    }
    acc[day].push(event);
    return acc;
  }, {} as Record<number, TripEvent[]>);

  Object.keys(groupedByDay).forEach(day => {
    groupedByDay[Number(day)].sort((a, b) => slotOrder.indexOf(a.itinerary_slot) - slotOrder.indexOf(b.itinerary_slot));
  });

  const parsedStartDate = typeof startDate === 'string' ? parseISO(startDate) : startDate;

  return (
    <div className="space-y-12 w-full">
      {Object.entries(groupedByDay).sort(([dayA], [dayB]) => Number(dayA) - Number(dayB)).map(([day, dayEvents]) => {
        const dayDate = new Date(parsedStartDate);
        dayDate.setDate(dayDate.getDate() + Number(day) - 1);
        
        return (
          <div key={day} className="relative">
            {/* Timeline Line */}
            <div className="absolute left-5 top-2 h-full w-0.5 bg-border -translate-x-1/2" />
            
            <div className="flex items-center gap-4 mb-8">
              <div className="relative z-10 flex items-center justify-center h-10 w-10 rounded-full bg-primary text-primary-foreground font-bold">
                {day}
              </div>
              <div>
                <h2 className="text-2xl font-headline font-bold">Day {day}</h2>
                <p className="text-muted-foreground font-semibold">{format(dayDate, 'EEEE, MMMM d')}</p>
              </div>
            </div>

            <div className="space-y-8 ml-5 pl-8">
              {dayEvents.map(event => (
                <div key={event.id} className="relative">
                  <div className="absolute -left-10 top-1.5 h-3 w-3 rounded-full bg-primary z-10" />
                  <Card>
                    <div className="grid md:grid-cols-3">
                      <div className="md:col-span-1 relative h-40 md:h-full min-h-[150px]">
                        <Image
                          src={event.event_photo_url || `https://picsum.photos/seed/${event.id}/400/300`}
                          alt={event.event_name}
                          fill
                          className="object-cover rounded-t-lg md:rounded-l-lg md:rounded-r-none"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <CardHeader>
                          <CardTitle className="font-headline text-xl">{event.event_name}</CardTitle>
                          <CardDescription className="capitalize flex items-center gap-2 pt-1">
                             <Clock className="w-4 h-4" /> {event.itinerary_slot}
                          </CardDescription>
                        </CardHeader>
                        {event.address && (
                            <CardContent>
                                <div className="flex items-start gap-2 text-sm text-muted-foreground">
                                    <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                                    <span>{event.address}</span>
                                </div>
                            </CardContent>
                        )}
                      </div>
                    </div>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
