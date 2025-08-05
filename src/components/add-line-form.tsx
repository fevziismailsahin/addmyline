
'use client';

import { useRef, useState, useTransition } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { addLineAction, suggestLineAction } from '@/lib/actions';
import type { AddLineState, Line, Novel } from '@/types';
import { Send, Loader2, LogIn, Sparkles } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from './ui/card';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useAuth } from '@/context/auth-context';
import Link from 'next/link';

interface AddLineFormProps {
  novel: Novel;
  optimisticUpdate: (line: Line) => void;
}

export default function AddLineForm({ novel, optimisticUpdate }: AddLineFormProps) {
  const { user, loading } = useAuth();
  const [line, setLine] = useState('');
  const { toast } = useToast();
  const [isSubmitting, startSubmitTransition] = useTransition();
  const [isSuggesting, startSuggestionTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const [aiSuggestion, setAiSuggestion] = useState<AddLineState | null>(null);

  const handleFormSubmit = (formData: FormData) => {
    const text = formData.get('line') as string;
    if (!user || !user.displayName) return;

    startSubmitTransition(async () => {
      // Trigger optimistic update
      optimisticUpdate({
          id: Math.random().toString(), // Temporary ID
          text: formData.get('confirmedLine') as string || text,
          userId: user.uid,
          timestamp: new Date().toISOString(),
      });

      setLine('');
      formRef.current?.reset();
      
      const result = await addLineAction(formData);

      if (!result.success) {
        toast({
          title: 'Oh no!',
          description: result.error || 'An unexpected error occurred.',
          variant: 'destructive',
        });
        // Here you might want to handle reverting the optimistic update
        setAiSuggestion(null);
      } else if (result.requiresConfirmation) {
        setAiSuggestion(result);
      } else {
        setAiSuggestion(null);
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.displayName) return;

    const formData = new FormData(formRef.current!);
    handleFormSubmit(formData);
  };
  
  const handleSuggestionConfirm = () => {
    if (!user || !user.displayName || !aiSuggestion?.correctedText) return;
    const formData = new FormData();
    formData.append('line', aiSuggestion.originalText!);
    formData.append('confirmedLine', aiSuggestion.correctedText);
    formData.append('userId', user.uid);
    formData.append('userName', user.displayName);
    
    handleFormSubmit(formData);
  }

  const handleSuggestLine = () => {
    startSuggestionTransition(async () => {
        const result = await suggestLineAction(novel);
        if (result.success && result.suggestion) {
            setLine(result.suggestion);
            toast({
                title: 'Suggestion Ready!',
                description: 'The AI has suggested a line for you.',
            });
        } else {
            toast({
                title: 'Suggestion Error',
                description: result.error || 'Could not get a suggestion at this time.',
                variant: 'destructive',
            });
        }
    });
  }
  
  if (loading) {
    return <Card className="w-full max-w-2xl shadow-lg h-56 animate-pulse bg-muted/50" />;
  }
  
  if (!user) {
    return (
       <Card className="w-full max-w-2xl shadow-lg border-border/50">
         <CardHeader>
           <CardTitle className="font-headline">Join the Story</CardTitle>
           <CardDescription>Sign in or register to add your line to the novel.</CardDescription>
         </CardHeader>
         <CardContent className="flex justify-center items-center h-24">
            <Button asChild>
                <Link href="/login">
                    <LogIn className="mr-2 h-4 w-4" />
                    Continue
                </Link>
            </Button>
         </CardContent>
       </Card>
    )
  }

  const isPending = isSubmitting || isSuggesting;

  return (
    <>
      <Card className="w-full max-w-2xl shadow-lg border-border/50">
        <CardHeader>
          <CardTitle className="font-headline">Continue the Story</CardTitle>
          <CardDescription>Add the next line to our collaborative novel. The AI editor will review your submission.</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit} ref={formRef}>
           <input type="hidden" name="userId" value={user.uid} />
           <input type="hidden" name="userName" value={user.displayName || ''} />
          <CardContent>
            <Textarea
              name="line"
              placeholder="It was a dark and stormy night..."
              rows={4}
              value={line}
              onChange={(e) => setLine(e.target.value)}
              className="text-lg bg-background"
              required
              minLength={10}
              maxLength={280}
              disabled={isPending}
            />
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button type="button" variant="outline" onClick={handleSuggestLine} disabled={isPending}>
                {isSuggesting ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Thinking...
                    </>
                ) : (
                    <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Suggest a Line
                    </>
                )}
            </Button>
            <Button type="submit" disabled={isPending || !line.trim()}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  Add My Line
                  <Send className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
      
      <AlertDialog open={!!aiSuggestion?.requiresConfirmation} onOpenChange={() => setAiSuggestion(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>AI Editor Suggestion</AlertDialogTitle>
            <AlertDialogDescription>
              Our AI editor has made some corrections to your line. Would you like to accept these changes?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="text-sm space-y-4 py-4">
            <div className="space-y-1">
              <p className="font-medium text-muted-foreground">Original:</p>
              <p className="rounded-md border p-3 bg-muted/50">"{aiSuggestion?.originalText}"</p>
            </div>
             <div className="space-y-1">
              <p className="font-medium text-green-600">Suggested:</p>
              <p className="rounded-md border p-3 border-green-500/50 bg-green-500/10">"{aiSuggestion?.correctedText}"</p>
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting} onClick={() => setAiSuggestion(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction disabled={isSubmitting} onClick={handleSuggestionConfirm}>
               {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
               Accept & Submit
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
