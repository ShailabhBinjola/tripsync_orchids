'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MailCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';

export default function ForgotPasswordPage() {
  const searchParams = useSearchParams();
  const [email, setEmail] = React.useState(searchParams.get('email') || '');
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({
        variant: 'destructive',
        title: 'Email Required',
        description: 'Please enter your email address.',
      });
      return;
    }

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${location.origin}/`,
    });

    if (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: error.message,
        });
    } else {
        setIsSubmitted(true);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="mx-auto max-w-md w-full">
        <CardHeader className="text-center">
          {isSubmitted && (
            <div className="flex justify-center mb-4">
              <MailCheck className="w-16 h-16 text-primary" />
            </div>
          )}
          <CardTitle className="text-2xl font-headline">
            {isSubmitted ? 'Check Your Email' : 'Forgot Password'}
          </CardTitle>
          <CardDescription>
            {isSubmitted
              ? `We've sent a password reset link to ${email}.`
              : "No worries! Enter your email and we'll send you a reset link."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isSubmitted ? (
            <Button asChild className="w-full">
              <Link href="/login">Back to Sign In</Link>
            </Button>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full">
                Get Reset Link
              </Button>
               <Button variant="link" asChild className="w-full">
                  <Link href="/login">Back to login</Link>
                </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
