import { Logo } from '@/components/ui/logo';
import Link from 'next/link';
import { Button } from './ui/button';
import { ArrowLeft } from 'lucide-react';

type HeaderProps = {
  showBackButton?: boolean;
};

export function Header({ showBackButton = false }: HeaderProps) {
  return (
    <header className="p-4 flex items-center justify-between w-full max-w-4xl mx-auto self-start">
      <div className="flex items-center gap-4">
        {showBackButton && (
          <Button variant="outline" size="icon" asChild>
            <Link href="/capture">
              <ArrowLeft />
              <span className="sr-only">Back</span>
            </Link>
          </Button>
        )}
        <Logo />
      </div>
    </header>
  );
}
