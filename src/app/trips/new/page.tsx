'use client';

import * as React from 'react';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar as CalendarIcon, PlusCircle, X, Mail, Phone, UserPlus } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { createTrip, sendInvites } from '@/lib/trips';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuth } from '@/providers/auth-provider';

type InviteMode = 'email' | 'phone';

interface NewTripPageProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

export function NewTripPage({ isOpen, setIsOpen }: NewTripPageProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const [tripName, setTripName] = React.useState('');
  const [destination, setDestination] = React.useState('');
  const [startDate, setStartDate] = React.useState<Date>();
  const [endDate, setEndDate] = React.useState<Date>();
  const [budget, setBudget] = React.useState('');
  
  const [inviteMode, setInviteMode] = React.useState<InviteMode>('email');
  const [invites, setInvites] = React.useState<string[]>([]);
  const [currentInvite, setCurrentInvite] = React.useState('');

  const handleAddInvite = () => {
    if (currentInvite.trim() && !invites.includes(currentInvite.trim())) {
      setInvites([...invites, currentInvite.trim()]);
      setCurrentInvite('');
    }
  };

  const handleRemoveInvite = (inviteToRemove: string) => {
    setInvites(invites.filter((invite) => invite !== inviteToRemove));
  };
  
  const resetForm = () => {
    setTripName('');
    setDestination('');
    setStartDate(undefined);
    setEndDate(undefined);
    setBudget('');
    setInvites([]);
    setCurrentInvite('');
  }
  
  const handleOpenChange = (open: boolean) => {
    if (!open) {
      resetForm();
    }
    setIsOpen(open);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be logged in to create a trip.' });
      return;
    }
    
    if (!startDate || !endDate || !tripName || !destination) {
        toast({ variant: 'destructive', title: 'Missing Information', description: 'Please fill out all required fields.' });
        return;
    }

    const perPersonBudget = parseFloat(budget);

    const formData = {
      trip_name: tripName,
      trip_location: destination,
      start_date: startDate,
      end_date: endDate,
      per_person_budget: isNaN(perPersonBudget) ? 0 : perPersonBudget,
      pending_invitations: invites,
    };

    try {
      const tripId = await createTrip(formData, user.id);
      toast({ title: 'Trip Created!', description: `Your new trip to ${destination} is ready.` });
      
      handleOpenChange(false);
      router.push(`/trips/${tripId}`);

    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error Creating Trip', description: error.message });
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle className="text-3xl font-headline">Create a New Trip</DialogTitle>
              <DialogDescription>Let's get your next adventure on the books.</DialogDescription>
            </DialogHeader>
            
              <form onSubmit={handleSubmit} className="space-y-6 py-4 max-h-[70vh] overflow-y-auto pr-4">
                <div className="grid gap-2">
                  <Label htmlFor="trip-name">Trip Name</Label>
                  <Input id="trip-name" placeholder="e.g., Kyoto Adventure" value={tripName} onChange={(e) => setTripName(e.target.value)} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="destination">Trip Location</Label>
                  <Input id="destination" placeholder="e.g., Kyoto, Japan" value={destination} onChange={(e) => setDestination(e.target.value)} />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Start Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={'outline'}
                          className={cn('w-full justify-start text-left font-normal', !startDate && 'text-muted-foreground')}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {startDate ? format(startDate, 'PPP') : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar mode="single" selected={startDate} onSelect={setStartDate} initialFocus />
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="grid gap-2">
                    <Label>End Date</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          variant={'outline'}
                          className={cn('w-full justify-start text-left font-normal', !endDate && 'text-muted-foreground')}
                        >
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {endDate ? format(endDate, 'PPP') : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0">
                        <Calendar mode="single" selected={endDate} onSelect={setEndDate} initialFocus />
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="budget">Approx. Estimated Budget Per Person</Label>
                  <Input id="budget" type="number" placeholder="e.g., 500" value={budget} onChange={(e) => setBudget(e.target.value)} />
                </div>

                <div className="grid gap-4 rounded-lg border p-4">
                  <div className='flex items-center justify-between'>
                    <Label htmlFor="invites" className="text-lg font-headline flex items-center gap-2"><UserPlus/> Invite Friends</Label>
                    <div className="flex items-center space-x-2">
                        <Phone className={`h-5 w-5 transition-colors ${inviteMode === 'phone' ? 'text-primary' : 'text-muted-foreground'}`} />
                        <Switch
                            id="invite-mode"
                            checked={inviteMode === 'email'}
                            onCheckedChange={(checked) => setInviteMode(checked ? 'email' : 'phone')}
                        />
                        <Mail className={`h-5 w-5 transition-colors ${inviteMode === 'email' ? 'text-primary' : 'text-muted-foreground'}`} />
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Input
                      id="invites"
                      type={inviteMode === 'email' ? 'email' : 'tel'}
                      placeholder={inviteMode === 'email' ? 'friend@example.com' : '+1 (555) 555-5555'}
                      value={currentInvite}
                      onChange={(e) => setCurrentInvite(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddInvite();
                        }
                      }}
                    />
                    <Button type="button" onClick={handleAddInvite}>Add</Button>
                  </div>

                  {invites.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {invites.map((invite) => (
                        <Badge key={invite} variant="secondary" className="flex items-center gap-1.5 pl-2 pr-1">
                          {invite}
                          <button
                            type="button"
                            onClick={() => handleRemoveInvite(invite)}
                            className="rounded-full hover:bg-muted-foreground/20 p-0.5"
                          >
                            <X className="h-3 w-3" />
                            <span className="sr-only">Remove {invite}</span>
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
                
                <Button type="submit" size="lg" className="w-full">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Create Trip
                </Button>
              </form>
        </DialogContent>
    </Dialog>
  );
}

export default function NewTripRedirectPage() {
    const router = useRouter();
    React.useEffect(() => {
        router.replace('/dashboard?action=create');
    }, [router]);
    return null;
}
