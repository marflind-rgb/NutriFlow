

'use client';
import { useState, useMemo, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import AppLayout from '../_components/layout';
import { clinicalGuidelines } from '@/lib/data';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { FileText, ClipboardList, Search, Workflow } from 'lucide-react';
import { Logo } from '@/components/icons/logo';
import { Input } from '@/components/ui/input';
import { useRouter } from 'next/navigation';

export default function GuidelinesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  const router = useRouter();

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);

  const filteredGuidelines = useMemo(() => {
    if (!debouncedSearchTerm) {
      return clinicalGuidelines;
    }
    return clinicalGuidelines.filter(
      (guideline) =>
        guideline.title.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        guideline.society.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    );
  }, [debouncedSearchTerm]);

  return (
    <AppLayout>
      <div className="flex flex-col items-center justify-center pt-8 pb-12 space-y-4">
        <Link
          href="/guidelines"
          className="flex items-center gap-2 font-bold tracking-tight text-lg font-headline"
        >
          <Logo className="size-7 text-primary" />
          <span className="text-2xl">NutriFlow</span>
        </Link>
      </div>

      <div className="flex justify-center items-center gap-3 mb-6">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground z-10 h-5 w-5" />
          <Input
            placeholder="Buscar guía clínica..."
            className="w-full rounded-full shadow-lg hover:shadow-xl transition-shadow h-10 pl-12 text-base hover:ring-2 hover:ring-primary/50 focus-visible:ring-primary/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>
      
      <div className="space-y-4">
        <Card className="shadow-lg hover:shadow-xl transition-shadow hover:ring-2 hover:ring-primary/50 rounded-xl border-blue-100 overflow-hidden bg-primary/5">
            <div className="p-3 flex items-center justify-between">
                <CardTitle className="text-base font-bold flex items-center gap-2" style={{ color: '#3852A1' }}>
                    <Workflow className="size-5"/>
                    Algoritmo de decisión clínica
                </CardTitle>
                 <Button asChild variant="default" size="sm" className="rounded-full h-8 px-4 text-xs">
                    <Link href={'/guidelines/algorithm'}>
                        Abrir
                    </Link>
                </Button>
            </div>
        </Card>


        {filteredGuidelines.map((guideline) => (
          <Card key={guideline.id} className="shadow-lg hover:shadow-xl transition-shadow hover:ring-2 hover:ring-primary/50 rounded-xl border-blue-100 overflow-hidden">
            <CardHeader className="p-4 bg-blue-100/50 rounded-t-xl relative">
              <CardTitle className="text-base font-bold pr-12" style={{ color: '#3852A1' }}>{guideline.title}</CardTitle>
              <CardDescription>{guideline.society}</CardDescription>
              {guideline.year && (
                <div className="absolute top-2 right-4 text-xs font-semibold text-muted-foreground/80 bg-muted px-2 py-0.5 rounded-full">
                  {guideline.year}
                </div>
              )}
            </CardHeader>
            
            <CardFooter className="p-4 flex justify-end gap-2">
              <Button asChild variant="secondary" size="sm" className="rounded-full h-8 px-3 text-xs">
                <Link href={guideline.pdfUrl} target="_blank">
                  <FileText className="mr-2 h-3 w-3" />
                  Ver PDF
                </Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full h-8 px-3 text-xs"
                disabled={!['1', '7'].includes(guideline.id)}
                onClick={() => {
                  if (guideline.id === '1') {
                    router.push('/guidelines/espen-uci');
                  } else if (guideline.id === '7') {
                     router.push('/guidelines/aspen-sccm');
                  }
                }}
                aria-disabled={!['1', '7'].includes(guideline.id)}
              >
                <ClipboardList className="mr-2 h-3 w-3" />
                Resumen
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </AppLayout>
  );
}
