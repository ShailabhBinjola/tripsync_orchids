'use client';

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MailCheck } from 'lucide-react';
import { useAuth } from '@/providers/auth-provider';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const email = searchParams.get('email');
  const redirect = searchParams.get('redirect');
  const { user, loading } = useAuth();

  useEffect(() => {
    // If user becomes available and is verified, redirect them
    if (user && user.email_confirmed_at) {
      router.replace(redirect || '/dashboard');
    }
  }, [user, redirect, router]);

  const loginLink = redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login';

  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="mx-auto max-w-md w-full text-center">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <MailCheck className="w-16 h-16 text-primary" />
          </div>
          <CardTitle className="text-2xl font-headline">Verify Your Email</CardTitle>
          <CardDescription>
            We have sent a verification email to{' '}
            <span className="font-semibold text-primary">{email || 'your email address'}</span>.
            Please check your inbox and follow the instructions to activate your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-6">
            Once you've verified your email, you can log in to your account.
          </p>
          <Button asChild className="w-full">
            <Link href={loginLink}>Go to Login</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <VerifyEmailContent />
        </Suspense>
    )
}
