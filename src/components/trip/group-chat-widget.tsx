'use client';
import { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/auth-provider';

type Message = {
  id: string;
  text: string;
  user_id: string;
  created_at: string;
  user?: { Name: string; Profile_Photo: string };
};

export default function GroupChatWidget({ tripId }: { tripId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const { user } = useAuth();
  const scrollRef = useRef<HTMLDivElement>(null);

  // 1. Fetch & Subscribe
  useEffect(() => {
    if (!tripId || !isOpen) return;

    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*, user:profiles(id, name, avatar_url)')
        .eq('trip_id', tripId)
        .order('created_at', { ascending: true });

      if (data) {
        const formatted = data.map((d: any) => ({
          ...d,
          user: {
            Name: d.user.name,
            Profile_Photo: d.user.avatar_url,
          },
        }));
        setMessages(formatted);
      }
    };
    fetchMessages();

    const channel = supabase
      .channel(`chat_${tripId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `trip_id=eq.${tripId}`,
        },
        async (payload) => {
          const { data: sender } = await supabase
            .from('profiles')
            .select('id, name, avatar_url')
            .eq('id', payload.new.user_id)
            .single();
          const newMsg = {
            ...payload.new,
            user: { Name: sender?.name, Profile_Photo: sender?.avatar_url },
          };
          setMessages((prev) => [...prev, newMsg as Message]);
        }
      )
      .subscribe();
      
    return () => {
      supabase.removeChannel(channel);
    };
  }, [tripId, isOpen]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    const text = newMessage;
    setNewMessage(''); // Optimistic clear
    await supabase.from('messages').insert({
      trip_id: tripId,
      user_id: user.id,
      text: text,
    });
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
      {isOpen && (
        <div
          className="w-80 h-96 mb-4 bg-slate-900/80 backdrop-blur-lg border border-white/10 rounded-xl shadow-2xl flex flex-col"
        >
          {/* Header */}
          <div className="flex justify-between items-center p-2 border-b border-white/10">
            <h3 className="text-sm font-bold text-white ml-2">Group Chat</h3>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-white"
              onClick={() => setIsOpen(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          {/* Messages List */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-thin scrollbar-thumb-slate-700"
          >
            {messages.map((msg) => {
              const isMe = msg.user_id === user?.id;
              return (
                <div
                  key={msg.id}
                  className={`flex gap-2 ${isMe ? 'flex-row-reverse' : ''}`}
                >
                  <Avatar className="h-6 w-6 border border-white/10">
                    <AvatarImage src={msg.user?.Profile_Photo} />
                    <AvatarFallback className="text-[10px]">
                      {msg.user?.Name?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div
                    className={`p-2 rounded-lg text-xs max-w-[75%] ${
                      isMe
                        ? 'bg-orange-600 text-white'
                        : 'bg-slate-800 text-slate-200'
                    }`}
                  >
                    <p>{msg.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
          {/* Input */}
          <form
            onSubmit={sendMessage}
            className="p-2 border-t border-white/10 bg-black/20 flex gap-2"
          >
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="h-8 text-xs bg-white/5 border-white/10 text-white focus-visible:ring-orange-500"
            />
            <Button
              type="submit"
              size="icon"
              className="h-8 w-8 bg-orange-600 hover:bg-orange-700"
            >
              <Send className="w-3 h-3" />
            </Button>
          </form>
        </div>
      )}
      {/* Toggle Button (FAB) */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="h-14 w-14 rounded-full bg-orange-500 hover:bg-orange-600 shadow-[0_0_20px_rgba(249,115,22,0.5)] border-2 border-white/10 transition-all hover:scale-110"
      >
        <MessageCircle className="w-7 h-7 text-white" />
      </Button>
    </div>
  );
}
