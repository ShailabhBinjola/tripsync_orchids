'use client';
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Comment as CommentType, UserProfile } from '@/lib/types';
import { submitComment } from '@/lib/actions';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { Send, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/auth-provider';

const FormSchema = z.object({
  text: z.string().min(1, { message: 'Empty comment.' }).max(500),
});

type CommentSectionProps = {
  tripId: string;
  eventId: string;
  onCommentAdded?: () => void;
};

export default function CommentSection({ tripId, eventId, onCommentAdded }: CommentSectionProps) {
  const [comments, setComments] = useState<(CommentType & { user?: UserProfile })[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { user: currentUser } = useAuth();

  useEffect(() => {
    if (!tripId || !eventId) return;

    const fetchComments = async () => {
        const { data: commentsData, error } = await supabase
            .from('comments')
            .select('*, user:profiles(id, name, avatar_url)')
            .eq('event_id', eventId)
            .order('created_at', { ascending: true });

        if (error) {
            console.error("Error fetching comments:", error.message || error);
            return;
        }
        
        const formattedComments = commentsData.map((c: any) => ({
            id: c.id,
            comment: c.comment,
            user_id: c.user_id,
            created_at: c.created_at,
            sentiment: c.sentiment,
            user: {
                uid: c.user.id,
                Name: c.user.name,
                Profile_Photo: c.user.avatar_url,
            }
        }));
        setComments(formattedComments);
    };

    fetchComments();
    
    const subscription = supabase
        .channel(`public:comments:event_id=eq.${eventId}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'comments', filter: `event_id=eq.${eventId}`}, fetchComments)
        .subscribe();

    return () => {
        supabase.removeChannel(subscription);
    }
  }, [tripId, eventId]);

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: { text: '' },
  });

  async function onSubmit(data: z.infer<typeof FormSchema>) {
    if(!currentUser) return;
    setIsSubmitting(true);
    
    // Optimistic update
    const newCommentObj: CommentType & { user?: UserProfile } = {
        id: 'temp-' + Date.now(),
        comment: data.text,
        created_at: new Date().toISOString(),
        user_id: currentUser.id,
        user: { 
            uid: currentUser.id,
            Name: currentUser.user_metadata.full_name,
            Email: currentUser.email || '',
            Profile_Photo: currentUser.user_metadata.avatar_url 
        }
    };
    setComments(prev => [...prev, newCommentObj]);
    form.reset();

    try {
        let sentiment = null;
        try {
             const sentimentResult = await submitComment(data.text);
             if (sentimentResult.success) sentiment = sentimentResult.sentiment;
        } catch (e) { console.warn("Sentiment analysis failed, skipping"); }

        const { error } = await supabase
            .from('comments')
            .insert({
                comment: data.text,
                user_id: currentUser.id,
                event_id: eventId,
                sentiment: sentiment,
            });

        if (error) throw error;
        // The real-time listener will replace the temp comment
        if (onCommentAdded) onCommentAdded();


    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: `Failed to post comment: ${error.message}` });
        // Revert optimistic update on error
        setComments(prev => prev.filter(c => c.id !== newCommentObj.id));
    } finally {
        setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="space-y-3 max-h-48 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-rounded-md">
        {comments.map((comment) => (
          <div key={comment.id} className="flex items-start gap-2">
            <Avatar className="h-6 w-6 border mt-1">
              <AvatarImage src={comment.user?.Profile_Photo} />
              <AvatarFallback className="text-[10px]">{(comment.user?.Name || '?').charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="bg-secondary/50 p-2 rounded-md">
                <div className="flex items-center justify-between mb-1">
                  <p className="font-bold text-xs">{comment.user?.Name || 'Unknown'}</p>
                  {comment.sentiment && <span className="text-[10px]">{comment.sentiment.emoji}</span>}
                </div>
                <p className="text-xs leading-snug">{comment.comment}</p>
              </div>
              <p className="text-[10px] text-muted-foreground mt-0.5 pl-1">
                {comment.created_at ? new Date(comment.created_at as unknown as string).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '...'}
              </p>
            </div>
          </div>
        ))}
         {comments.length === 0 && (
          <p className="text-xs text-center text-muted-foreground py-2">No comments yet.</p>
        )}
      </div>

      {currentUser && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex items-center gap-2 pt-2 border-t">
            <Avatar className="h-7 w-7 border">
              <AvatarImage src={currentUser.user_metadata.avatar_url || ''} />
              <AvatarFallback className="text-xs">{(currentUser.user_metadata.full_name || '?').charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 relative">
              <FormField
                control={form.control}
                name="text"
                render={({ field }) => (
                  <FormItem className="space-y-0">
                    <FormControl>
                      <Textarea 
                        placeholder="Write a comment..." 
                        {...field} 
                        className="min-h-[36px] h-9 py-1.5 text-xs resize-none pr-8" 
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                form.handleSubmit(onSubmit)();
                            }
                        }}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <Button 
                type="submit" 
                size="icon" 
                className="h-6 w-6 absolute right-1.5 top-1.5" 
                disabled={isSubmitting}
                variant="ghost"
              >
                {isSubmitting ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3 text-primary" />}
              </Button>
            </div>
          </form>
        </Form>
      )}
    </div>
  );
}
