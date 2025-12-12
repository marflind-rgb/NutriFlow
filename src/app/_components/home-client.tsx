'use client';
import Link from 'next/link';
import { Search, Users, Library } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const features = [
  {
    href: '/formulas',
    label: 'Buscador de Fórmulas',
    icon: Search,
    description: 'Encuentra y compara fórmulas enterales rápidamente'
  },
  {
    href: '/patients',
    label: 'Fichas Clínicas Nutricional',
    icon: Users,
    description: 'Crea, edita y gestiona las fichas de tus pacientes'
  },
  {
    href: '/guidelines',
    label: 'Guías Clínicas',
    icon: Library,
    description: 'Accede a guías clínicas, resúmenes y algoritmos'
  },
];

export default function HomeClient() {
  return (
    <div className="grid grid-cols-1 gap-4 mt-12">
      {features.map((feature) => {
        const isSpecial = feature.href === '/patients';
        return (
          <Link href={feature.href} key={feature.href}>
            <Card
              className={cn(
                'h-full text-center transition-all duration-300 hover:shadow-2xl hover:shadow-primary/20 hover:ring-2 hover:ring-primary/50 shadow-lg',
                isSpecial
                  ? 'bg-gradient-to-br from-blue-200/40 via-blue-100/30 to-background dark:from-blue-900/30 dark:via-blue-900/10'
                  : 'bg-gradient-to-br from-primary/10 via-primary/5 to-background'
              )}
            >
              <CardHeader className="p-4">
                <div
                  className={cn(
                    'size-12 rounded-full flex items-center justify-center mb-3 mx-auto',
                    isSpecial
                      ? 'bg-blue-500/10 dark:bg-blue-400/20 text-blue-500 dark:text-blue-400'
                      : 'bg-primary/10 dark:bg-primary/20 text-primary'
                  )}
                >
                  <feature.icon className="size-6" />
                </div>
                <CardTitle
                  className={cn(
                    'text-lg mb-1',
                    isSpecial ? 'text-blue-600 dark:text-blue-400' : 'text-primary'
                  )}
                >
                  {feature.label}
                </CardTitle>
              </CardHeader>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
