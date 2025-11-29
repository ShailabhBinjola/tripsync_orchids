
'use client';

import * as React from 'react';
import Image from 'next/image';
import { useRouter, useParams } from 'next/navigation';
import { mockNews, type NewsItem } from '@/lib/data';
import { ArrowLeft, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function NewsHubPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const [newsItems] = React.useState<NewsItem[]>(mockNews);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isDetailOpen, setIsDetailOpen] = React.useState(false);

  const activeItem = newsItems[activeIndex];

  const handleNewsClick = (index: number) => {
    setActiveIndex(index);
  };

  const handleReadMore = () => {
    setIsDetailOpen(true);
  };

  const handleShareToChat = () => {
    toast({
      title: 'Shared to Group Chat',
      description: `"${activeItem.headline}" was shared with the group.`,
    });
    setIsDetailOpen(false);
  };

  if (!newsItems.length) {
    return <div>No news available.</div>;
  }

  return (
    <div className="flex flex-col h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
            <span className="sr-only">Back</span>
          </Button>
          <h1 className="text-lg font-headline font-semibold ml-4">News Hub</h1>
        </div>
      </header>

      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Section */}
        <section
          className="flex-[6] relative flex flex-col justify-end cursor-pointer group"
          onClick={handleReadMore}
        >
          <Image
            src={activeItem.imageUrl}
            alt={activeItem.headline}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
          <div className="relative p-6 text-white">
            <h2 className="text-2xl lg:text-4xl font-headline font-bold mb-2">{activeItem.headline}</h2>
            <p className="text-sm lg:text-base text-primary-foreground/90 max-w-3xl hidden md:line-clamp-2">
              {activeItem.summary}
            </p>
          </div>
        </section>

        {/* Middle Section */}
        {newsItems.length > 1 && (
          <section
            className="flex-[3] relative flex items-end cursor-pointer group"
            onClick={() => handleNewsClick((activeIndex + 1) % newsItems.length)}
          >
            <Image
              src={newsItems[(activeIndex + 1) % newsItems.length].imageUrl}
              alt={newsItems[(activeIndex + 1) % newsItems.length].headline}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/60" />
            <div className="relative p-4 text-white w-full">
              <p className="text-xs uppercase font-semibold text-primary-foreground/70">Next Up</p>
              <h3 className="text-lg font-headline font-semibold truncate">
                {newsItems[(activeIndex + 1) % newsItems.length].headline}
              </h3>
            </div>
          </section>
        )}

        {/* Bottom Section */}
        {newsItems.length > 2 && (
          <section className="flex-[2] bg-muted/50 p-3">
            <ScrollArea className="w-full h-full whitespace-nowrap">
              <div className="flex w-max space-x-3 h-full">
                {newsItems.map((item, index) => (
                  <Card
                    key={item.id}
                    onClick={() => handleNewsClick(index)}
                    className={cn(
                      'h-full w-48 flex-shrink-0 cursor-pointer transition-all duration-300 hover:border-primary',
                      index === activeIndex && 'border-primary bg-primary/10'
                    )}
                  >
                    <CardContent className="p-3 flex items-center h-full">
                      <p className="text-xs font-semibold whitespace-normal line-clamp-3">
                        {item.headline}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </section>
        )}
      </main>

      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="h-[90vh] flex flex-col p-0">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="font-headline text-2xl">{activeItem.headline}</DialogTitle>
            <DialogDescription>Published: {new Date().toLocaleDateString()}</DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto px-6">
             <div className="relative h-48 sm:h-64 my-4 rounded-lg overflow-hidden">
                <Image src={activeItem.imageUrl} alt={activeItem.headline} fill className="object-cover" />
             </div>
            <p className="text-base text-foreground/90 leading-relaxed">{activeItem.fullContent}</p>
          </div>
          <div className="p-6 mt-auto border-t">
            <Button className="w-full" onClick={handleShareToChat}>
              <Send className="mr-2 h-4 w-4" />
              Share to Group Chat
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
