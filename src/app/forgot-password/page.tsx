
'use client';

import { useState } from 'react';
import { getAuth, sendPasswordResetEmail } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { app } from '@/lib/firebase';
import { ArrowLeft } from 'lucide-react';

const auth = getAuth(app);

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setIsSubmitted(false);
    try {
      await sendPasswordResetEmail(auth, email);
      toast({
        title: 'Check Your Email',
        description: `If an account exists for ${email}, a password reset link has been sent.`,
      });
      setIsSubmitted(true);
    } catch (error: any) {
      console.error("Password Reset Error:", error);
      toast({
        title: 'Error',
        description: 'An error occurred. Please try again. If the problem persists, check your Firebase project settings.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Forgot Password</CardTitle>
          <CardDescription>
            Enter your email and we'll send you a link to reset your password.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isSubmitted ? (
             <div className="space-y-4 text-center">
                <p className="text-muted-foreground">Please check your inbox (and spam folder) for the password reset link.</p>
                <Button asChild className="w-full">
                    <Link href="/login">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Sign In
                    </Link>
                </Button>
             </div>
          ) : (
            <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={isLoading}
                />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? 'Sending...' : 'Send Reset Link'}
                </Button>
            </form>
          )}
          
          {!isSubmitted && (
            <div className="mt-4 text-center">
                <Button asChild variant="link">
                    <Link href="/login">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Sign In
                    </Link>
                </Button>
            </div>
          )}

        </CardContent>
      </Card>
    </main>
  );
}
