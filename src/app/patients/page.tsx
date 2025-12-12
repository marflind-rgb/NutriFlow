'use client';

import Link from 'next/link';
import AppLayout from '../_components/layout';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from '@/components/ui/card';
import { patients, formulas } from '@/lib/data';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { Logo } from '@/components/icons/logo';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { Patient } from '@/lib/definitions';
import { format } from 'date-fns';
import { useRouter } from 'next/navigation';

function ClientDate({ dateString }: { dateString: string }) {
  const [formattedDate, setFormattedDate] = useState('');

  useEffect(() => {
    try {
      if (dateString) {
        setFormattedDate(format(new Date(dateString), 'dd/MM/yyyy'));
      }
    } catch (error) {
      console.error("Invalid date string:", dateString);
      setFormattedDate("Fecha inválida");
    }
  }, [dateString]);

  return <>{formattedDate}</>;
}


export default function PatientsPage() {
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

  const filteredPatients = useMemo(() => {
    if (!debouncedSearchTerm) {
      return patients;
    }
    return patients.filter(
      (patient) =>
        patient.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        (patient.nutritionalDiagnosis.problem && patient.nutritionalDiagnosis.problem.toLowerCase().includes(debouncedSearchTerm.toLowerCase()))
    );
  }, [debouncedSearchTerm]);

  return (
    <AppLayout>
      <div className="flex flex-col items-center justify-center pt-8 pb-12 space-y-4">
        <Link
          href="/patients"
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
            placeholder="Buscar paciente..."
            className="w-full rounded-full shadow-lg hover:shadow-xl transition-shadow h-10 pl-12 text-base hover:ring-2 hover:ring-primary/50 focus-visible:ring-primary/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button
          asChild
          size="sm"
          className="rounded-full shadow-lg hover:shadow-xl transition-shadow flex-shrink-0 gap-1"
        >
          <Link href="/patients/new">
            <Plus className="h-4 w-4" />
            Nuevo
          </Link>
        </Button>
      </div>

      <div className="space-y-4">
        {filteredPatients.map((patient: Patient) => {
          const selectedFormulaNames = patient.selectedFormulas
            .map(sf => formulas.find(f => f.id === sf.id)?.name)
            .filter(Boolean)
            .join(', ');

          return (
            <Link href={`/patients/${patient.id}`} key={patient.id} className="block group">
              <Card className="shadow-lg hover:shadow-xl transition-shadow hover:ring-2 hover:ring-primary/50 rounded-xl border-blue-100 overflow-hidden">
                <CardHeader className="p-4 bg-blue-100/50 rounded-t-xl relative">
                  <CardTitle className="text-lg font-bold text-blue-800 pr-20">
                    {patient.name}
                  </CardTitle>
                  {patient.admissionDate && (
                    <div className="absolute top-2 right-4 text-xs text-muted-foreground/80">
                      <ClientDate dateString={patient.admissionDate} />
                    </div>
                  )}
                  <div className="absolute bottom-0 right-4 translate-y-1/2 flex items-center gap-2">
                      <Button
                      variant="outline"
                      size="icon"
                      className="rounded-full size-9 bg-white shadow-md group/button"
                      onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          router.push(`/patients/${patient.id}?edit=true`);
                      }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                      variant="outline"
                      size="icon"
                      className="text-destructive hover:bg-primary hover:text-primary-foreground rounded-full size-9 bg-white shadow-md"
                      onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                      }}
                      >
                      <Trash2 className="h-4 w-4" />
                      </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-6 text-sm space-y-2">
                  <div>
                      <p className="font-semibold text-foreground">Diagnóstico Nutricional:</p>
                      <p className="text-muted-foreground">{patient.nutritionalDiagnosis.problem}</p>
                  </div>
                  <div>
                      <p className="font-semibold text-foreground">Prescripción:</p>
                      <p className="text-muted-foreground">
                          {selectedFormulaNames && <span className="font-medium">{selectedFormulaNames} | </span>}
                          {patient.prescriptionDetails.access || 'Oral'} | {patient.prescriptionDetails.method} | {patient.prescriptionDetails.feedsPerDay} tomas de {patient.prescriptionDetails.volumePerFeed}mL c/{patient.prescriptionDetails.frequencyHours}h
                      </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>
    </AppLayout>
  );
}
