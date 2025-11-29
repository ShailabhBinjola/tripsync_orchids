
'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Layers, ArrowRight } from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

type ProposalStackProps = { tripId: string; onClick: () => void; };

export default function ProposalStack({ tripId, onClick }: ProposalStackProps) {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!tripId) return;

    const fetchCount = async () => {
        setLoading(true);
        const { count, error } = await supabase
            .from('trip_events')
            .select('*', { count: 'exact', head: true })
            .eq('trip_id', tripId)
            .eq('is_finalized', false);

        if (error) {
            console.error("Error fetching proposal count", error);
        } else {
            setCount(count || 0);
        }
        setLoading(false);
    }
    
    fetchCount();

    const subscription = supabase
        .channel(`public:trip_events:trip_id=eq.${tripId}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'trip_events', filter: `trip_id=eq.${tripId}` }, fetchCount)
        .subscribe();

    return () => {
        supabase.removeChannel(subscription);
    }
  }, [tripId]);

  return (
    <div className="relative h-64 w-full cursor-pointer group" onClick={onClick}>
      {/* Bottom Card (Shadow) */}
      <div className="absolute top-4 left-4 right-4 bottom-0 bg-slate-800/40 border border-white/5 rounded-xl transform rotate-6 transition-transform group-hover:rotate-12 group-hover:translate-x-4 duration-500" />
      {/* Middle Card */}
      <div className="absolute top-2 left-2 right-2 bottom-2 bg-slate-800/80 border border-white/10 rounded-xl transform rotate-3 transition-transform group-hover:rotate-6 group-hover:translate-x-2 duration-500" />
      {/* Top Card (Hero) */}
      <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-xl border border-orange-500/30 rounded-xl shadow-2xl flex flex-col items-center justify-center p-6 text-center transition-transform group-hover:-translate-y-2 duration-300">
        
        <div className="h-12 w-12 rounded-full bg-orange-500/20 flex items-center justify-center mb-3 group-hover:bg-orange-500/30 transition-colors">
            {loading ? <Skeleton className="h-6 w-4"/> : <span className="text-xl font-bold text-orange-500">{count}</span>}
        </div>
        
        <h3 className="text-lg font-bold text-white mb-1">Pending Ideas</h3>
        <p className="text-xs text-slate-400 mb-4">Waiting for review</p>
        
        <div className="flex items-center text-xs font-medium text-orange-400 group-hover:text-orange-300">
            Review Stack <ArrowRight className="w-3 h-3 ml-1" />
        </div>
      </div>
    </div>
  );
}
