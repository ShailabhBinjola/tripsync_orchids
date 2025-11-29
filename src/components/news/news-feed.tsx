
'use client';

import * as React from 'react';
import { summarizeDestinationNews } from '@/ai/flows/summarize-destination-news';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Newspaper, Zap, ArrowRight } from 'lucide-react';
import { mockNewsHeadlines } from '@/lib/data';
import { Button } from '../ui/button';
import Link from 'next/link';
import { Skeleton } from '../ui/skeleton';

type NewsFeedProps = {
  destination: string;
  tripId: string;
};

function NewsFeedSkeleton() {
  return (
     <Card className="bg-primary/5 border-primary/20">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Skeleton className="h-6 w-6 rounded-full" />
          <Skeleton className="h-6 w-48" />
        </CardTitle>
        <CardDescription className="flex items-center gap-2 pt-1">
          <Skeleton className="h-5 w-64" />
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
        </div>
        <div className="mt-6">
          <Skeleton className="h-5 w-32 mb-3" />
          <div className="space-y-2">
             <Skeleton className="h-4 w-full" />
             <Skeleton className="h-4 w-full" />
             <Skeleton className="h-4 w-full" />
          </div>
        </div>
      </CardContent>
      <CardFooter>
         <Skeleton className="h-5 w-28" />
      </CardFooter>
    </Card>
  )
}

export default function NewsFeed({ destination, tripId }: NewsFeedProps) {
  const [summary, setSummary] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState('');
  
  React.useEffect(() => {
    if (!destination) return;

    const fetchNewsSummary = async () => {
      setLoading(true);
      setError('');
      try {
        const summaryResult = await summarizeDestinationNews({
          destination,
          newsHeadlines: mockNewsHeadlines.slice(0, 4),
        });
        setSummary(summaryResult.summary);
      } catch (err) {
        console.error("Failed to fetch news summary:", err);
        setError('Could not load news summary.');
      } finally {
        setLoading(false);
      }
    };

    fetchNewsSummary();
  }, [destination]);

  if (loading) {
    return <NewsFeedSkeleton />;
  }
  
  if (error) {
     return (
        <Card className="bg-destructive/10 border-destructive/20">
            <CardHeader>
                <CardTitle className="font-headline flex items-center gap-2 text-destructive">
                    <Newspaper className="w-6 h-6" />
                    Destination Pulse Failed
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-destructive/90">{error}</p>
            </CardContent>
        </Card>
     )
  }

  return (
    <Card className="bg-primary/5 border-primary/20">
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Newspaper className="w-6 h-6 text-primary" />
          Destination Pulse: {destination}
        </CardTitle>
        <CardDescription className="flex items-center gap-2 pt-1">
          <Zap className="w-4 h-4 text-accent" />
          An AI-powered summary of recent news.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="prose prose-sm dark:prose-invert max-w-none text-foreground">
          <p>{summary}</p>
        </div>
        <div className="mt-6">
          <h4 className="font-semibold mb-2">Recent headlines</h4>
          <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
            {mockNewsHeadlines.slice(0,3).map((headline, index) => (
              <li key={index}>{headline}</li>
            ))}
          </ul>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild variant="link" className="p-0 h-auto">
          <Link href={`/trips/${tripId}/news`}>
            Explore All News
            <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
