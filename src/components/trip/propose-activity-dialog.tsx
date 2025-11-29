'use client';

import * as React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, Calendar, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useAuth } from '@/providers/auth-provider';

interface ProposeActivityDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  day?: number;
  timeSegment?: string;
  tripId: string;
  onSuccess?: () => void;
}

const timeSegments = ['morning', 'afternoon', 'evening', 'night'];

export function ProposeActivityDialog({ isOpen, setIsOpen, day, timeSegment, tripId, onSuccess }: ProposeActivityDialogProps) {
  const { toast } = useToast();
  const { user } = useAuth();

  const [eventName, setEventName] = React.useState('');
  const [selectedDay, setSelectedDay] = React.useState(day || 1);
  const [selectedSegment, setSelectedSegment] = React.useState(timeSegment || 'morning');
  
  React.useEffect(() => {
    if (isOpen) {
      setEventName('');
      setSelectedDay(day || 1);
      setSelectedSegment(timeSegment || 'morning');
    }
  }, [isOpen, day, timeSegment]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !tripId) {
      toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to propose an activity.' });
      return;
    }
    if (!eventName.trim()) {
      toast({ variant: 'destructive', title: 'Missing Name', description: 'Please enter a name for the activity.' });
      return;
    }

    try {
        const newEvent = {
            trip_id: tripId,
            event_name: eventName,
            itinerary_day: selectedDay,
            itinerary_slot: selectedSegment as any,
            proposed_by: user.id,
            is_finalized: false,
        };

        const { error } = await supabase.from('events').insert(newEvent);
        if (error) throw error;

        toast({
          title: "Activity Proposed!",
          description: `"${eventName}" has been added to the list for voting.`,
        });

        if (onSuccess) {
          onSuccess();
        }
        setIsOpen(false);

    } catch (error: any) {
        console.error("Error proposing activity:", error.message || error.details || error);
        toast({ variant: 'destructive', title: 'Failed to Propose', description: error.message });
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Propose an Activity</DialogTitle>
           {day && timeSegment ? (
              <DialogDescription className="flex items-center gap-4 pt-2">
                 <span className="flex items-center gap-1.5 text-sm text-foreground font-semibold"><Calendar className="w-4 h-4 text-muted-foreground"/> Day {day}</span>
                 <span className="flex items-center gap-1.5 text-sm text-foreground font-semibold capitalize"><Clock className="w-4 h-4 text-muted-foreground"/> {timeSegment}</span>
              </DialogDescription>
            ) : (
              <DialogDescription>
                Found something cool? Add it to the list for the group to vote on.
              </DialogDescription>
            )}
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-2">
                <Label htmlFor="place-search">Activity or Place Name</Label>
                <Input 
                  id="place-search" 
                  placeholder="e.g., Kinkaku-ji Temple"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)} 
                />
            </div>

            {!day && !timeSegment && (
                 <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="day">Day</Label>
                        <Input id="day" type="number" value={selectedDay} onChange={e => setSelectedDay(Number(e.target.value))} min="1" />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="time-segment">Time of Day</Label>
                        <Select value={selectedSegment} onValueChange={setSelectedSegment}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a time..." />
                          </SelectTrigger>
                          <SelectContent>
                            {timeSegments.map(segment => (
                              <SelectItem key={segment} value={segment} className="capitalize">{segment.charAt(0).toUpperCase() + segment.slice(1)}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                    </div>
                </div>
            )}
           
            <Button type="submit" className="w-full">
                <PlusCircle className="mr-2 h-4 w-4" />
                Propose Activity
            </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
