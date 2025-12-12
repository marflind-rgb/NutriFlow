import AppLayout from '../_components/layout';
import QuickCalculatorClient from '../_components/quick-calculator-client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Logo } from '@/components/icons/logo';
import Link from 'next/link';

export default function CalculatorPage() {
  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="flex flex-col items-center justify-center pt-12 pb-8 space-y-2">
            <Link href="/" className="flex items-center gap-2 font-bold tracking-tight text-lg font-headline">
            <Logo className="size-7 text-primary" />
            <span className="text-2xl">NutriFlow</span>
            </Link>
        </div>

        <div className="p-0.5 rounded-2xl transition-all duration-300 hover:scale-[1.02]">
            <Card className="shadow-xl transition-all duration-300 border border-primary">
            <CardHeader className="text-center bg-blue-100/50 rounded-t-xl">
                <CardTitle className="text-xl font-bold text-blue-800">Calculadora de Requerimientos</CardTitle>
            </CardHeader>
            <CardContent>
                <QuickCalculatorClient />
            </CardContent>
            </Card>
        </div>
      </div>
    </AppLayout>
  );
}
