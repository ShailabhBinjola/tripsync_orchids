'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import Header from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera } from 'lucide-react';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { UserProfile } from '@/lib/types';
import { supabase } from '@/lib/supabase';

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  
  const [profile, setProfile] = useState<Partial<UserProfile>>({});
  const [avatarPreview, setAvatarPreview] = useState('');
  const [loading, setLoading] = useState(true);

  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      const fetchUserData = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

        if (error && error.code !== 'PGRST116') { // PGRST116 means no rows found
          console.error('Error fetching profile:', error);
        } else if (data) {
          setProfile({
            uid: data.id,
            Name: data.name, // Use 'name' from db
            Email: user.email, // email is from auth.user
            Phone: data.phone,
            Profile_Photo: data.avatar_url,
            Age: data.age,
            location: data.location,
          });
          setAvatarPreview(data.avatar_url || '');
        } else {
            // Fallback for user just signed up and profile might not be there
             setProfile({
                uid: user.id,
                Name: user.user_metadata.full_name,
                Email: user.email,
                Profile_Photo: user.user_metadata.avatar_url
            });
            setAvatarPreview(user.user_metadata.avatar_url || '');
        }
        setLoading(false);
      };
      fetchUserData();
    }
  }, [user]);
  
  const handleProfileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { id, value } = e.target;
      // Remap UI friendly ID's to state keys
      const keyMap: { [key: string]: keyof UserProfile } = {
        Name: 'Name',
        Phone: 'Phone',
        Age: 'Age',
        location: 'location'
      };
      const stateKey = keyMap[id];
      if (stateKey) {
        setProfile(prev => ({...prev, [stateKey]: value}));
      }
  }

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    try {
      let photoUrl = profile.Profile_Photo || '';

      // If avatar is a data URL, it means it's a new upload
      if (avatarPreview && avatarPreview.startsWith('data:image')) {
        const fileExt = 'png';
        const filePath = `${user.id}/avatar.${fileExt}`;
        
        const response = await fetch(avatarPreview);
        const blob = await response.blob();

        const { error: uploadError } = await supabase.storage
            .from('avatars')
            .upload(filePath, blob, { upsert: true });
        
        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(filePath);
        photoUrl = publicUrl;
      }
      
      const updatedProfileData = {
        name: profile.Name,
        phone: profile.Phone,
        age: profile.Age,
        location: profile.location,
        avatar_url: photoUrl,
        updated_at: new Date().toISOString(),
      };

      // Update profiles table
      const { error: profileError } = await supabase
        .from('profiles')
        .update(updatedProfileData)
        .eq('id', user.id);
      
      if (profileError) throw profileError;

      // Also update auth.user metadata
      const { error: authError } = await supabase.auth.updateUser({
        data: {
          full_name: updatedProfileData.name, // Supabase auth metadata uses full_name
          avatar_url: updatedProfileData.avatar_url,
        }
      });
      if (authError) throw authError;


      toast({
        title: 'Profile Updated',
        description: 'Your information has been successfully saved.',
      });
    } catch (error: any) {
      console.error("Error updating profile: ", error.message || error.details || error);
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.message || 'Could not save your profile changes.',
      });
    }
  };

  if (loading || authLoading) {
      return (
        <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-1 bg-muted/20 py-12">
                <div className="container mx-auto px-4 max-w-2xl">
                    <Card>
                        <CardHeader>
                            <Skeleton className="h-8 w-48" />
                            <Skeleton className="h-4 w-64" />
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex flex-col items-center space-y-4">
                                <Skeleton className="h-32 w-32 rounded-full" />
                            </div>
                            <div className="space-y-4">
                                <div className="grid gap-2">
                                    <Skeleton className="h-4 w-12" />
                                    <Skeleton className="h-10 w-full" />
                                </div>
                                <div className="grid gap-2">
                                    <Skeleton className="h-4 w-12" />
                                    <Skeleton className="h-10 w-full" />
                                </div>
                                <Skeleton className="h-12 w-full mt-4" />
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
      )
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 bg-muted/20 py-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl font-headline">Your Profile</CardTitle>
              <CardDescription>Update your personal information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col items-center space-y-4">
                <div className="relative">
                  <Avatar className="h-32 w-32 border-4 border-background">
                    <AvatarImage src={avatarPreview} alt={profile.Name} />
                    <AvatarFallback>{profile.Name ? profile.Name.charAt(0) : user?.email?.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <Button
                    variant="outline"
                    size="icon"
                    className="absolute bottom-1 right-1 rounded-full h-8 w-8"
                    onClick={handleAvatarClick}
                  >
                    <Camera className="h-4 w-4" />
                    <span className="sr-only">Change profile picture</span>
                  </Button>
                  <Input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*"
                  />
                </div>
              </div>

              <form onSubmit={handleSaveChanges} className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="Name">Name</Label>
                  <Input id="Name" value={profile.Name || ''} onChange={handleProfileChange} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="Email">Email</Label>
                  <Input id="Email" value={profile.Email || user?.email || ''} disabled />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="Phone">Phone Number</Label>
                  <Input id="Phone" value={profile.Phone || ''} onChange={handleProfileChange} placeholder="e.g. +1 555-555-5555" />
                </div>
                 <div className="grid gap-2">
                  <Label htmlFor="Age">Age</Label>
                  <Input id="Age" type="number" value={profile.Age || ''} onChange={handleProfileChange} placeholder="e.g. 25" />
                </div>
                 <div className="grid gap-2">
                  <Label htmlFor="location">Home Location</Label>
                  <Input id="location" value={profile.location || ''} onChange={handleProfileChange} placeholder="e.g. San Francisco, CA" />
                </div>
                <Button type="submit" size="lg" className="w-full">
                  Save Changes
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
