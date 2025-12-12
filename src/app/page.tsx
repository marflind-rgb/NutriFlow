'use client';
import HomeClient from './_components/home-client';
import { Button } from '@/components/ui/button';
import { Bell, Calculator, Bookmark } from 'lucide-react';
import { Logo } from '@/components/icons/logo';
import { NotificationCenter } from './_components/notification-center';
import { useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  return (
    <div className="relative flex flex-col min-h-screen bg-background overflow-hidden">
      <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
        <Button asChild variant="ghost" size="icon" className="group rounded-full drop-shadow-md hover:bg-primary">
          <Link href="/calculator">
            <Calculator className="size-7 text-primary group-hover:text-primary-foreground" />
            <span className="sr-only">Abrir calculadora</span>
          </Link>
        </Button>
        <Button variant="ghost" size="icon" onClick={() => setIsNotificationsOpen(true)} className="group rounded-full drop-shadow-md hover:bg-primary">
          <Bell className="size-7 text-primary group-hover:text-primary-foreground" />
          <span className="sr-only">Abrir notificaciones</span>
        </Button>
      </div>

      <main className="flex-1 flex flex-col items-center justify-center p-4 text-center">
        
        <div className="max-w-4xl mx-auto z-10">
           <div className="h-24" />
           <Link href="/" className="flex items-center justify-center gap-2 font-bold tracking-tight text-lg font-headline mb-4">
              <Logo className="size-14 text-primary" />
              <h1 className="text-3xl font-bold font-headline text-foreground">
                NutriFlow
              </h1>
           </Link>
           <p className="text-muted-foreground mt-2 text-base">Tu herramienta clínica para la nutrición enteral en UCI</p>

          <HomeClient />
        </div>

      </main>

      <NotificationCenter isOpen={isNotificationsOpen} onOpenChange={setIsNotificationsOpen} />
    </div>
  );
}
