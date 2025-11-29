
'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuth } from '@/providers/auth-provider';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogOut, User, Map, Plus, Settings, Bell, Loader2 } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { Skeleton } from '../ui/skeleton';
import { useToast } from '@/hooks/use-toast';

type Notification = {
    id: string;
    trip: {
        id: string;
        trip_name: string;
        trip_location: string;
    }
}

export default function Header() {
  const { user, loading: authLoading, signOut } = useAuth();
  const { toast } = useToast();
  const [profile, setProfile] = useState<any>(null);
  const router = useRouter();
  const pathname = usePathname();
  const isHomePage = pathname === '/';

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loadingNotifId, setLoadingNotifId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const fetchNotifs = async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('id, trip:trips!inner(id, trip_name, trip_location)')
        .eq('user_id', user.id)
        .eq('is_read', false);
      
      if (error) {
        console.error("Error fetching notifications:", error);
      } else if (data) {
        setNotifications(data as Notification[]);
      }
    };

    fetchNotifs();

    const channel = supabase.channel(`notifications_${user.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${user.id}` }, fetchNotifs)
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };

  }, [user]);

  const handleAccept = async (notif: Notification) => {
    if (!user) return;
    setLoadingNotifId(notif.id);
    try {
        const { error } = await supabase.rpc('accept_trip_invite', {
            p_trip_id: notif.trip.id,
            p_user_id: user.id,
            p_user_email: user.email!
        });
        if (error) throw error;
        toast({ title: 'Invite Accepted!', description: `You've joined ${notif.trip.trip_name}.` });
        setNotifications(prev => prev.filter(n => n.id !== notif.id));
        router.push(`/trips/${notif.trip.id}`);
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
        setLoadingNotifId(null);
    }
  };

  const handleDecline = async (notif: Notification) => {
    if (!user) return;
    setLoadingNotifId(notif.id);
     try {
        const { error } = await supabase.rpc('decline_trip_invite', {
            p_trip_id: notif.trip.id,
            p_user_email: user.email!
        });
        if (error) throw error;
        toast({ title: 'Invite Declined', description: `You have declined the invitation to ${notif.trip.trip_name}.`, variant: 'default' });
        setNotifications(prev => prev.filter(n => n.id !== notif.id));
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
        setLoadingNotifId(null);
    }
  };

  useEffect(() => {
    if (!user) return;
    const getProfile = async () => {
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
      if (data) setProfile(data);
    };
    getProfile();
  }, [user]);

  const displayName =
    profile?.name ||
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Traveler';
  const avatarUrl = profile?.avatar_url || user?.user_metadata?.avatar_url || user?.user_metadata?.picture;

  if (authLoading) {
    return (
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-slate-900/80 backdrop-blur-lg">
        <div className="container flex h-14 items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-bold font-headline text-lg text-white">
                <Map className="w-6 h-6 text-orange-500" />
                <span>TripSync</span>
            </Link>
            <Skeleton className="h-9 w-9 rounded-full" />
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-slate-900/80 backdrop-blur-lg">
        <div className="container flex h-14 items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-xl tracking-tight text-white"
        >
          <Map className="w-6 h-6 text-orange-500" />
          TripSync
        </Link>
        <div className="flex items-center gap-4">
          {!user ? (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="ghost" className="text-slate-300 hover:text-white">
                  Log In
                </Button>
              </Link>
              <Link href="/signup">
                <Button className="bg-orange-500 hover:bg-orange-600 text-white border-0">
                  Sign Up
                </Button>
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
               {!isHomePage && (
                <Button
                  onClick={() => router.push('/dashboard?action=create')}
                  size="sm"
                  className="hidden md:flex bg-white/10 hover:bg-white/20 text-white border border-white/10 gap-2"
                >
                  <Plus className="w-4 h-4" /> New Trip
                </Button>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="relative h-9 w-9 text-slate-300 hover:text-white">
                    <Bell className="h-5 w-5" />
                    {notifications.length > 0 && (
                      <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-orange-500" />
                    )}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-80 bg-slate-900 border-white/10 text-slate-200">
                  <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-white/10" />
                  
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-500">No new notifications</div>
                  ) : (
                    notifications.map(notif => (
                      <div key={notif.id} className="p-3 border-b border-white/5 last:border-0">
                        <p className="text-sm text-white mb-1">
                          Invite: <span className="font-bold">{notif.trip?.trip_name}</span>
                        </p>
                        <p className="text-xs text-slate-400 mb-3">
                          {notif.trip?.trip_location}
                        </p>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white w-full"
                            onClick={() => handleAccept(notif)}
                            disabled={loadingNotifId === notif.id}
                          >
                            {loadingNotifId === notif.id && <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />}
                            Accept
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="h-7 text-xs border-white/10 text-slate-400 hover:text-white w-full"
                            onClick={() => handleDecline(notif)}
                            disabled={loadingNotifId === notif.id}
                          >
                             {loadingNotifId === notif.id && <Loader2 className="w-3 h-3 mr-1.5 animate-spin" />}
                            Decline
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-9 w-9 rounded-full p-0 border border-white/10 hover:border-orange-500/50 transition-colors overflow-hidden"
                  >
                    <Avatar className="h-full w-full">
                      <AvatarImage src={avatarUrl} alt={displayName} referrerPolicy="no-referrer" />
                      <AvatarFallback className="bg-slate-800 text-white">
                        {displayName?.charAt(0)?.toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  className="w-56 bg-slate-900 border-white/10 text-slate-200"
                  align="end"
                  forceMount
                >
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none text-white">{displayName}</p>
                      <p className="text-xs leading-none text-slate-400">{user.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem
                    onClick={() => router.push('/dashboard')}
                    className="focus:bg-white/10 cursor-pointer"
                  >
                    <Map className="mr-2 h-4 w-4" /> Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => router.push('/profile')}
                    className="focus:bg-white/10 cursor-pointer"
                  >
                    <User className="mr-2 h-4 w-4" /> Profile
                  </DropdownMenuItem>
                   <DropdownMenuItem asChild>
                    <Link href="/settings" className="focus:bg-white/10 cursor-pointer">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>Settings</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-white/10" />
                  <DropdownMenuItem
                    onClick={signOut}
                    className="text-red-400 focus:bg-red-500/10 focus:text-red-400 cursor-pointer"
                  >
                    <LogOut className="mr-2 h-4 w-4" /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
