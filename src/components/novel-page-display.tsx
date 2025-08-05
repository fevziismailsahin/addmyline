
'use client';

import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import type { Line, User } from '@/types';
import { useEffect, useState } from 'react';

interface NovelPageDisplayProps {
  lines: Line[];
  users: User[];
}

export default function NovelPageDisplay({ lines, users }: NovelPageDisplayProps) {
  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const getUser = (userId: string) => users.find(u => u.id === userId);

  if (!isMounted) {
    return (
        <Card
            className="w-full max-w-2xl shadow-lg transition-shadow hover:shadow-xl border-border/50 animate-pulse bg-muted/50"
            style={{
                width: '100%',
                aspectRatio: '6 / 9',
                maxWidth: '500px',
            }}
        >
            <CardContent className="p-8 md:p-12 h-full" />
        </Card>
    );
  }

  return (
    <Card
      className="w-full max-w-2xl shadow-lg transition-shadow hover:shadow-xl border-border/50"
      style={{
        width: '100%',
        aspectRatio: '6 / 9',
        maxWidth: '500px',
      }}
    >
      <CardContent className="p-8 md:p-12 h-full overflow-y-auto font-body text-lg/relaxed md:text-xl/relaxed">
        <TooltipProvider>
            {lines.map((line) => {
              const user = getUser(line.userId);
              return (
                  <Tooltip key={line.id} delayDuration={100}>
                    <TooltipTrigger asChild>
                      <Link href={`/profile/${line.userId}`} className="cursor-pointer transition-colors duration-200 hover:bg-accent/50 rounded p-1 -m-1 block">
                        <span className="leading-snug">{line.text}</span>
                      </Link>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="flex items-center gap-2 bg-background border-border/50">
                        {user && (
                            <span className="font-medium">{user.name}</span>
                        )}
                    </TooltipContent>
                  </Tooltip>
              );
            })}
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
