'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { mockPrePlannedTrips } from '@/lib/pre-planned-trips';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight } from 'lucide-react';

export default function PrePlannedTrips() {
  const getImage = (imageId: string) => {
    return PlaceHolderImages.find((img) => img.id === imageId);
  };

  return (
    <section className="py-16 md:py-24 bg-muted/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-headline font-bold">Get Inspired</h2>
          <p className="mt-2 text-lg text-muted-foreground max-w-2xl mx-auto">
            Explore our curated trips and get ideas for your next adventure.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {mockPrePlannedTrips.map((trip) => {
            const image = getImage(trip.imageId);
            return (
              <Link key={trip.id} href={`/explore/${trip.slug}`} className="group block">
                <Card className="h-full flex flex-col hover:shadow-xl transition-shadow duration-300">
                  {image && (
                    <div className="relative h-56 w-full">
                      <Image
                        src={image.imageUrl}
                        alt={image.description}
                        fill
                        className="object-cover rounded-t-lg"
                        data-ai-hint={image.imageHint}
                      />
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="font-headline text-xl">{trip.title}</CardTitle>
                    <CardDescription>{trip.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-grow flex flex-col justify-end">
                    <div className="flex justify-between items-center text-sm text-muted-foreground">
                      <span>{trip.duration}</span>
                      <span className="font-semibold">{trip.estimatedBudget} / person</span>
                    </div>
                  </CardContent>
                   <div className="p-6 pt-0">
                      <div className="text-primary font-semibold flex items-center gap-2 group-hover:gap-3 transition-all">
                        Explore Trip <ArrowRight className="w-4 h-4" />
                      </div>
                   </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
