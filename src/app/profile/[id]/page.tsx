
import { notFound } from 'next/navigation';
import { getUserById, getLinesByUserId } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface ProfilePageProps {
  params: {
    id: string;
  };
}

export default async function ProfilePage({ params }: ProfilePageProps) {
  const user = await getUserById(params.id);
  const lines = await getLinesByUserId(params.id);

  if (!user) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto py-8 sm:py-12 px-4 max-w-4xl">
        <div className="mb-8">
            <Button asChild variant="ghost">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Novel
                </Link>
            </Button>
        </div>

        <header className="text-center mb-12">
            <h1 className="font-headline text-4xl sm:text-5xl font-bold break-words">{user.name}</h1>
            <p className="text-muted-foreground mt-2 text-lg">
              {lines.length} {lines.length === 1 ? 'contribution' : 'contributions'} to the novel.
            </p>
        </header>

        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Contributions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {lines.map((line) => (
                <div key={line.id}>
                  <div className="flex flex-col sm:flex-row justify-between sm:items-start gap-2 sm:gap-6">
                    <blockquote className="font-body text-lg italic text-foreground flex-grow">
                      "{line.text}"
                    </blockquote>
                    <p className="text-sm text-muted-foreground text-left sm:text-right flex-shrink-0 mt-1">
                      {new Date(line.timestamp).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
              {lines.length === 0 && (
                <p className="text-muted-foreground">This author hasn't contributed any lines yet.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
