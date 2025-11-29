import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';

const DoodleArt = () => (
    <div className="relative w-full max-w-md h-64">
        <svg
            width="100%"
            height="100%"
            viewBox="0 0 400 250"
            className="absolute top-0 left-0"
            style={{ zIndex: 0 }}
        >
            <path
                d="M50,150 C100,50 250,50 300,150 L350,200"
                stroke="hsl(var(--border))"
                strokeWidth="2"
                fill="none"
                strokeDasharray="4 4"
                strokeLinecap="round"
            />
            <path
                d="M20,80 Q50,120 80,80 T140,80"
                stroke="hsl(var(--accent))"
                strokeWidth="2.5"
                fill="none"
                strokeLinecap="round"
            />
            <circle cx="320" cy="70" r="15" fill="hsl(var(--primary) / 0.1)" stroke="hsl(var(--primary))" strokeWidth="2" />
            <path d="M315,65 l10,10" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M325,65 l-10,10" stroke="hsl(var(--primary))" strokeWidth="1.5" strokeLinecap="round" />
            
            <path d="M150,180 l10,10 l-10,10" fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="1" />
            <path d="M170,160 l10,10 l-10,10" fill="none" stroke="hsl(var(--muted-foreground))" strokeWidth="1" />
        </svg>
    </div>
);

export default function DashboardEmptyState() {
  return (
    <div className="relative flex flex-col items-center justify-center text-center p-8 border-2 border-dashed rounded-xl bg-card/50 mt-8 min-h-[400px] overflow-hidden">
        <DoodleArt />
        <div className="relative z-10">
            <h2 className="text-2xl font-headline font-bold mb-2">Your adventures are waiting!</h2>
            <p className="text-muted-foreground max-w-sm mb-6">
                You haven't planned any trips yet. Why not start a new one and invite your friends to join the fun?
            </p>
            <Button asChild size="lg">
                <Link href="/trips/new">
                    <PlusCircle className="mr-2 h-5 w-5" />
                    Create Your First Trip
                </Link>
            </Button>
        </div>
    </div>
  );
}
