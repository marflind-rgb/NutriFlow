'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/icons/logo';
import { Bell, ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './theme-toggle';
import { NotificationCenter } from './notification-center';
import { useState } from 'react';
import { usePathname } from 'next/navigation';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const pathname = usePathname();
  const showBackButton = !['/', '/formulas'].includes(pathname);

  return (
    <div className="flex flex-col min-h-screen">
      {showBackButton && (
        <div className="print-hidden group absolute top-4 left-4 z-20">
            <Button asChild variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-primary">
                <Link href={pathname.startsWith('/patients/') && pathname !== '/patients/new' ? '/patients' : '/'}><ArrowLeft className="text-primary group-hover:text-primary-foreground" /></Link>
            </Button>
        </div>
      )}
      <main className={cn("flex-1 p-4 sm:p-6")}>{children}</main>
      <NotificationCenter isOpen={isNotificationsOpen} onOpenChange={setIsNotificationsOpen} />
    </div>
  );
}
