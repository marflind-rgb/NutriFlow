'use client';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Package, RefreshCw, Calendar, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface NotificationCenterProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

const notifications = [
  {
    id: 2,
    type: 'update',
    title: 'La guía de ESPEN para nutrición en UCI ha sido actualizada.',
    date: 'Hace 1 día',
    read: false,
  },
  {
    id: 3,
    type: 'event',
    title: 'Próximo webinar: "Nutrición en el Paciente Crítico".',
    date: 'Hace 3 días',
    read: true,
  },
  {
    id: 4,
    type: 'new_product',
    title: 'Nueva fórmula: Glucerna 1.6 kcal',
    date: 'Hace 1 semana',
    read: true,
  },
  {
    id: 5,
    type: 'update',
    title: 'Actualización en la composición de Glucerna 1.5.',
    date: 'Hace 2 semanas',
    read: true,
  },
];

const iconMap = {
  new_product: <Package className="size-5 text-primary" />,
  update: <RefreshCw className="size-5 text-blue-500" />,
  event: <Calendar className="size-5 text-green-500" />,
};

export function NotificationCenter({ isOpen, onOpenChange }: NotificationCenterProps) {
  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0">
        <SheetHeader className="p-6 pb-4">
          <SheetTitle className="text-xl font-bold">Centro de Notificaciones</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1">
          <div className="space-y-2 p-6 pt-0">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={cn(
                  'flex items-start gap-4 rounded-lg p-3 transition-colors',
                  !notification.read && 'bg-primary/5'
                )}
              >
                <div className="flex-shrink-0 pt-1">
                  {!notification.read ? (
                    <Circle fill="hsl(var(--primary))" strokeWidth={0} className="size-2 text-primary" />
                  ) : (
                    <div className="size-2" /> // Placeholder for alignment
                  )}
                </div>
                <div className="flex-shrink-0 pt-0.5">
                    {iconMap[notification.type as keyof typeof iconMap]}
                </div>
                <div className="flex-1">
                  <p className="font-semibold leading-tight">{notification.title}</p>
                  <p className="text-xs text-muted-foreground">{notification.date}</p>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
