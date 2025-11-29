'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Clock, MessageCircle, Save, Sparkles, Heart, CheckCircle } from 'lucide-react';
import { TripEvent } from '@/lib/types';
import CommentSection from './comment-section';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';

type ActivityCardProps = {
  activity: TripEvent;
  totalMembers: number;
  tripId: string;
  tripAdminId: string;
};

export default function ActivityCard({ activity, totalMembers, tripId, tripAdminId }: ActivityCardProps) {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  
  const [userVote, setUserVote] = useState<{ vote_value: number} | null>(null);
  const [userLike, setUserLike] = useState<boolean>(false);

  const [isSaving, setIsSaving] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  
  const [interestScore, setInterestScore] = useState(0);
  const [savedInterestScore, setSavedInterestScore] = useState(0);

  const [displayAvgInterest, setDisplayAvgInterest] = useState(activity.avg_interest_percent || 0);
  const [displayLikeCount, setDisplayLikeCount] = useState(activity.like_count || 0);
  const [localCommentCount, setLocalCommentCount] = useState(activity.comment_count || 0);


  const isAdmin = currentUser?.id === tripAdminId;
  const isDirty = interestScore !== savedInterestScore;

  useEffect(() => {
    setDisplayAvgInterest(activity.avg_interest_percent || 0);
    setDisplayLikeCount(activity.like_count || 0);
    setLocalCommentCount(activity.comment_count || 0);


    const fetchUserStatus = async () => {
        if (!currentUser || !activity.id) return;

        const { data: voteData, error: voteError } = await supabase
            .from('votes')
            .select('vote_value')
            .eq('event_id', activity.id)
            .eq('user_id', currentUser.id)
            .single();

        if (voteData) {
            const initialVote = voteData.vote_value || 0;
            setUserVote({ vote_value: initialVote });
            setInterestScore(initialVote);
            setSavedInterestScore(initialVote);
        }

        const { data: likeData, error: likeError } = await supabase
            .from('likes')
            .select('user_id')
            .eq('event_id', activity.id)
            .eq('user_id', currentUser.id)
            .single();
        
        setUserLike(!!likeData);
    };
    fetchUserStatus();
  }, [activity.id, currentUser, activity.avg_interest_percent, activity.like_count, activity.comment_count]);


  const handleSliderChange = (value: number[]) => {
    setInterestScore(value[0]);
  };
  
  const handleSaveVote = async () => {
    if (!currentUser) return;
    setIsSaving(true);
    
    try {
        const { error } = await supabase.rpc('vote_for_event', {
            p_event_id: activity.id,
            p_vote_value: interestScore
        });

        if (error) throw error;
        
        setSavedInterestScore(interestScore);

        // Re-fetch the updated event stats
        const { data: updatedEvent, error: fetchError } = await supabase
            .from('events')
            .select('avg_interest_percent')
            .eq('id', activity.id)
            .single();
        
        if (fetchError) throw fetchError;
        
        if(updatedEvent) {
          setDisplayAvgInterest(updatedEvent.avg_interest_percent || 0);
          toast({ title: "Vote Saved!", description: `New group average is ${updatedEvent.avg_interest_percent?.toFixed(0)}%.` });
        } else {
          toast({ title: "Vote Saved!" });
        }

    } catch (error: any) {
        console.error("Vote Error:", error.message);
        toast({ variant: 'destructive', title: "Vote Failed", description: error.message });
    } finally {
        setIsSaving(false);
    }
  };

  const handleToggleLike = async () => {
    if (!currentUser) return;
    
    // Optimistic update for snappier UI
    const currentlyLiked = userLike;
    setUserLike(!currentlyLiked);
    setDisplayLikeCount(prev => currentlyLiked ? prev - 1 : prev + 1);


    try {
        const { data, error } = await supabase.rpc('toggle_like', {
            p_event_id: activity.id,
        });
        
        if (error) throw error;
        
        // Use the returned source of truth from the database
        if (data) {
           setUserLike(data.is_liked);
           setDisplayLikeCount(data.new_count);
        }

    } catch(err: any) {
        // Revert optimistic update on error
        setUserLike(currentlyLiked);
        // We refetch the count to be sure
        const {data, error} = await supabase.from('events').select('like_count').eq('id', activity.id).single();
        if(data) setDisplayLikeCount(data.like_count || 0);
        console.error("Like Error:", err.message);
        toast({ variant: 'destructive', title: "Error", description: 'Could not save your like.' });
    }
  };

  const handleApprove = async () => {
    if (!isAdmin) return;
    setIsApproving(true);
    const { error } = await supabase
        .from('events')
        .update({ is_finalized: true, finalized_at: new Date().toISOString() })
        .eq('id', activity.id);

    if (error) {
        toast({ variant: 'destructive', title: "Failed", description: error.message });
    } else {
        toast({ title: "Approved!", description: "Added to itinerary." });
    }
    setIsApproving(false);
  };

  const slotMap: Record<string, string> = {
    morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening', night: 'Night',
  };

  return (
    <Card className="flex flex-col relative group border shadow-sm">
      <CardHeader className="p-0 h-32 relative overflow-hidden rounded-t-lg">
        <Image
          src={activity.event_photo_url || `https://picsum.photos/seed/${activity.id}/400/200`}
          alt={activity.event_name}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        <div className="absolute bottom-0 left-0 p-3 w-full">
            <CardTitle className="font-bold text-lg text-white leading-tight truncate">{activity.event_name}</CardTitle>
        </div>
      </CardHeader>

      <CardContent className="flex-grow p-3 pb-1">
        <div className="flex justify-between items-center text-xs mb-3">
            <div className="flex items-center text-muted-foreground">
                <Clock className="w-3 h-3 mr-1.5" />
                <span>Day {activity.itinerary_day}, {slotMap[activity.itinerary_slot] || activity.itinerary_slot}</span>
            </div>
            <div className="flex items-center gap-1.5 font-bold text-primary">
                <Sparkles className="w-3 h-3"/>
                <span>{displayAvgInterest.toFixed(0)}% match</span>
            </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center">
             <Label htmlFor={`interest-${activity.id}`} className="text-xs font-medium text-muted-foreground">My Interest</Label>
             <span className="font-bold text-sm text-primary">{interestScore}%</span>
          </div>
          <Slider
            id={`interest-${activity.id}`}
            value={[interestScore]}
            onValueChange={handleSliderChange}
            max={100} step={5}
            className="py-1"
            disabled={!currentUser || isSaving}
          />
        </div>
      </CardContent>

      <CardFooter className="flex-col items-start gap-2 p-3 pt-1 bg-muted/10">
         {isDirty && (
          <Button onClick={handleSaveVote} size="sm" className="w-full h-8 text-xs" disabled={isSaving}>
            <Save className="w-3 h-3 mr-2" />
            {isSaving ? 'Saving...' : 'Save Vote'}
          </Button>
        )}
        {isAdmin && !activity.is_finalized && (
            <Button onClick={handleApprove} size="sm" className="w-full h-8 text-xs bg-green-600 hover:bg-green-700 text-white" disabled={isApproving}>
                <CheckCircle className="w-3 h-3 mr-2" />
                {isApproving ? '...' : 'Approve'}
            </Button>
        )}
        
        <div className="flex justify-between w-full pt-1 items-center">
            <Collapsible open={isCommentsOpen} onOpenChange={setIsCommentsOpen} className="w-full">
              <div className="flex justify-between w-full">
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="sm" className="p-0 h-auto text-muted-foreground text-xs hover:text-primary">
                      <MessageCircle className="w-3 h-3 mr-1.5" />
                      {isCommentsOpen ? 'Hide' : 'View'} Comments ({localCommentCount})
                    </Button>
                  </CollapsibleTrigger>
                  
                  <Button variant="ghost" size="sm" className="flex items-center gap-1.5 text-muted-foreground h-auto p-0 hover:text-red-500" onClick={handleToggleLike} disabled={!currentUser}>
                    <Heart className={cn("w-3 h-3 transition-colors", userLike && "fill-red-500 text-red-500")} />
                    <span className="font-semibold text-xs">{displayLikeCount}</span>
                  </Button>
              </div>

              <CollapsibleContent className="pt-3 mt-3 border-t border-border w-full animate-in slide-in-from-top-2">
                <CommentSection
                  tripId={tripId}
                  eventId={activity.id}
                  onCommentAdded={() => setLocalCommentCount(prev => prev + 1)}
                />
              </CollapsibleContent>
            </Collapsible>
        </div>
      </CardFooter>
    </Card>
  );
}
