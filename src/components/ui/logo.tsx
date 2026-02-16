import Link from 'next/link';
import { Shield } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        'flex items-center gap-2 text-xl font-semibold text-foreground',
        className
      )}
    >
      <div className="rounded-lg bg-primary p-2">
        <Shield className="h-5 w-5 text-primary-foreground" />
      </div>
      <span className="font-headline">SensorySafe</span>
    </Link>
  );
}
