import { Button } from '@/components/ui/button';
import { Logo } from '@/components/ui/logo';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
      <div className="flex flex-col items-center gap-4 mb-8">
        <Logo />
        <p className="max-w-md text-lg text-muted-foreground">
          Understand your environment. Prevent sensory overload before it starts.
        </p>
      </div>

      <div className="w-full max-w-sm">
        <Button size="lg" asChild className="w-full text-lg font-semibold" variant="accent">
          <Link href="/capture">
            Start Analysis
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
        <p className="mt-4 text-sm text-muted-foreground">
          Uses your camera to provide a real-time sensory forecast.
        </p>
      </div>

      <footer className="absolute bottom-4 text-center text-xs text-muted-foreground">
        <p>Your privacy is protected. Data is not stored without your consent.</p>
      </footer>
    </main>
  );
}
