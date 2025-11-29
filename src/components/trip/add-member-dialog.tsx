'use client';

import * as React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, X, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { sendInvites } from '@/lib/trips'; // Updated import

type InviteMode = 'email' | 'phone';

interface AddMemberDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  tripId: string; // Pass tripId as a prop
}

export function AddMemberDialog({ isOpen, setIsOpen, tripId }: AddMemberDialogProps) {
  const { toast } = useToast();
  const [inviteMode, setInviteMode] = React.useState<InviteMode>('email');
  const [invites, setInvites] = React.useState<string[]>([]);
  const [currentInvite, setCurrentInvite] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleAddInvite = () => {
    if (currentInvite.trim() && !invites.includes(currentInvite.trim())) {
      setInvites([...invites, currentInvite.trim()]);
      setCurrentInvite('');
    }
  };

  const handleRemoveInvite = (inviteToRemove: string) => {
    setInvites(invites.filter((invite) => invite !== inviteToRemove));
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (invites.length === 0) {
      toast({
        variant: 'destructive',
        title: "No invites to send",
        description: "Please add at least one email or phone number.",
      });
      return;
    }
    
    setIsSubmitting(true);
    try {
      await sendInvites(tripId, invites);
      toast({
        title: "Invites Sent!",
        description: `Your invites have been processed. Existing users will be notified.`,
      });
      setInvites([]);
      setIsOpen(false);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: "Error Sending Invites",
        description: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Clear state when dialog closes
  React.useEffect(() => {
    if (!isOpen) {
      setInvites([]);
      setCurrentInvite('');
      setIsSubmitting(false);
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Members</DialogTitle>
          <DialogDescription>
            Invite friends by email. Existing users get an in-app notification.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className='flex items-center justify-between rounded-lg border p-3'>
                <p className="text-sm font-medium">Invite method</p>
                <div className="flex items-center space-x-2">
                    <Phone className={`h-5 w-5 transition-colors ${inviteMode === 'phone' ? 'text-primary' : 'text-muted-foreground'}`} />
                    <Switch
                        id="invite-mode"
                        checked={inviteMode === 'email'}
                        onCheckedChange={(checked) => setInviteMode(checked ? 'email' : 'phone')}
                        aria-label="Toggle between inviting by phone or email"
                    />
                    <Mail className={`h-5 w-5 transition-colors ${inviteMode === 'email' ? 'text-primary' : 'text-muted-foreground'}`} />
                </div>
              </div>
          
          <div className="flex gap-2">
            <Input
              id="invites-input"
              type={inviteMode === 'email' ? 'email' : 'tel'}
              placeholder={inviteMode === 'email' ? 'friend@example.com' : '+15555555555'}
              value={currentInvite}
              onChange={(e) => setCurrentInvite(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddInvite();
                }
              }}
            />
            <Button type="button" variant="secondary" onClick={handleAddInvite}>Add</Button>
          </div>

          {invites.length > 0 && (
            <div className="flex flex-wrap gap-2 p-2 bg-muted/50 rounded-md max-h-32 overflow-y-auto">
              {invites.map((invite) => (
                <Badge key={invite} variant="secondary" className="flex items-center gap-1.5 pl-2 pr-1">
                  {invite}
                  <button
                    type="button"
                    onClick={() => handleRemoveInvite(invite)}
                    className="rounded-full hover:bg-muted-foreground/20 p-0.5"
                    aria-label={`Remove ${invite}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
          <DialogFooter>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Send Invites
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
