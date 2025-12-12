
'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { useForm, FormProvider, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Patient, Formula, Filters, FilterCategory, GlimPhenotypic, GlimEtiologic } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, ChevronDown, ChevronLeft, ChevronRight, FileDown, Save, X, ArrowLeft, Loader2, Edit, Check, Filter } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { format, differenceInDays } from 'date-fns';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { formulas } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { FormulaFilters } from '@/components/ui/formula-filters';
import { useRouter, notFound, useSearchParams } from 'next/navigation';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Logo } from '@/components/icons/logo';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

// Schemas for each step
const step1Schema = z.object({
  name: z.string().min(1),
  age: z.coerce.number().min(0),
  sex: z.enum(['Masculino', 'Femenino']),
  admissionDate: z.date().optional(),
  reasonForAdmission: z.string().optional(),
  medicalDiagnosis: z.string().optional(),
  currentWeight: z.coerce.number().min(1),
  usualWeight: z.coerce.number().min(1).optional(),
  height: z.coerce.number().min(1),
  cb: z.coerce.number().optional(),
  cp: z.coerce.number().optional(),
   nfpe: z.object({
    muscleCondition: z.object({
        lossLevel: z.enum(['Leve', 'Moderada', 'Severa', 'Normal']),
    }),
    fatCondition: z.object({
        lossLevel: z.enum(['Leve', 'Moderada', 'Grave', 'Normal']),
    }),
    hydration: z.object({
        edema: z.enum(['', '1+', '2+', '3+', 'Ninguno']),
        ascitis: z.enum(['', '1+', '2+', '3+', 'Ninguno']),
    }),
    deficiencies: z.string().optional(),
  }),
  screening: z.object({
      glim: z.object({
          active: z.boolean(),
          weightLoss: z.enum(['ninguno', 'moderada', 'grave']),
          lowBmi: z.enum(['ninguno', 'moderada', 'grave']),
          muscleMass: z.enum(['ninguno', 'moderada', 'grave']),
          foodIntake: z.boolean(),
          inflammation: z.boolean(),
      }),
      vgs: z.object({
          active: z.boolean(),
          result: z.enum(['', 'A', 'B', 'C']),
      }),
      must: z.object({
          active: z.boolean(),
          imc: z.enum(['', '0', '1', '2']),
          weightLoss: z.enum(['', '0', '1', '2']),
          foodIntake: z.enum(['', '0', '2']),
      }),
      nrs: z.object({
          active: z.boolean(),
          nutritionalStatus: z.enum(['', '0', '1' , '2', '3']),
          diseaseSeverity: z.enum(['', '0', '1', '2', '3']),
      }),
  }),
  nutritionalDiagnosis: z.object({
      problem: z.string().optional(),
      etiology: z.string().optional(),
      signs: z.string().optional(),
  }),
});

const step2Schema = z.object({
  interventionDate: z.date().optional(),
  fastingType: z.enum(['', 'Ayuno corto', 'Ayuno prolongado']),
  metabolicPhase: z.enum(['', 'Fase Flow Temprano', 'Fase Flow Tardía']),
  metabolicStressLevel: z.enum(['', '0', '1', '2', '3']),
  urea24h: z.coerce.number().optional(),
  requirements: z.object({
    proteinGKg: z.coerce.number().optional(),
    carbohydratesPercent: z.coerce.number().optional(),
    propofol: z.object({
      active: z.boolean(),
      type: z.enum(['1.1', '2.2']).optional(),
      infusionRate: z.coerce.number().optional(),
      hours: z.coerce.number().optional(),
    }).optional(),
    specializedModules: z.object({
        active: z.boolean(),
        selected: z.array(z.object({
            id: z.string(),
            servings: z.coerce.number().min(0).default(1),
        })),
    }).optional(),
    stressFactor: z.coerce.number().optional(),
    activityFactor: z.coerce.number().optional(),
    energyKcalKg: z.coerce.number().optional(),
    pennStateTmax: z.coerce.number().optional(),
    pennStateVe: z.coerce.number().optional(),
    calculationType: z.enum(['quick', 'mifflin', 'penn-state', 'harris-benedict']),
    percentageToCover: z.enum(['50', '75', '100', 'custom']),
    customPercentage: z.coerce.number().optional(),
  }),
  selectedFormulas: z.array(z.object({
      id: z.string(),
      servings: z.coerce.number().min(0).default(1),
  })),
  finalPrescription: z.array(z.string()),
  prescriptionDetails: z.object({
    intervention: z.string().optional(),
  }),
  neIndications: z.object({
    hemodynamicStability: z.boolean(),
    hemodynamicStabilityDetails: z.object({
        fc: z.boolean(),
        tam: z.boolean(),
        ta: z.boolean(),
        so2: z.boolean(),
        idc: z.boolean(),
        lc: z.boolean(),
        rd: z.boolean(),
        lactato: z.boolean(),
        dco2: z.boolean(),
        svc: z.boolean(),
    }),
    functionalGITract: z.boolean(),
    inabilityToCoverOral: z.boolean(),
    malnutritionRisk: z.boolean(),
    earlyStartCritical: z.boolean(),
  }),
  contraindications: z.object({
    inestabilidadHemodinamica: z.boolean(),
    obstruccionIntestinal: z.boolean(),
    ileoParalitico: z.boolean(),
    perforacionGastrointestinal: z.boolean(),
    isquemiaIntestinal: z.boolean(),
    fistulasAltoDebito: z.boolean(),
    hemorragiaGastrointestinalGrave: z.boolean(),
    malabsorcionGastrointestinalGrave: z.boolean(),
    vomitosDiarrea: z.boolean(),
    ileoParcial: z.boolean(),
    pancreatitisAguda: z.boolean(),
    peritonitisDifusa: z.boolean(),
  }),
  refeedingSyndromeRisk: z.object({
    moderate: z.object({
        active: z.boolean(),
        imc: z.boolean(),
        weightLoss: z.boolean(),
        intake: z.boolean(),
        exam: z.boolean(),
        electrolytes: z.boolean(),
    }),
    significant: z.object({
        active: z.boolean(),
        imc: z.boolean(),
        weightLoss: z.boolean(),
        intake: z.boolean(),
        exam: z.boolean(),
        electrolytes: z.boolean(),
    }),
  }),
  enteralAccess: z.object({
    type: z.string().optional(),
    other: z.string().optional(),
  }),
});

const step3Schema = z.object({
  monitoring: z.object({
    parameters: z.object({
      glicemia: z.boolean(),
      electrolitos: z.boolean(),
      funcionRenal: z.boolean(),
      funcionHepatica: z.boolean(),
      trigliceridos: z.boolean(),
      balanceHidrico: z.boolean(),
      signosVitales: z.boolean(),
      toleranciaGastro: z.boolean(),
      funcionalidad: z.boolean(),
      composicionCorporal: z.boolean(),
    }),
  }),
});

const fullPatientSchema = step1Schema.merge(step2Schema).merge(step3Schema);
export type PatientFormData = z.infer<typeof fullPatientSchema>;

const steps = [
  { id: '1', name: 'Diagnóstico Nutricional', fields: ['name', 'age', 'sex', 'currentWeight', 'usualWeight', 'height', 'nutritionalDiagnosis', 'screening', 'cb', 'cp'] },
  { id: '2', name: 'Prescripción Nutricional', fields: ['requirements', 'selectedFormulas', 'prescriptionDetails', 'neIndications', 'contraindications', 'metabolicPhase', 'metabolicStressLevel', 'enteralAccess', 'refeedingSyndromeRisk', 'urea24h'] },
  { id: '3', name: 'Monitoreo Nutricional', fields: ['monitoring'] },
];

const ReportField = ({ label, value, unit = '' }: { label: string, value: React.ReactNode, unit?: string }) => (
    <div className="flex justify-between items-baseline py-0">
        <p className="font-medium text-muted-foreground text-sm">{label}:</p>
        <p className="text-right font-semibold text-sm">{value} {unit}</p>
    </div>
);

const ResultRow = ({ label, value, className }: { label: string, value: string, className?: string }) => (
    <div className={cn("grid grid-cols-2 text-center text-xs py-1", className)}>
        <p className="font-semibold text-left">{label}</p>
        <p>{value}</p>
    </div>
);


// Step components
function Step1({ form, imc, weightLoss, armCircInterpretation, calfCircInterpretation }: { form: any, imc: string, weightLoss: string, armCircInterpretation: string, calfCircInterpretation: string }) {
    const { control, setValue } = form;
    const screeningData = useWatch({ control, name: 'screening' });
    const age = useWatch({ control, name: 'age' });
    const muscleLossLevel = useWatch({ control, name: 'nfpe.muscleCondition.lossLevel' });
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);


    useEffect(() => {
        const numImc = parseFloat(imc);
        if (isNaN(numImc)) return;

        let imcScore = '0';
        if (numImc >= 18.5 && numImc < 20) imcScore = '1';
        else if (numImc < 18.5) imcScore = '2';
        setValue('screening.must.imc', imcScore);
    }, [imc, setValue]);
    
    useEffect(() => {
        const numImc = parseFloat(imc);
        const numAge = parseInt(age);
        if (isNaN(numImc) || isNaN(numAge)) return;

        let bmiStatus = 'ninguno';
        if (numAge < 70) {
            if (numImc < 18.5) bmiStatus = 'grave';
            else if (numImc < 20) bmiStatus = 'moderada';
        } else { // age >= 70
            if (numImc < 20) bmiStatus = 'grave';
            else if (numImc < 22) bmiStatus = 'moderada';
        }
        setValue('screening.glim.lowBmi', bmiStatus);

    }, [imc, age, setValue]);

    useEffect(() => {
        let muscleMassStatus: 'ninguno' | 'moderada' | 'grave' = 'ninguno';
        if (muscleLossLevel === 'Leve' || muscleLossLevel === 'Moderada') {
            muscleMassStatus = 'moderada';
        } else if (muscleLossLevel === 'Severa') {
            muscleMassStatus = 'grave';
        }
        setValue('screening.glim.muscleMass', muscleMassStatus);
    }, [muscleLossLevel, setValue]);

    const glimDiagnosis = useMemo(() => {
        if (!screeningData || !screeningData.glim) return 'No evaluado';
        const { weightLoss, lowBmi, muscleMass, foodIntake, inflammation } = screeningData.glim;
        
        const phenotypicCriteria = [weightLoss, lowBmi, muscleMass].filter(c => c && c !== 'ninguno');
        const etiologicCriteria = [foodIntake, inflammation].filter(c => c);

        if (etiologicCriteria.length === 0) return 'Sin desnutrición';
        
        const hasSeverePhenotypic = phenotypicCriteria.some(c => c === 'grave');
        if (hasSeverePhenotypic) return 'Desnutrición Severa';

        if (phenotypicCriteria.length > 0) return 'Desnutrición Moderada';
        
        return 'Sin desnutrición';
    }, [screeningData]);

    const mustRisk = useMemo(() => {
        if (!screeningData || !screeningData.must || !screeningData.must.active) return { risk: 'Evaluar riesgo', score: null};
        const score = parseInt(screeningData.must.imc || '0') + parseInt(screeningData.must.weightLoss || '0') + parseInt(screeningData.must.foodIntake || '0');
        if (score === 0) return { risk: 'Paciente con riesgo bajo de desnutrición', score: score };
        if (score === 1) return { risk: 'Paciente con riesgo moderado de desnutrición', score: score };
        if (score >= 2) return { risk: 'Paciente con riesgo alto de desnutrición', score: score };
        return { risk: 'Evaluar riesgo', score: score };
    }, [screeningData]);

    const nrsRisk = useMemo(() => {
        if (!screeningData || !screeningData.nrs || !screeningData.nrs.active) return { risk: 'No evaluado', score: null };
        const { nutritionalStatus, diseaseSeverity } = screeningData.nrs;
        let score = parseInt(nutritionalStatus || '0') + parseInt(diseaseSeverity || '0');
        if (age && age > 70) {
            score += 1;
        }
        if (score >= 3) return { risk: 'Paciente con riesgo de desnutrición', score: score };
        return { risk: 'Paciente sin riesgo de desnutrición', score: score };
    }, [screeningData, age]);

    if (!isMounted) {
        return null; // or a loading skeleton
    }


    return (
        <Accordion type="multiple" defaultValue={['item-1', 'item-3', 'item-6', 'item-7']} className="w-full space-y-4">
            <AccordionItem value="item-1" className="border-none data-[state=open]:ring-2 data-[state=open]:ring-primary/50 data-[state=open]:rounded-lg">
                <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline bg-card rounded-lg text-blue-800">
                    Datos Generales
                </AccordionTrigger>
                <AccordionContent className="p-4 pt-0 bg-card rounded-b-lg">
                    <div className="space-y-4">
                         <div className="grid grid-cols-1 sm:grid-cols-[2fr_1fr] gap-4">
                            <FormField control={form.control} name="name" render={({ field }) => <FormItem><FormLabel>Nombres completos</FormLabel><FormControl><Input {...field} className="border-slate-300" /></FormControl></FormItem>} />
                            <FormField control={form.control} name="age" render={({ field }) => <FormItem><FormLabel>Edad</FormLabel><FormControl><Input type="number" {...field} className="border-slate-300" /></FormControl></FormItem>} />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                            <FormField control={form.control} name="sex" render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Sexo</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl><SelectTrigger className="border-slate-300"><SelectValue placeholder="Seleccione sexo" /></SelectTrigger></FormControl>
                                    <SelectContent><SelectItem value="Masculino">Masculino</SelectItem><SelectItem value="Femenino">Femenino</SelectItem></SelectContent>
                                    </Select>
                                </FormItem>
                            )}/>
                             <FormField control={form.control} name="admissionDate" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Fecha de ingreso</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("h-10 justify-start text-left font-normal border-slate-300", !field.value && "text-muted-foreground")}><CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "dd/MM/yyyy") : <span>Elige una fecha</span>}</Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover></FormItem>)}/>
                        </div>
                        <FormField control={form.control} name="reasonForAdmission" render={({ field }) => <FormItem><FormLabel>Motivo de ingreso</FormLabel><FormControl><Input {...field} className="border-slate-300" /></FormControl></FormItem>} />
                        <FormField control={form.control} name="medicalDiagnosis" render={({ field }) => <FormItem><FormLabel>Dx médico</FormLabel><FormControl><Input {...field} className="border-slate-300" /></FormControl></FormItem>} />
                    </div>
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="border-none data-[state=open]:ring-2 data-[state=open]:ring-primary/50 data-[state=open]:rounded-lg">
                <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline bg-card rounded-lg text-blue-800">
                    Antropométrico
                </AccordionTrigger>
                <AccordionContent className="p-4 pt-0 bg-card rounded-b-lg">
                    <div className="space-y-2">
                        <div className="grid grid-cols-3 gap-2">
                            <FormField control={form.control} name="usualWeight" render={({ field }) => <FormItem><FormLabel>Peso Usual (kg)</FormLabel><FormControl><Input type="number" {...field} className="w-full border-slate-300" /></FormControl></FormItem>} />
                            <FormField control={form.control} name="currentWeight" render={({ field }) => <FormItem><FormLabel>Peso actual (kg)</FormLabel><FormControl><Input type="number" {...field} className="w-full border-slate-300" /></FormControl></FormItem>} />
                            <FormField control={form.control} name="height" render={({ field }) => <FormItem><FormLabel>Talla (cm)</FormLabel><FormControl><Input type="number" {...field} className="w-full border-slate-300" /></FormControl></FormItem>} />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                           <FormField control={form.control} name="cb" render={({ field }) => <FormItem><FormLabel>C. Braquial (cm)</FormLabel><FormControl><Input type="number" {...field} className="w-full border-slate-300" /></FormControl></FormItem>} />
                           <FormField control={form.control} name="cp" render={({ field }) => <FormItem><FormLabel>C. Pantorrilla (cm)</FormLabel><FormControl><Input type="number" {...field} className="w-full border-slate-300" /></FormControl></FormItem>} />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                           <Card className="shadow-md hover:shadow-lg transition-shadow bg-primary text-primary-foreground">
                                <CardContent className="p-1 text-center">
                                    <strong className="text-xs">IMC:</strong>
                                    <span className="text-sm block">{imc} kg/m²</span>
                                </CardContent>
                            </Card>
                            <Card className="shadow-md hover:shadow-lg transition-shadow bg-primary text-primary-foreground">
                                <CardContent className="p-1 text-center">
                                    <strong className="text-xs">Pérdida de peso:</strong>
                                    <span className="text-sm block">{weightLoss}%</span>
                                </CardContent>
                            </Card>
                            <Card className="shadow-md hover:shadow-lg transition-shadow bg-primary text-primary-foreground">
                                <CardContent className="p-1 text-center">
                                    <p className="text-xs font-semibold">C. Braquial:</p>
                                    <span className="text-sm block">{armCircInterpretation}</span>
                                </CardContent>
                            </Card>
                            <Card className="shadow-md hover:shadow-lg transition-shadow bg-primary text-primary-foreground">
                                <CardContent className="p-1 text-center">
                                    <p className="text-xs font-semibold">C. Pantorrilla:</p>
                                    <span className="text-sm block">{calfCircInterpretation}</span>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-6" className="border-none data-[state=open]:ring-2 data-[state=open]:ring-primary/50 data-[state=open]:rounded-lg">
                <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline bg-card rounded-lg text-blue-800">
                    Clínico
                </AccordionTrigger>
                <AccordionContent className="p-4 pt-0 bg-card rounded-b-lg">
                    <Tabs defaultValue="nfpe" className="w-full">
                        <TabsList className="grid w-full grid-cols-3 h-auto bg-blue-100/50">
                            <TabsTrigger value="nfpe" className="data-[state=active]:font-bold data-[state=active]:bg-blue-400 data-[state=active]:text-white text-blue-800">NFPE</TabsTrigger>
                            <TabsTrigger value="screening" className="data-[state=active]:font-bold data-[state=active]:bg-blue-400 data-[state=active]:text-white text-blue-800">Cribado</TabsTrigger>
                            <TabsTrigger value="valuation" className="data-[state=active]:font-bold data-[state=active]:bg-blue-400 data-[state=active]:text-white text-blue-800">Valoración</TabsTrigger>
                        </TabsList>
                        <TabsContent value="nfpe" className="mt-4">
                            <CardHeader className="p-0 mb-2 text-center"><CardTitle className="text-base font-bold text-center text-blue-800">Examen Físico Centrado en la Nutrición</CardTitle></CardHeader>
                            <div className="space-y-2">
                                <div className="p-4 rounded-lg bg-blue-100/50">
                                    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                                        <div className="col-span-1 space-y-1">
                                            <h4 className="font-semibold text-blue-800">Condición muscular</h4>
                                            <p className="text-xs text-muted-foreground">Músculos temporales, hombros, deltoides, clavículas, pectorales, espalda (escápula, trapecio), músculos interóseos, muslo, rodilla y pantorrilla.</p>
                                        </div>
                                        <div className="col-span-1 space-y-2">
                                            <FormField control={form.control} name="nfpe.muscleCondition.lossLevel" render={({ field }) => (
                                                <Select onValueChange={field.onChange} value={field.value}>
                                                    <FormControl><SelectTrigger className="border-slate-300"><SelectValue placeholder="Pérdida..." /></SelectTrigger></FormControl>
                                                    <SelectContent>
                                                        <SelectItem value="Normal">Normal</SelectItem>
                                                        <SelectItem value="Leve">Leve</SelectItem>
                                                        <SelectItem value="Moderada">Moderada</SelectItem>
                                                        <SelectItem value="Severa">Severa</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            )}/>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-4 rounded-lg bg-blue-100/50">
                                    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                                        <div className="col-span-1 space-y-1">
                                            <h4 className="font-semibold text-blue-800">Condición del tejido graso</h4>
                                            <p className="text-xs text-muted-foreground">Región orbital, pliegue tricipital y costillas inferiores.</p>
                                        </div>
                                        <div className="col-span-1 space-y-2">
                                            <FormField control={form.control} name="nfpe.fatCondition.lossLevel" render={({ field }) => (
                                                <Select onValueChange={field.onChange} value={field.value}>
                                                    <FormControl><SelectTrigger className="border-slate-300"><SelectValue placeholder="Pérdida..." /></SelectTrigger></FormControl>
                                                    <SelectContent>
                                                    <SelectItem value="Normal">Normal</SelectItem>
                                                    <SelectItem value="Leve">Leve</SelectItem>
                                                    <SelectItem value="Moderada">Moderada</SelectItem>
                                                    <SelectItem value="Grave">Grave</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            )}/>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-4 rounded-lg bg-blue-100/50">
                                    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                                        <div className="col-span-1 space-y-1">
                                            <h4 className="font-semibold text-blue-800">Condición Hídrica</h4>
                                        </div>
                                        <div className="col-span-1 grid grid-cols-2 gap-x-2">
                                            <FormField control={form.control} name="nfpe.hydration.edema" render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Edema</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl><SelectTrigger className="border-slate-300"><SelectValue placeholder="Edema"/></SelectTrigger></FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="Ninguno">Ninguno</SelectItem>
                                                            <SelectItem value="1+">1+</SelectItem>
                                                            <SelectItem value="2+">2+</SelectItem>
                                                            <SelectItem value="3+">3+</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </FormItem>
                                            )}/>
                                            <FormField control={form.control} name="nfpe.hydration.ascitis" render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Ascitis</FormLabel>
                                                    <Select onValueChange={field.onChange} value={field.value}>
                                                        <FormControl><SelectTrigger className="border-slate-300"><SelectValue placeholder="Ascitis"/></SelectTrigger></FormControl>
                                                        <SelectContent>
                                                            <SelectItem value="Ninguno">Ninguno</SelectItem>
                                                            <SelectItem value="1+">1+</SelectItem>
                                                            <SelectItem value="2+">2+</SelectItem>
                                                            <SelectItem value="3+">3+</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                </FormItem>
                                            )}/>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-4 rounded-lg bg-blue-100/50">
                                    <div className="grid grid-cols-2 gap-x-4 gap-y-3">
                                        <div className="col-span-1 space-y-1">
                                            <h4 className="font-semibold text-blue-800">Posibles deficiencias nutricionales</h4>
                                        </div>
                                        <div className="col-span-1">
                                            <FormField control={form.control} name="nfpe.deficiencies" render={({ field }) => <FormControl><Textarea {...field} placeholder="Observación..." className="border-slate-300" /></FormControl>} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>
                        <TabsContent value="screening" className="mt-4 space-y-4">
                            <FormField control={form.control} name="screening.must.active" render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center space-x-2 p-2 rounded-md bg-blue-100/50 border border-blue-200">
                                        <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                        <Label className='font-semibold text-blue-800'>MUST</Label>
                                    </div>
                                    {field.value && <Card className='mt-2 bg-blue-100/50 border-blue-200'><CardContent className='p-4 space-y-4'>
                                        <FormField control={form.control} name="screening.must.imc" render={({ field }) => (<FormItem><FormLabel className="text-sm font-semibold text-blue-800">IMC (kg/m2)</FormLabel><Select onValueChange={field.onChange} value={field.value} disabled><FormControl><SelectTrigger className="border-slate-300"><SelectValue placeholder="Seleccionar..."/></SelectTrigger></FormControl><SelectContent><SelectItem value="ninguno">Seleccionar...</SelectItem><SelectItem value="0">{'>20 (>30 Obesidad)'}</SelectItem><SelectItem value="1">18.5-20</SelectItem><SelectItem value="2">{'<18.5'}</SelectItem></SelectContent></Select></FormItem>)}/>
                                        <FormField control={form.control} name="screening.must.weightLoss" render={({ field }) => (<FormItem><FormLabel className="text-sm font-semibold text-blue-800">P.P. involuntaria (%) en los últimos 3-6 meses</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger className="border-slate-300"><SelectValue placeholder="Seleccionar..."/></SelectTrigger></FormControl><SelectContent><SelectItem value="ninguno">Seleccionar...</SelectItem><SelectItem value="0">{'<5'}</SelectItem><SelectItem value="1">5-10</SelectItem><SelectItem value="2">{'>10'}</SelectItem></SelectContent></Select></FormItem>)}/>
                                        <FormField control={form.control} name="screening.must.foodIntake" render={({ field }) => (<FormItem><FormLabel className="text-sm font-semibold text-blue-800">El paciente está muy enfermo y no ha habido, o es probable que no vaya a haber, aporte nutricional durante...</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger className="border-slate-300"><SelectValue placeholder="Seleccionar..."/></SelectTrigger></FormControl><SelectContent><SelectItem value="ninguno">Seleccionar...</SelectItem><SelectItem value="0">{'Menor o igual a 5 días'}</SelectItem><SelectItem value="2">{'Mayor a 5 dias'}</SelectItem></SelectContent></Select></FormItem>)}/>
                                        <CardFooter className="p-2 mt-2 bg-amber-100 rounded-md text-amber-900 font-bold text-sm">
                                            <div className="text-center w-full">
                                                <p>Puntuación: {mustRisk.score}</p>
                                                <p>{mustRisk.risk}</p>
                                            </div>
                                        </CardFooter>
                                    </CardContent></Card>}
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="screening.nrs.active" render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center space-x-2 p-2 rounded-md bg-blue-100/50 border border-blue-200">
                                        <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                        <Label className='font-semibold text-blue-800'>NRS-2002</Label>
                                    </div>
                                    {field.value && <Card className='mt-2 bg-blue-100/50 border-blue-200'><CardContent className='p-4 space-y-4'>
                                        <FormField control={form.control} name="screening.nrs.nutritionalStatus" render={({ field }) => (<FormItem><FormLabel className="text-sm font-semibold text-blue-800">Alteración del estado nutricional</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger className="whitespace-normal border-slate-300"><SelectValue placeholder="Seleccionar..."/></SelectTrigger></FormControl><SelectContent className="w-[var(--radix-select-trigger-width)]"><SelectItem value="0">Estado nutricional normal</SelectItem><SelectItem value="1">P.P. {'>5%'} en 3 meses, o ingesta {'<50-75%'} de las necesidades en la semana precedente</SelectItem><SelectItem value="2">P.P. {'>5%'} en 2 meses, o IMC de 18,5-20,5 + alteración del estado general o ingesta del 25-50% de las necesidades en la semana precedente</SelectItem><SelectItem value="3">P.P. {'>5%'} en 1 mes ({'>15%'} en 3 meses) o IMC de {'<18,5'} + alteración del estado general o ingesta del 0-25% de las necesidades en la semana precedente</SelectItem></SelectContent></Select></FormItem>)}/>
                                        <FormField control={form.control} name="screening.nrs.diseaseSeverity" render={({ field }) => (<FormItem><FormLabel className="text-sm font-semibold text-blue-800">Severidad de la enfermedad (Requerimientos/estrés-metabólico)</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger className="whitespace-normal border-slate-300"><SelectValue placeholder="Seleccionar..."/></SelectTrigger></FormControl><SelectContent className="w-[var(--radix-select-trigger-width)]"><SelectItem value="0">Requerimientos nutricionales normales</SelectItem><SelectItem value="1">Fractura de cadera. Pacientes crónicos con complicaciones agudas: hemodiálisis, diabetes, cirrosis, EPOC, oncología</SelectItem><SelectItem value="2">Cirugía mayor abdominal, ACV, Infecciones severas, neoplasias hematológicas</SelectItem><SelectItem value="3">Traumatismo craneoencefálico, Trasplante de médula ósea, Pacientes de UCI (APACHE{'>10'})</SelectItem></SelectContent></Select></FormItem>)}/>
                                        <CardFooter className="p-2 mt-2 bg-amber-100 rounded-md text-amber-900 font-bold text-sm">
                                             <div className="text-center w-full">
                                                <p>Puntuación: {nrsRisk.score}</p>
                                                <p>{nrsRisk.risk}</p>
                                            </div>
                                        </CardFooter>
                                    </CardContent></Card>}
                                </FormItem>
                            )}/>
                        </TabsContent>
                        <TabsContent value="valuation" className="mt-4 space-y-4">
                            <FormField control={form.control} name="screening.glim.active" render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center space-x-2 p-2 rounded-md bg-blue-100/50 border border-blue-200">
                                        <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                        <Label className='font-semibold text-blue-800'>Criterios GLIM</Label>
                                    </div>
                                    {field.value && <Card className='mt-2 bg-blue-100/50 border-blue-200'><CardContent className='p-4 space-y-4'>
                                        <div className='p-3 rounded-md bg-white/60 border border-blue-200'>
                                            <h4 className="font-bold text-sm mb-2 text-blue-800">Criterios Fenotípicos</h4>
                                            <div className="space-y-2">
                                                <FormField control={form.control} name="screening.glim.lowBmi" render={({ field }) => (<FormItem><FormLabel className="text-sm font-semibold text-blue-800">Bajo IMC</FormLabel><Select onValueChange={field.onChange} value={field.value} disabled><FormControl><SelectTrigger className="whitespace-normal border-slate-300"><SelectValue placeholder="Seleccionar grado..."/></SelectTrigger></FormControl><SelectContent className="w-[var(--radix-select-trigger-width)]"><SelectItem value="ninguno">Ninguno</SelectItem><SelectItem value="moderada">{'<20 si <70 años o <22 si ≥70 años'}</SelectItem><SelectItem value="grave">{'<18,5 si <70 años o <20 si ≥70 años'}</SelectItem></SelectContent></Select></FormItem>)}/>
                                                <FormField control={form.control} name="screening.glim.weightLoss" render={({ field }) => (<FormItem><FormLabel className="text-sm font-semibold text-blue-800">Pérdida de peso</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger className="whitespace-normal border-slate-300"><SelectValue placeholder="Seleccionar grado..."/></SelectTrigger></FormControl><SelectContent className="w-[var(--radix-select-trigger-width)]"><SelectItem value="ninguno">Ninguno</SelectItem><SelectItem value="moderada">{'>5-10% en 6 meses o 10-20% si >6 meses'}</SelectItem><SelectItem value="grave">{'>10% en 6 meses o >20% si >6 meses'}</SelectItem></SelectContent></Select></FormItem>)}/>
                                                <FormField control={form.control} name="screening.glim.muscleMass" render={({ field }) => (<FormItem><FormLabel className="text-sm font-semibold text-blue-800">Masa Muscular Reducida</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger className="whitespace-normal border-slate-300"><SelectValue placeholder="Seleccionar grado..."/></SelectTrigger></FormControl><SelectContent className="w-[var(--radix-select-trigger-width)]"><SelectItem value="ninguno">Ninguno</SelectItem><SelectItem value="moderada">Déficit leve a moderado</SelectItem><SelectItem value="grave">Déficit grave</SelectItem></SelectContent></Select></FormItem>)}/>
                                            </div>
                                        </div>
                                        <div className='p-3 rounded-md bg-white/60 border border-blue-200'>
                                            <h4 className="font-bold text-sm mb-2 text-blue-800">Criterios Etiológicos</h4>
                                            <div className="space-y-2">
                                                <FormField control={form.control} name="screening.glim.foodIntake" render={({ field }) => (<FormItem className="flex flex-row items-center space-x-3 space-y-0"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange}/></FormControl><Label className="text-sm font-normal leading-tight">Ingesta alimentaria reducida o reducción de la absorción</Label></FormItem>)} />
                                                <FormField control={form.control} name="screening.glim.inflammation" render={({ field }) => (<FormItem className="flex flex-row items-center space-x-3 space-y-0"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange}/></FormControl><Label className="text-sm font-normal leading-tight">Inflamación (Enfermedad aguda/crónica)</Label></FormItem>)} />
                                            </div>
                                        </div>
                                        <CardFooter className="p-2 mt-2 bg-amber-100 rounded-md">
                                            <p className="text-sm font-bold text-amber-900">Diagnóstico GLIM: <span className="font-bold">{glimDiagnosis}</span></p>
                                        </CardFooter>
                                    </CardContent></Card>}
                                </FormItem>
                            )}/>
                            <FormField control={form.control} name="screening.vgs.active" render={({ field }) => (
                                <FormItem>
                                    <div className="flex items-center space-x-2 p-2 rounded-md bg-blue-100/50 border border-blue-200">
                                        <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                        <Label className='font-semibold text-blue-800'>VGS</Label>
                                    </div>
                                    {field.value && <Card className='mt-2 bg-blue-100/50 border-blue-200'><CardContent className='p-4 space-y-2'>
                                        <FormField control={form.control} name="screening.vgs.result" render={({ field }) => (
                                            <FormItem className="space-y-3">
                                            <FormControl>
                                                <RadioGroup onValueChange={field.onChange} value={field.value} className="flex flex-col space-y-1">
                                                    <FormItem className="flex items-center space-x-3 space-y-0">
                                                        <FormControl><RadioGroupItem value="A" /></FormControl>
                                                        <Label className="font-normal text-sm leading-tight">A = Bien nutrido</Label>
                                                    </FormItem>
                                                    <FormItem className="flex items-start space-x-3 space-y-0">
                                                        <FormControl><RadioGroupItem value="B" /></FormControl>
                                                        <div>
                                                            <Label className="font-normal text-sm leading-tight">B = Sospecha de malnutrición o malnutrición moderada</Label>
                                                            <p className="text-muted-foreground text-xs">
                                                            5-10% de P.P., ingesta disminuida, pérdida de tejido subcutáneo
                                                            </p>
                                                        </div>
                                                    </FormItem>
                                                    <FormItem className="flex items-start space-x-3 space-y-0">
                                                        <FormControl><RadioGroupItem value="C" /></FormControl>
                                                        <div>
                                                            <Label className="font-normal text-sm leading-tight">C = Malnutrición severa</Label>
                                                            <p className="text-muted-foreground text-xs">
                                                            {'>10%'} de P.P., pérdida severa de masa muscular y tejido subcutáneo, edema
                                                            </p>
                                                        </div>
                                                    </FormItem>
                                                </RadioGroup>
                                            </FormControl>
                                            </FormItem>
                                        )} />
                                        <CardFooter className="p-2 mt-2 bg-amber-100 rounded-md">
                                            <p className="text-sm font-bold text-amber-900">Resultado VGS: <span className="font-bold">{screeningData?.vgs?.result || "No seleccionado"}</span></p>
                                        </CardFooter>
                                    </CardContent></Card>}
                                </FormItem>
                            )}/>
                        </TabsContent>
                    </Tabs>
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-7" className="border-none bg-primary text-primary-foreground rounded-lg data-[state=open]:rounded-lg data-[state=open]:ring-2 data-[state=open]:ring-primary/50">
                <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline rounded-lg">
                    Diagnóstico Nutricional
                </AccordionTrigger>
                <AccordionContent className="p-4 pt-0 rounded-b-lg bg-primary">
                    <div className="space-y-2">
                        <FormField control={form.control} name="nutritionalDiagnosis.problem" render={({ field }) => <FormItem><FormLabel>P (Problema)</FormLabel><FormControl><Textarea {...field} placeholder="Desnutrición calórico-proteica moderada" className="text-black border-slate-300" /></FormControl></FormItem>} />
                        <FormField control={form.control} name="nutritionalDiagnosis.etiology" render={({ field }) => <FormItem><FormLabel>E (Etiología)</FormLabel><FormControl><Textarea {...field} placeholder="Relacionado con..." className="text-black border-slate-300" /></FormControl></FormItem>} />
                        <FormField control={form.control} name="nutritionalDiagnosis.signs" render={({ field }) => <FormItem><FormLabel>S (Signos/síntomas)</FormLabel><FormControl><Textarea {...field} placeholder="Evidenciado por..." className="text-black border-slate-300" /></FormControl></FormItem>} />
                    </div>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}

function Step2({ form, isAddingPrescription, setIsAddingPrescription }: any) {
    const { control, watch } = form;
    
    const { urea24h, metabolicStressLevel, contraindications } = watch();

    const stressRecommendations = {
        '1': '130',
        '2': '110',
        '3': '80 - 100',
    };
    
    const selectedStressLevel = watch('metabolicStressLevel');
    const recommendation = stressRecommendations[selectedStressLevel as keyof typeof stressRecommendations] || 'N/A';

    const nitrogenBalance = useMemo(() => {
        const proteinGrams = 0; // Replace with actual protein calculation if available
        const nitrogenExcreted = (Number(urea24h) || 0) * 0.456 + 4;
        const nitrogenIntake = (proteinGrams || 0) / 6.25;
        const balance = nitrogenIntake - nitrogenExcreted;
        return {
            intake: nitrogenIntake.toFixed(2),
            excreted: nitrogenExcreted.toFixed(2),
            balance: balance.toFixed(2)
        };
    }, [urea24h]);

    const hasAbsoluteContraindication = useMemo(() => {
        if (!contraindications) return false;
        return contraindications.inestabilidadHemodinamica || 
               contraindications.obstruccionIntestinal || 
               contraindications.ileoParalitico || 
               contraindications.perforacionGastrointestinal || 
               contraindications.isquemiaIntestinal || 
               contraindications.fistulasAltoDebito ||
               contraindications.hemorragiaGastrointestinalGrave ||
               contraindications.malabsorcionGastrointestinalGrave;
      }, [contraindications]);
    
    return (
        <div className={cn(isAddingPrescription && 'hidden')}>
            <Accordion type="multiple" defaultValue={['item-reqs', 'item-formula']} className="w-full space-y-4">
                <AccordionItem value="item-1" className="border-none data-[state=open]:ring-2 data-[state=open]:ring-primary/50 data-[state=open]:rounded-lg">
                    <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline bg-card rounded-lg text-blue-800">
                        Indicaciones de NE
                    </AccordionTrigger>
                    <AccordionContent className="p-4 pt-0 space-y-3 bg-card rounded-b-lg">
                        <FormField control={control} name="neIndications.hemodynamicStability" render={({ field }) => (
                            <FormItem>
                                <div className="flex flex-row items-center space-x-3 space-y-0">
                                    <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                    <Label className="font-normal text-sm">Paciente con Estabilidad Hemodinámica</Label>
                                </div>
                                {field.value && (
                                    <Card className="mt-2 bg-blue-100/50 border-blue-200 p-4">
                                        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                                            {[
                                                { name: 'fc', label: 'FC (< 100 lat/min)' },
                                                { name: 'tam', label: 'TAM (> 65 mmHg)' },
                                                { name: 'ta', label: 'TA (36ºC ±0.5 ºC)' },
                                                { name: 'so2', label: 'SO2 (94-97%)' },
                                                { name: 'idc', label: 'Índice de choque diastólico (< 2)' },
                                                { name: 'lc', label: 'Llenado capilar (< 3s)' },
                                                { name: 'rd', label: 'Ritmo diurético (1-1.5 ml/kg/h)' },
                                                { name: 'lactato', label: 'Lactato (< 2 mmol/L)' },
                                                { name: 'dco2', label: 'DCo2 (2 - 6 mmHg)' },
                                                { name: 'svc', label: 'Saturación venosa central (70-80%)' },
                                            ].map(item => (
                                                <FormField key={item.name} control={control} name={`neIndications.hemodynamicStabilityDetails.${item.name}`} render={({ field }) => (
                                                    <FormItem className="flex items-center space-x-2">
                                                        <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                                        <Label className="font-normal">{item.label}</Label>
                                                    </FormItem>
                                                )} />
                                            ))}
                                        </div>
                                    </Card>
                                )}
                            </FormItem>
                        )} />
                        <FormField control={control} name="neIndications.earlyStartCritical" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Inicio Temprano en Pacientes Críticos (Primeras 24-48 horas)</Label></FormItem>} />
                        <FormField control={control} name="neIndications.malnutritionRisk" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Malnutrición o Alto Riesgo Nutricional</Label></FormItem>} />
                        <FormField control={control} name="neIndications.inabilityToCoverOral" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Incapacidad de Cubrir Requerimientos Oralmente</Label></FormItem>} />
                        <FormField control={control} name="neIndications.functionalGITract" render={({ field }) => <FormItem className="flex flex-col space-y-3"><div className="flex flex-row items-center space-x-3 space-y-0"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Tracto Gastrointestinal Funcionante</Label></div></FormItem>} />
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-contra" className="border-none data-[state=open]:ring-2 data-[state=open]:ring-primary/50 data-[state=open]:rounded-lg">
                    <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline bg-card rounded-lg text-blue-800">
                        Contraindicaciones de NE
                    </AccordionTrigger>
                     <AccordionContent className="p-4 pt-0 space-y-4 bg-card rounded-b-lg">
                        <Tabs defaultValue="absolutas" className="w-full">
                            <TabsList className="grid w-full grid-cols-2 h-auto bg-blue-100/50">
                                <TabsTrigger value="absolutas" className="data-[state=active]:font-bold data-[state=active]:bg-blue-400 data-[state=active]:text-white text-blue-800">Absolutas</TabsTrigger>
                                <TabsTrigger value="relativas" className="data-[state=active]:font-bold data-[state=active]:bg-blue-400 data-[state=active]:text-white text-blue-800">Relativas</TabsTrigger>
                            </TabsList>
                            <TabsContent value="absolutas" className="mt-4">
                                <div className="space-y-2">
                                    <FormField control={control} name="contraindications.inestabilidadHemodinamica" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-2 rounded-md hover:bg-blue-50/50"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Inestabilidad Hemodinámica</Label></FormItem>} />
                                    <FormField control={control} name="contraindications.obstruccionIntestinal" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-2 rounded-md hover:bg-blue-50/50"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Obstrucción Intestinal Completa</Label></FormItem>} />
                                    <FormField control={control} name="contraindications.ileoParalitico" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-2 rounded-md hover:bg-blue-50/50"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Íleo Paralítico Severo/Atonía Intestinal</Label></FormItem>} />
                                    <FormField control={control} name="contraindications.perforacionGastrointestinal" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-2 rounded-md hover:bg-blue-50/50"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Perforación Gastrointestinal</Label></FormItem>} />
                                    <FormField control={control} name="contraindications.isquemiaIntestinal" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-2 rounded-md hover:bg-blue-50/50"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Isquemia Intestinal Confirmada</Label></FormItem>} />
                                    <FormField control={control} name="contraindications.fistulasAltoDebito" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-2 rounded-md hover:bg-blue-50/50"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Fístulas Gastrointestinales de Alto Débito</Label></FormItem>} />
                                    <FormField control={control} name="contraindications.hemorragiaGastrointestinalGrave" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-2 rounded-md hover:bg-blue-50/50"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Hemorragia gastrointestinal grave</Label></FormItem>} />
                                    <FormField control={control} name="contraindications.malabsorcionGastrointestinalGrave" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-2 rounded-md hover:bg-blue-50/50"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Malabsorción gastrointestinal grave</Label></FormItem>} />
                                </div>
                            </TabsContent>
                            <TabsContent value="relativas" className="mt-4">
                                <div className="space-y-2">
                                    <FormField control={control} name="contraindications.vomitosDiarrea" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-2 rounded-md hover:bg-blue-50/50"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Vómitos o Diarrea Intratables</Label></FormItem>} />
                                    <FormField control={control} name="contraindications.ileoParcial" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-2 rounded-md hover:bg-blue-50/50"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Íleo Parcial o Leve</Label></FormItem>} />
                                    <FormField control={control} name="contraindications.pancreatitisAguda" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-2 rounded-md hover:bg-blue-50/50"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Pancreatitis Aguda Grave</Label></FormItem>} />
                                    <FormField control={control} name="contraindications.peritonitisDifusa" render={({ field }) => <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-2 rounded-md hover:bg-blue-50/50"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><Label className="font-normal text-sm">Peritonitis difusa</Label></FormItem>} />
                                </div>
                            </TabsContent>
                        </Tabs>
                        {hasAbsoluteContraindication && (
                        <Alert variant="destructive" className="mt-4">
                            <AlertTitle>Alerta de Contraindicación Absoluta</AlertTitle>
                            <AlertDescription>
                            Retrasar inicio de Nutrición Enteral. Diagnóstico nutricional reservado hasta revaloración y indicación de NE.
                            </AlertDescription>
                        </Alert>
                    )}
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-stress" className="border-none data-[state=open]:ring-2 data-[state=open]:ring-primary/50 data-[state=open]:rounded-lg">
                    <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline bg-card rounded-lg text-blue-800">
                        Tipo de Ayuno y Estrés Metabólico
                    </AccordionTrigger>
                    <AccordionContent className="p-4 pt-0 space-y-4 bg-card rounded-b-lg">
                        <FormField control={control} name="fastingType" render={({ field }) => (
                            <FormItem>
                                <FormLabel className='text-blue-800'>Tipo de Ayuno</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl><SelectTrigger className="border-slate-300"><SelectValue placeholder="Seleccione un tipo..." /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        <SelectItem value="Ayuno corto">Ayuno corto</SelectItem>
                                        <SelectItem value="Ayuno prolongado">Ayuno prolongado</SelectItem>
                                    </SelectContent>
                                </Select>
                            </FormItem>
                        )}/>
                        <FormField control={control} name="metabolicPhase" render={({ field }) => (
                            <FormItem>
                                <FormLabel className='text-blue-800'>Fase metabólica de estrés</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl><SelectTrigger className="border-slate-300"><SelectValue placeholder="Seleccione una fase..." /></SelectTrigger></FormControl>
                                    <SelectContent>
                                        <SelectItem value="Fase Flow Temprano">Fase Flow Temprano</SelectItem>
                                        <SelectItem value="Fase Flow Tardía">Fase Flow Tardía</SelectItem>
                                    </SelectContent>
                                </Select>
                            </FormItem>
                        )}/>
                        
                        <FormField control={control} name="metabolicStressLevel" render={({ field }) => (
                            <FormItem>
                                <FormLabel className='text-blue-800'>Grado de estrés</FormLabel>
                                <div className="mb-2 p-2 rounded-lg bg-blue-100/50 flex items-center gap-2">
                                    <Label htmlFor="urea24h" className="text-sm shrink-0">Urea 24 Hrs</Label>
                                    <FormField control={control} name="urea24h" render={({ field: ureaField }) => (
                                        <FormItem className='flex-1'>
                                            <FormControl><Input id="urea24h" type="number" {...ureaField} placeholder="g" className="border-slate-300 h-8 max-w-[60px]" /></FormControl>
                                        </FormItem>
                                    )}/>
                                    <div className="flex-1 mt-auto">
                                        <p className="text-sm text-muted-foreground">N. Excretado (g): <span className="font-bold text-primary">{nitrogenBalance.excreted}</span></p>
                                    </div>
                                </div>
                                <ScrollArea className="w-full">
                                    <Table className="border rounded-lg bg-blue-50/30 text-xs whitespace-nowrap">
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="w-40">Parámetros</TableHead>
                                                <TableHead className="text-center">Grado 1</TableHead>
                                                <TableHead className="text-center">Grado 2</TableHead>
                                                <TableHead className="text-center">Grado 3</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            <TableRow><TableCell className="font-semibold">Glucemia (mg/dl)</TableCell><TableCell className="text-center">125 +/- 25</TableCell><TableCell className="text-center">150 +/- 25</TableCell><TableCell className="text-center">180 +/- 25</TableCell></TableRow>
                                            <TableRow><TableCell className="font-semibold">Resistencia a la Insulina</TableCell><TableCell className="text-center">No</TableCell><TableCell className="text-center">Sí / No</TableCell><TableCell className="text-center">Sí</TableCell></TableRow>
                                            <TableRow><TableCell className="font-semibold">IVO2 (ml/min/m²)</TableCell><TableCell className="text-center">130 +/- 10</TableCell><TableCell className="text-center">140 +/- 10</TableCell><TableCell className="text-center">160 +/- 10</TableCell></TableRow>
                                            <TableRow><TableCell className="font-semibold">N orina (g/d)</TableCell><TableCell className="text-center">5 - 10</TableCell><TableCell className="text-center">10 - 15</TableCell><TableCell className="text-center">&gt; 15</TableCell></TableRow>
                                            <TableRow><TableCell className="font-semibold">RQ (Cociente Respiratorio)</TableCell><TableCell className="text-center">0,85</TableCell><TableCell className="text-center">0,8 - 0,75</TableCell><TableCell className="text-center">0,88 - 1</TableCell></TableRow>
                                            <TableRow className="bg-blue-200/60">
                                                <TableCell className="font-semibold">Seleccionar Grado</TableCell>
                                                <TableCell className="text-center"><RadioGroup onValueChange={field.onChange} value={field.value} className="justify-center"><FormItem><FormControl><RadioGroupItem value="1" /></FormControl></FormItem></RadioGroup></TableCell>
                                                <TableCell className="text-center"><RadioGroup onValueChange={field.onChange} value={field.value} className="justify-center"><FormItem><FormControl><RadioGroupItem value="2" /></FormControl></FormItem></RadioGroup></TableCell>
                                                <TableCell className="text-center"><RadioGroup onValueChange={field.onChange} value={field.value} className="justify-center"><FormItem><FormControl><RadioGroupItem value="3" /></FormControl></FormItem></RadioGroup></TableCell>
                                            </TableRow>
                                        </TableBody>
                                    </Table>
                                    <ScrollBar orientation="horizontal" />
                                </ScrollArea>
                                <Card className="bg-amber-100/60 border-amber-200 mt-2">
                                    <CardContent className="p-2 text-center">
                                        <p className="text-sm font-semibold text-amber-800">
                                            Kcal no proteicas / g de Nitrógeno: <span className="font-bold">{recommendation}</span>
                                        </p>
                                    </CardContent>
                                </Card>
                            </FormItem>
                        )}/>
                    </AccordionContent>
                </AccordionItem>
                <AccordionItem value="item-refeeding" className="border-none data-[state=open]:ring-2 data-[state=open]:ring-primary/50 data-[state=open]:rounded-lg">
                    <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline bg-card rounded-lg text-blue-800">
                        Riesgo de Síndrome de Realimentación
                    </AccordionTrigger>
                    <AccordionContent className="p-4 pt-0 space-y-4 bg-card rounded-b-lg">
                        <Tabs defaultValue="moderate" className="w-full">
                            <TabsList className="grid w-full grid-cols-2 h-auto bg-blue-100/50">
                                <TabsTrigger value="moderate" className="data-[state=active]:font-bold data-[state=active]:bg-blue-400 data-[state=active]:text-white text-blue-800">Riesgo Moderado</TabsTrigger>
                                <TabsTrigger value="significant" className="data-[state=active]:font-bold data-[state=active]:bg-blue-400 data-[state=active]:text-white text-blue-800">Riesgo Significativo</TabsTrigger>
                            </TabsList>
                            <TabsContent value="moderate" className="mt-4">
                                <Card className="bg-blue-100/50 border-blue-200">
                                    <CardHeader className="p-4">
                                        <CardDescription>Necesitas 2 o más criterios para clasificar como riesgo moderado.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="p-4 pt-0 space-y-2">
                                        <FormField control={control} name="refeedingSyndromeRisk.moderate.imc" render={({ field: subField }) => (<FormItem className="flex items-center space-x-2"><Checkbox checked={subField.value} onCheckedChange={subField.onChange} /><Label className="font-normal text-sm">IMC: 16 – 18.5 kg/m²</Label></FormItem>)} />
                                        <FormField control={control} name="refeedingSyndromeRisk.moderate.weightLoss" render={({ field: subField }) => (<FormItem className="flex items-center space-x-2"><Checkbox checked={subField.value} onCheckedChange={subField.onChange} /><Label className="font-normal text-sm">Peso: Pérdida del 5% en 1 mes.</Label></FormItem>)} />
                                        <FormField control={control} name="refeedingSyndromeRisk.moderate.intake" render={({ field: subField }) => (<FormItem className="flex items-start space-x-2"><Checkbox checked={subField.value} onCheckedChange={subField.onChange} /><Label className="font-normal text-sm leading-tight">{'Ayuno / Ingesta: Ingesta nula o insignificante por 5–6 días o <75% del REE por >7 días (enfermedad o lesión aguda) o <75% del REE por >1 mes.'}</Label></FormItem>)} />
                                        <FormField control={control} name="refeedingSyndromeRisk.moderate.exam" render={({ field: subField }) => (<FormItem className="flex items-center space-x-2"><Checkbox checked={subField.value} onCheckedChange={subField.onChange} /><Label className="font-normal text-sm">Examen físico: Pérdida de grasa o masa muscular leve/moderada.</Label></FormItem>)} />
                                        <FormField control={control} name="refeedingSyndromeRisk.moderate.electrolytes" render={({ field: subField }) => (<FormItem className="flex items-start space-x-2"><Checkbox checked={subField.value} onCheckedChange={subField.onChange} /><Label className="font-normal text-sm leading-tight">Electrolitos: Niveles mínimamente bajos o con necesidad de suplementación mínima.</Label></FormItem>)} />
                                    </CardContent>
                                </Card>
                            </TabsContent>
                            <TabsContent value="significant" className="mt-4">
                                <Card className="bg-blue-100/50 border-blue-200">
                                    <CardHeader className="p-4">
                                        <CardDescription>Necesitas 1 o más criterios para clasificar como riesgo significativo.</CardDescription>
                                    </CardHeader>
                                    <CardContent className="p-4 pt-0 space-y-2">
                                        <FormField control={control} name="refeedingSyndromeRisk.significant.imc" render={({ field: subField }) => (<FormItem className="flex items-center space-x-2"><Checkbox checked={subField.value} onCheckedChange={subField.onChange} /><Label className="font-normal text-sm">IMC: {'<'} 16 kg/m²</Label></FormItem>)} />
                                        <FormField control={control} name="refeedingSyndromeRisk.significant.weightLoss" render={({ field: subField }) => (<FormItem className="flex items-start space-x-2"><Checkbox checked={subField.value} onCheckedChange={subField.onChange} /><Label className="font-normal text-sm leading-tight">Peso: Pérdida rápida ({'>7.5%'} en 3 meses o {'>10%'} en 6 meses).</Label></FormItem>)} />
                                        <FormField control={control} name="refeedingSyndromeRisk.significant.intake" render={({ field: subField }) => (<FormItem className="flex items-start space-x-2"><Checkbox checked={subField.value} onCheckedChange={subField.onChange} /><Label className="font-normal text-sm leading-tight">{'Ayuno / Ingesta: (Cualquiera de estas situaciones): Ingesta nula o insignificante por >7 días o <50% del REE por >5 días (enfermedad o lesión aguda) o <50% del REE por >1 mes.'}</Label></FormItem>)} />
                                        <FormField control={control} name="refeedingSyndromeRisk.significant.exam" render={({ field: subField }) => (<FormItem className="flex items-center space-x-2"><Checkbox checked={subField.value} onCheckedChange={subField.onChange} /><Label className="font-normal text-sm">Examen físico: Signos de desnutrición severa (pérdida grasa/muscular).</Label></FormItem>)} />
                                        <FormField control={control} name="refeedingSyndromeRisk.significant.electrolytes" render={({ field: subField }) => (<FormItem className="flex items-start space-x-2"><Checkbox checked={subField.value} onCheckedChange={subField.onChange} /><Label className="font-normal text-sm leading-tight">Electrolitos: Desequilibrios importantes de Potasio, Fósforo o Magnesio (o necesidad de alto aporte).</Label></FormItem>)} />
                                    </CardContent>
                                </Card>
                            </TabsContent>
                        </Tabs>
                    </AccordionContent>
                </AccordionItem>

               
                <AccordionItem value="item-prescription" className="border-none bg-primary text-primary-foreground rounded-lg data-[state=open]:rounded-lg data-[state=open]:ring-2 data-[state=open]:ring-primary/50">
                    <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline rounded-lg">
                        Prescripción Nutricional
                    </AccordionTrigger>
                    <AccordionContent className="p-4 pt-0 space-y-4 bg-primary rounded-b-lg">
                        <Card className="p-3 bg-primary text-primary-foreground">
                            <CardContent className="p-0 space-y-2">
                                <Button type="button" variant="outline" className="w-full bg-primary-foreground/10 text-primary-foreground hover:bg-primary-foreground/20" onClick={() => setIsAddingPrescription(true)}>
                                    Agregar Nueva Prescripción
                                </Button>
                            </CardContent>
                        </Card>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
        </div>
    );
}

function Step3({ form }: { form: any }) {
    const { control } = form;

    const monitoringParameters = [
        { name: 'glicemia', label: 'Glicemia' },
        { name: 'electrolitos', label: 'Electrolitos séricos (P, K, Mg)' },
        { name: 'funcionRenal', label: 'Función renal (urea, creatinina)' },
        { name: 'funcionHepatica', label: 'Función hepática' },
        { name: 'trigliceridos', label: 'Triglicéridos' },
        { name: 'balanceHidrico', label: 'Balance hídrico' },
        { name: 'signosVitales', label: 'Signos vitales' },
        { name: 'toleranciaGastro', label: 'Tolerancia gastrointestinal' },
        { name: 'funcionalidad', label: 'Funcionalidad (fuerza de agarre)' },
        { name: 'composicionCorporal', label: 'Composición corporal (BIA)' },
    ];

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-primary text-base">Monitoreo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                {monitoringParameters.map(param => (
                    <FormField
                        key={param.name}
                        control={control}
                        name={`monitoring.parameters.${param.name}`}
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-center space-x-3 space-y-0 p-2 rounded-md hover:bg-muted">
                                <FormControl>
                                    <Checkbox
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                                <Label className="font-normal text-sm">{param.label}</Label>
                            </FormItem>
                        )}
                    />
                ))}
            </CardContent>
        </Card>
    );
}

interface PatientFormProps {
  patientId?: string;
  isCreating?: boolean;
}

function NewPrescriptionView({
    setIsAddingPrescription,
    form,
    nutrientCalculations,
    savedCollections,
}: {
    setIsAddingPrescription: (isAdding: boolean) => void,
    form: any,
    nutrientCalculations: any,
    savedCollections: any,
}) {
    const { control, watch, setValue, getValues } = form;
    const { finalPrescription, urea24h, requirements } = watch();
    const [isFilterDialogOpen, setFilterDialogOpen] = useState(false);
    
    const [searchTerm, setSearchTerm] = useState('');
    const [localFilters, setLocalFilters] = useState<Filters>({
      collection: 'General', composition: [], modules: [], specialConditions: [], caloricDensity: [], proteinContent: [], osmolarity: [], other: [], presentation: [], aporteDeNutrientes: [],
    });
    
    const finalCalculations = nutrientCalculations;

    const nitrogenBalance = useMemo(() => {
        const nitrogenExcreted = (Number(urea24h) || 0) * 0.456 + 4;
        const nitrogenIntake = (finalCalculations.protein.grams || 0) / 6.25;
        const balance = nitrogenIntake - nitrogenExcreted;
        return {
            intake: nitrogenIntake.toFixed(2),
            excreted: nitrogenExcreted.toFixed(2),
            balance: balance.toFixed(2)
        };
    }, [urea24h, finalCalculations.protein.grams]);

    const specializedModules = useMemo(() => {
        return formulas.filter(f => ['Abintra®', 'GLUTAPAK®-10'].includes(f.name));
    }, []);

    const handleSelectModule = (moduleId: string) => {
        const currentModules = getValues('requirements.specializedModules.selected') || [];
        if (!currentModules.some((m: any) => m.id === moduleId)) {
            setValue('requirements.specializedModules.selected', [...currentModules, { id: moduleId, servings: 1 }]);
        }
    };
    
    const handleRemoveModule = (moduleId: string) => {
        const currentModules = getValues('requirements.specializedModules.selected') || [];
        setValue('requirements.specializedModules.selected', currentModules.filter((m: any) => m.id !== moduleId));
    };

    const handleSelectFormula = (formula: Formula) => {
        const currentSelected = getValues('selectedFormulas') as { id: string, servings: number }[];
        if (!currentSelected.some(sf => sf.id === formula.id)) {
            const energyPerServing = parseFloat(formula.macrosPerPortion?.['Energía']?.split(' ')[0].replace(',', '.') || '0');
            const suggestedServings = finalCalculations.prescribedEnergy > 0 && energyPerServing > 0
                ? Math.round(finalCalculations.prescribedEnergy / energyPerServing)
                : 1;

            setValue('selectedFormulas', [...currentSelected, { id: formula.id, servings: suggestedServings || 1 }]);
        }
    };
    
    const handleRemoveFormula = (formulaId: string) => {
        const currentSelected = getValues('selectedFormulas') as { id: string, servings: number }[];
        setValue('selectedFormulas', currentSelected.filter(sf => sf.id !== formulaId));
        
        const currentFinalPrescription = getValues('finalPrescription') as string[];
        setValue('finalPrescription', currentFinalPrescription.filter(id => id !== formulaId));
    };

    const handleFinalPrescriptionToggle = (formulaId: string) => {
        const currentSelection = getValues('finalPrescription') || [];
        const newSelection = currentSelection.includes(formulaId)
            ? currentSelection.filter((id: string) => id !== formulaId)
            : [...currentSelection, formulaId];
        setValue('finalPrescription', newSelection);
    };

    const filteredFormulas = useMemo(() => {
        let sourceFormulas = formulas.filter(f => f.composition !== 'Módulos');

        if (localFilters.collection && localFilters.collection !== 'General' && savedCollections[localFilters.collection]) {
            const collectionIds = new Set(savedCollections[localFilters.collection]);
            sourceFormulas = sourceFormulas.filter(f => collectionIds.has(f.id));
        }

        return sourceFormulas.filter((formula) => {
          const searchMatch =
            formula.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            formula.brand.toLowerCase().includes(searchTerm.toLowerCase());

          const filterMatch = Object.entries(localFilters).every(([key, values]) => {
            if (key === 'collection' || values.length === 0) return true;
            if (key === 'modules' || key === 'osmolarity' || key === 'other' || key === 'aporteDeNutrientes') {
                return values.some(v => formula.specialFeatures.includes(v as any));
            }
             if (key === 'caloricDensity') {
                return values.some(v => v.startsWith(formula.caloricDensity));
            }

            if (key === 'proteinContent') {
                return values.some(v => v.startsWith(formula.proteinContent));
            }

            const formulaValue = formula[key as keyof Formula];
            if (Array.isArray(formulaValue)) {
              return values.some(v => formulaValue.includes(v as any));
            }
            return values.includes(formulaValue as string);
          });

          return searchMatch && filterMatch;
        });
    }, [searchTerm, localFilters, savedCollections]);
    
    const appliedFiltersString = useMemo(() => {
        return Object.entries(localFilters).flatMap(([key, value]) => key === 'collection' ? [] : value).join(', ');
    }, [localFilters]);

    return (
        <div className="bg-background p-4 space-y-4 flex-1 pb-20">
             <div className="flex justify-between items-center mb-4">
                <Button type="button" variant="ghost" size="icon" onClick={() => setIsAddingPrescription(false)}>
                    <ArrowLeft />
                </Button>
                <h3 className="text-xl font-bold text-primary text-center">Nueva Prescripción</h3>
                <Button type="button" variant="ghost" size="icon" onClick={() => setIsAddingPrescription(false)}>
                    <X />
                </Button>
            </div>
            <Accordion type="multiple" defaultValue={['item-reqs', 'item-formula', 'item-intervention-date', 'item-percentage-required', 'item-enteral-access', 'item-requirements-calculation', 'item-formula-selection' ]} className="w-full space-y-4">
                <AccordionItem value="item-intervention-date" className="border-none">
                    <Card>
                        <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline rounded-lg text-blue-800">Día y Fecha de Intervención</AccordionTrigger>
                        <AccordionContent className="p-4 pt-0">
                           <FormField control={control} name="interventionDate" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Fecha de intervención</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("h-10 justify-start text-left font-normal border-slate-300", !field.value && "text-muted-foreground")}><CalendarIcon className="mr-2 h-4 w-4" />{field.value ? format(field.value, "dd/MM/yyyy") : <span>Elige fecha</span>}</Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover></FormItem>)}/>
                        </AccordionContent>
                    </Card>
                </AccordionItem>
                <AccordionItem value="item-percentage-required" className="border-none">
                    <Card>
                        <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline rounded-lg text-blue-800">Porcentaje Requerido</AccordionTrigger>
                        <AccordionContent className="p-4 pt-0">
                            <FormField
                              control={control}
                              name="requirements.percentageToCover"
                              render={({ field }) => (
                                <FormItem className="flex flex-col gap-1">
                                  <div className='flex items-center gap-2'>
                                    <RadioGroup onValueChange={field.onChange} value={field.value} className="flex gap-1">
                                      <FormItem><Label htmlFor="req-50" className={cn("flex items-center justify-center px-2 py-1 text-xs border rounded-md cursor-pointer", field.value === '50' ? 'bg-amber-400 text-amber-900 border-amber-500' : 'bg-muted text-muted-foreground border-transparent')}><RadioGroupItem value="50" id="req-50" className="sr-only" />50%</Label></FormItem>
                                      <FormItem><Label htmlFor="req-75" className={cn("flex items-center justify-center px-2 py-1 text-xs border rounded-md cursor-pointer", field.value === '75' ? 'bg-amber-400 text-amber-900 border-amber-500' : 'bg-muted text-muted-foreground border-transparent')}><RadioGroupItem value="75" id="req-75" className="sr-only" />75%</Label></FormItem>
                                      <FormItem><Label htmlFor="req-100" className={cn("flex items-center justify-center px-2 py-1 text-xs border rounded-md cursor-pointer", field.value === '100' ? 'bg-amber-400 text-amber-900 border-amber-500' : 'bg-muted text-muted-foreground border-transparent')}><RadioGroupItem value="100" id="req-100" className="sr-only" />100%</Label></FormItem>
                                      <FormItem><Label htmlFor="req-custom" className={cn("flex items-center justify-center px-2 py-1 text-xs border rounded-md cursor-pointer", field.value === 'custom' ? 'bg-amber-400 text-amber-900 border-amber-500' : 'bg-muted text-muted-foreground border-transparent')}><RadioGroupItem value="custom" id="req-custom" className="sr-only" />Otro</Label></FormItem>
                                    </RadioGroup>
                                    {requirements.percentageToCover === 'custom' && (
                                      <FormField control={control} name="requirements.customPercentage" render={({ field }) => (
                                        <FormItem className='w-16'>
                                          <FormControl><Input type="number" {...field} placeholder="%" className="h-8 text-center text-black border-slate-300" /></FormControl>
                                        </FormItem>
                                      )} />
                                    )}
                                  </div>
                                </FormItem>
                              )}
                            />
                        </AccordionContent>
                    </Card>
                </AccordionItem>
                <AccordionItem value="item-enteral-access" className="border-none">
                    <Card>
                        <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline rounded-lg text-blue-800">Acceso Enteral</AccordionTrigger>
                        <AccordionContent className="p-4 pt-0">
                           {/* Content for Acceso Enteral will go here */}
                        </AccordionContent>
                    </Card>
                </AccordionItem>
                <AccordionItem value="item-requirements-calculation" className="border-none">
                  <Card>
                    <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline rounded-lg text-blue-800">
                      Cálculo de Requerimientos
                    </AccordionTrigger>
                    <AccordionContent className="p-4 pt-0 space-y-4">
                        <Card className="border-blue-200">
                          <CardHeader><CardTitle className="text-primary text-base">Requerimientos Energéticos</CardTitle></CardHeader>
                          <CardContent className="space-y-3">
                          <FormField
                                  control={control}
                                  name="requirements.calculationType"
                                  render={({ field }) => (
                                      <FormItem>
                                      <FormLabel>Seleccionar</FormLabel>
                                      <Select onValueChange={field.onChange} value={field.value}>
                                          <FormControl>
                                          <SelectTrigger><SelectValue placeholder="Seleccionar fórmula..." /></SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                              <SelectItem value="quick">Estimación Rápida</SelectItem>
                                              <SelectItem value="mifflin">Mifflin-St Jeor</SelectItem>
                                              <SelectItem value="harris-benedict">Harris-Benedict</SelectItem>
                                              <SelectItem value="penn-state">Penn State</SelectItem>
                                          </SelectContent>
                                      </Select>
                                      </FormItem>
                                  )}
                              />
                              
                              {(requirements.calculationType === 'mifflin' || requirements.calculationType === 'harris-benedict') && (
                                  <div className="flex items-end gap-2 pl-2">
                                      <div className="flex-1 grid grid-cols-2 gap-2">
                                          <FormField control={control} name="requirements.stressFactor" render={({ field: stressField }) => (
                                              <FormItem>
                                                  <FormLabel className="text-sm shrink-0">F. Estrés</FormLabel>
                                                  <FormControl><Input type="number" {...stressField} placeholder="1.2" className="h-8 w-full border-slate-300" /></FormControl>
                                              </FormItem>
                                          )} />
                                          <FormField control={control} name="requirements.activityFactor" render={({ field: activityField }) => (
                                              <FormItem>
                                                  <FormLabel className="text-sm shrink-0">F. Actividad</FormLabel>
                                                  <FormControl><Input type="number" {...activityField} placeholder="1.2" className="h-8 w-full border-slate-300" /></FormControl>
                                              </FormItem>
                                          )} />
                                      </div>
                                      <div className="p-2 bg-primary text-primary-foreground rounded-md text-center">
                                          <p className="text-sm font-bold">REE: {requirements.calculationType === 'mifflin' ? finalCalculations.mifflinStJeor.toFixed(0) : finalCalculations.harrisBenedict.toFixed(0)} kcal</p>
                                      </div>
                                  </div>
                              )}

                              {requirements.calculationType === 'quick' && (
                                  <div className="flex items-end gap-2 pl-2">
                                      <FormField control={control} name="requirements.energyKcalKg" render={({ field: kcalField }) => (
                                          <FormItem className="flex-1">
                                              <FormLabel>Estimación (kcal/kg)</FormLabel>
                                              <FormControl>
                                                  <Input type="number" {...kcalField} placeholder="kcal/kg" className="h-8 w-full text-center border-slate-300" />
                                              </FormControl>
                                          </FormItem>
                                      )} />
                                  </div>
                              )}
                              
                              {requirements.calculationType === 'penn-state' && (
                                  <div className="grid grid-cols-[1fr_1fr_auto] items-end gap-2 pl-2">
                                      <FormField control={control} name="requirements.pennStateTmax" render={({ field }) => <FormItem><FormLabel className="text-xs">Tmax (°C)</FormLabel><FormControl><Input type="number" {...field} placeholder="37" className="w-20 border-slate-300 h-8" /></FormControl></FormItem>} />
                                      <FormField control={control} name="requirements.pennStateVe" render={({ field }) => <FormItem><FormLabel className="text-xs">VE (L/min)</FormLabel><FormControl><Input type="number" {...field} placeholder="10" className="w-20 border-slate-300 h-8" /></FormControl></FormItem>} />
                                      <div className="p-1.5 bg-primary text-primary-foreground rounded-md text-center">
                                          <p className="text-sm font-bold">{finalCalculations.pennState > 0 ? finalCalculations.pennState.toFixed(0) : '...'} kcal</p>
                                      </div>
                                  </div>
                              )}
                          </CardContent>
                      </Card>
                      <Card className="border-blue-200">
                          <CardHeader className="text-center">
                              <CardTitle className="text-primary text-base">Requerimientos de Macronutrientes</CardTitle>
                              <CardDescription className="bg-gradient-to-r from-primary to-accent text-primary-foreground text-center font-bold text-lg p-2 rounded-lg">
                                  {finalCalculations.prescribedEnergy.toFixed(0)} kcal
                              </CardDescription>
                          </CardHeader>
                          <CardContent className='space-y-3'>
                              <div className="grid grid-cols-2 items-end gap-2">
                                  <FormField control={control} name="requirements.proteinGKg" render={({ field }) => <FormItem><FormLabel>Proteína (g/kg)</FormLabel><FormControl><Input type="number" {...field} placeholder="g/kg" className="h-8 text-center border-slate-300" /></FormControl></FormItem>} />
                                  <FormField control={control} name="requirements.carbohydratesPercent" render={({ field }) => <FormItem><FormLabel>Carbohidratos (%)</FormLabel><FormControl><Input type="number" {...field} placeholder="%" className="h-8 text-center border-slate-300" /></FormControl></FormItem>} />
                              </div>
                              
                              <Card className="mt-4 rounded-lg">
                                  <CardContent className="p-2 pt-2">
                                      <div className="grid grid-cols-5 text-center text-xs font-bold mb-1 px-2 pt-2">
                                          <span className="col-start-1 text-left">Macro</span>
                                          <span>Gramos</span>
                                          <span>g/kg</span>
                                          <span>Kcal</span>
                                          <span>% VCT</span>
                                      </div>
                                      <div className="grid grid-cols-5 text-center text-xs py-1 px-2">
                                          <p className="font-semibold text-left">Proteína</p>
                                          <p>{finalCalculations.protein.grams.toFixed(1)} g</p>
                                          <p>{finalCalculations.protein.gPerKg.toFixed(1)} g/kg</p>
                                          <p>{finalCalculations.protein.kcal.toFixed(0)} kcal</p>
                                          <p>{finalCalculations.protein.percentage.toFixed(1)}%</p>
                                      </div>
                                      <div className="grid grid-cols-5 text-center text-xs py-1 px-2">
                                          <p className="font-semibold text-left">Carbs</p>
                                          <p>{finalCalculations.carbs.grams.toFixed(1)} g</p>
                                          <p>{finalCalculations.carbs.gPerKg.toFixed(1)} g/kg</p>
                                          <p>{finalCalculations.carbs.kcal.toFixed(0)} kcal</p>
                                          <p>{finalCalculations.carbs.percentage.toFixed(1)}%</p>
                                      </div>
                                      <div className="grid grid-cols-5 text-center text-xs py-1 px-2">
                                          <p className="font-semibold text-left">Grasas</p>
                                          <p>{finalCalculations.fats.grams.toFixed(1)} g</p>
                                          <p>{finalCalculations.fats.gPerKg.toFixed(1)} g/kg</p>
                                          <p>{finalCalculations.fats.kcal.toFixed(0)} kcal</p>
                                          <p>{finalCalculations.fats.percentage.toFixed(1)}%</p>
                                      </div>
                                      <Separator className="my-2 bg-primary-foreground/20" />
                                      <div className="grid grid-cols-2 gap-2 pt-1 px-2">
                                      <ResultRow label="Nitrógeno (g)" value={finalCalculations.nitrogen.toFixed(2)} />
                                      <ResultRow label="Kcal no Prot/g N" value={finalCalculations.nonProteinCalorieNitrogenRatio.toFixed(0)} />
                                      </div>
                                  </CardContent>
                              </Card>
                              
                              <Card className="mt-2">
                                  <CardHeader className="p-2"><CardTitle className="text-sm text-center text-primary">Balance Nitrogenado</CardTitle></CardHeader>
                                  <CardContent className="p-2 text-sm text-center space-y-1">
                                      <p><strong>N. Ingresado:</strong> {nitrogenBalance.intake} g</p>
                                      <p><strong>N. Excretado:</strong> {nitrogenBalance.excreted} g</p>
                                      <p className="font-bold text-primary"><strong>Balance:</strong> {nitrogenBalance.balance} g</p>
                                  </CardContent>
                              </Card>

                              <FormField
                                  control={control}
                                  name="requirements.propofol.active"
                                  render={({ field }) => (
                                      <FormItem>
                                          <div className="flex items-center space-x-2 pt-2">
                                              <Switch
                                                  id="propofol-switch"
                                                  checked={field.value}
                                                  onCheckedChange={field.onChange}
                                              />
                                              <Label htmlFor="propofol-switch">Ajuste por Propofol</Label>
                                          </div>
                                          {field.value && (
                                              <Card className="mt-2 bg-blue-100/30 p-4 space-y-4">
                                                  <FormField
                                                      control={control}
                                                      name="requirements.propofol.type"
                                                      render={({ field: typeField }) => (
                                                          <RadioGroup onValueChange={typeField.onChange} value={typeField.value} className="space-y-3">
                                                              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                                                                  <FormItem className="flex items-center space-x-2">
                                                                      <FormControl><RadioGroupItem value="1.1" /></FormControl>
                                                                      <Label className="font-normal whitespace-nowrap">1.1 kcal/ml</Label>
                                                                  </FormItem>
                                                                  <div className="flex gap-2 w-full">
                                                                      <FormField control={control} name="requirements.propofol.infusionRate" render={({ field }) => (
                                                                          <FormItem className="flex-1"><FormControl><Input type="number" {...field} placeholder="ml/h" className="border-slate-300 h-8" disabled={typeField.value !== '1.1'} /></FormControl></FormItem>
                                                                      )} />
                                                                      <FormField control={control} name="requirements.propofol.hours" render={({ field }) => (
                                                                          <FormItem className="flex-1"><FormControl><Input type="number" {...field} placeholder="Hrs de adm." className="border-slate-300 h-8" disabled={typeField.value !== '1.1'} /></FormControl></FormItem>
                                                                      )} />
                                                                  </div>
                                                              </div>
                                                              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                                                                  <FormItem className="flex items-center space-x-2">
                                                                      <FormControl><RadioGroupItem value="2.2" /></FormControl>
                                                                      <Label className="font-normal whitespace-nowrap">2.2 kcal/ml</Label>
                                                                  </FormItem>
                                                                  <div className="flex gap-2 w-full">
                                                                      <FormField control={control} name="requirements.propofol.infusionRate" render={({ field }) => (
                                                                          <FormItem className="flex-1"><FormControl><Input type="number" {...field} placeholder="ml/h" className="border-slate-300 h-8" disabled={typeField.value !== '2.2'} /></FormControl></FormItem>
                                                                      )} />
                                                                      <FormField control={control} name="requirements.propofol.hours" render={({ field }) => (
                                                                          <FormItem className="flex-1"><FormControl><Input type="number" {...field} placeholder="Hrs de adm." className="border-slate-300 h-8" disabled={typeField.value !== '2.2'} /></FormControl></FormItem>
                                                                      )} />
                                                                  </div>
                                                              </div>
                                                          </RadioGroup>
                                                      )}
                                                  />
                                                  
                                                  {finalCalculations.propofol.totalKcal > 0 && (
                                                  <Card className="bg-white/70">
                                                  <CardHeader className="p-2"><CardTitle className="text-sm text-center text-blue-800">Aporte del Propofol</CardTitle></CardHeader>
                                                  <CardContent className="p-2 text-sm text-center">
                                                      <p><strong>Kcal Aportadas:</strong> <span className={cn(finalCalculations.isEnergyAdjusted && "text-cyan-600 font-bold")}>{finalCalculations.propofol.totalKcal.toFixed(0)} kcal</span></p>
                                                      <p><strong>Lípidos Aportados:</strong> <span className={cn(finalCalculations.fats.isAdjusted && "text-cyan-600 font-bold")}>{finalCalculations.propofol.lipidGrams.toFixed(1)} g</span></p>
                                                  </CardContent>
                                                  </Card>
                                                  )}
                                              </Card>
                                          )}
                                      </FormItem>
                                  )}
                              />
                              <FormField
                                  control={control}
                                  name="requirements.specializedModules.active"
                                  render={({ field }) => (
                                      <FormItem>
                                          <div className="flex items-center space-x-2 pt-2">
                                              <Switch id="modules-switch" checked={field.value} onCheckedChange={field.onChange} />
                                              <Label htmlFor="modules-switch">Añadir Módulos</Label>
                                          </div>
                                          {field.value && (
                                              <Card className="mt-2 bg-blue-100/30 p-4 space-y-4">
                                                  <ScrollArea className="w-full">
                                                      <div className="flex space-x-4 pb-4">
                                                          {specializedModules.map((module: Formula) => (
                                                              <Card key={module.id} className="p-2 cursor-pointer hover:bg-muted w-64 flex-shrink-0" onClick={() => handleSelectModule(module.id)}>
                                                                  <p className="font-semibold text-sm text-primary">{module.name}</p>
                                                                  <div className="text-xs space-y-0.5 mt-1">
                                                                      <p><strong>Reconstitución:</strong> {module.preparation || 'N/A'}</p>
                                                                      <p><strong>Energía:</strong> {module.macrosPerPortion?.['Energía'] || '0 kcal'}</p>
                                                                      <p><strong>Proteína:</strong> {module.macrosPerPortion?.['Proteína'] || '0 g'}</p>
                                                                      <p><strong>Carbs:</strong> {module.macrosPerPortion?.['Carbs'] || '0 g'}</p>
                                                                      <p><strong>Grasas:</strong> {module.macrosPerPortion?.['Grasas'] || '0 g'}</p>
                                                                  </div>
                                                              </Card>
                                                          ))}
                                                      </div>
                                                      <ScrollBar orientation="horizontal" />
                                                  </ScrollArea>
                                                  
                                                  {(requirements.specializedModules?.selected?.length || 0) > 0 && (
                                                      <div className="space-y-2">
                                                          <h4 className="font-semibold text-sm text-blue-800">Módulos Seleccionados</h4>
                                                          {requirements.specializedModules.selected.map((selectedModule: {id: string, servings: number}, index: number) => {
                                                              const moduleData = specializedModules.find((m: Formula) => m.id === selectedModule.id);
                                                              if (!moduleData) return null;
                                                              return (
                                                                  <div key={selectedModule.id} className="flex items-center gap-2">
                                                                      <p className="flex-1 text-sm">{moduleData.name}</p>
                                                                      <FormField
                                                                          control={control}
                                                                          name={`requirements.specializedModules.selected.${index}.servings`}
                                                                          render={({ field }) => (
                                                                              <FormItem className="w-24">
                                                                                  <Label className="text-xs text-muted-foreground">N° de sobres</Label>
                                                                                  <FormControl><Input type="number" {...field} min={1} className="border-slate-300 h-8" /></FormControl>
                                                                              </FormItem>
                                                                          )}
                                                                      />
                                                                      <Button type="button" variant="ghost" size="icon" className="h-6 w-6" onClick={() => handleRemoveModule(selectedModule.id)}><X className="h-4 w-4 text-destructive" /></Button>
                                                                  </div>
                                                              );
                                                          })}
                                                      </div>
                                                  )}
  
                                                  {finalCalculations.modules.totalKcal > 0 && (
                                                      <Card className="bg-white/70">
                                                          <CardHeader className="p-2"><CardTitle className="text-sm text-center text-blue-800">Aporte de Módulos</CardTitle></CardHeader>
                                                          <CardContent className="p-2 text-sm text-center">
                                                              <p><strong>Kcal:</strong> <span className={cn(finalCalculations.isEnergyAdjusted && "text-cyan-600 font-bold")}>{finalCalculations.modules.totalKcal.toFixed(0)}</span></p>
                                                              <p><strong>Proteína:</strong> <span className={cn(finalCalculations.protein.isAdjusted && "text-cyan-600 font-bold")}>{finalCalculations.modules.totalProtein.toFixed(1)} g</span></p>
                                                              <p><strong>Carbs:</strong> <span className={cn(finalCalculations.carbs.isAdjusted && "text-cyan-600 font-bold")}>{finalCalculations.modules.totalCarbs.toFixed(1)} g</span></p>
                                                              <p><strong>Grasas:</strong> <span className={cn(finalCalculations.fats.isAdjusted && "text-cyan-600 font-bold")}>{finalCalculations.modules.totalFats.toFixed(1)} g</span></p>
                                                          </CardContent>
                                                      </Card>
                                                  )}
                                              </Card>
                                          )}
                                      </FormItem>
                                  )}
                              />
                          </CardContent>
                      </Card>
                    </AccordionContent>
                  </Card>
                </AccordionItem>
                <AccordionItem value="item-formula-selection" className="border-none">
                    <Card>
                        <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline rounded-lg text-blue-800">
                          Selección de Fórmula
                        </AccordionTrigger>
                        <AccordionContent className="p-4 pt-0 space-y-4">
                            <div className="flex items-center gap-2">
                                <Input placeholder="Buscar fórmula..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="border-slate-300" />
                                <Dialog open={isFilterDialogOpen} onOpenChange={setFilterDialogOpen}>
                                    <DialogTrigger asChild>
                                        <Button variant="outline" size="icon">
                                            <Filter className="h-4 w-4" />
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-[90vw] sm:max-w-lg h-[80vh] flex flex-col">
                                        <DialogHeader>
                                            <DialogTitle>Filtros Avanzados</DialogTitle>
                                        </DialogHeader>
                                        <div className='flex-1 -mx-6 px-6 overflow-y-auto'>
                                        <FormulaFilters
                                            filters={localFilters}
                                            onFiltersChange={setLocalFilters}
                                            isDialog
                                            collections={Object.keys(savedCollections)}
                                            excludeCategories={['modules']}
                                        />
                                        </div>
                                        <div className='pt-4 border-t'>
                                            <Button onClick={() => setFilterDialogOpen(false)} className="w-full">Aplicar</Button>
                                        </div>
                                    </DialogContent>
                                </Dialog>
                            </div>
    
                            {appliedFiltersString && (
                                <div className="p-2 bg-primary text-primary-foreground rounded-md text-xs">
                                    <strong>Fórmula:</strong> {appliedFiltersString}
                                </div>
                            )}
    
                            <ScrollArea className="w-full">
                                <div className="flex space-x-4 pb-4">
                                    {filteredFormulas.map((formula: Formula) => {
                                        const proteinG = formula.protein || 0;
                                        const carbsG = formula.carbohydrates || 0;
                                        const energy = formula.energy || 0;
                                        
                                        const totalEnergyPer100ml = energy * 100;
                                        const proteinKcal = proteinG * 4;
                                        const carbsKcal = carbsG * 4;
                                        
                                        let fatKcal = 0;
                                        if (formula.caloricDistribution && formula.caloricDistribution['Lípidos']) {
                                            fatKcal = totalEnergyPer100ml * (parseFloat(formula.caloricDistribution['Lípidos']) / 100);
                                        } else {
                                            fatKcal = totalEnergyPer100ml - proteinKcal - carbsKcal;
                                        }
    
                                        const fatG = fatKcal > 0 ? fatKcal / 9 : 0;
                                        
                                        const proteinPct = totalEnergyPer100ml > 0 ? (proteinKcal / totalEnergyPer100ml) * 100 : 0;
                                        const carbsPct = totalEnergyPer100ml > 0 ? (carbsKcal / totalEnergyPer100ml) * 100 : 0;
                                        const fatPct = totalEnergyPer100ml > 0 ? (fatKcal / totalEnergyPer100ml) * 100 : 0;
                                        
                                        return (
                                        <Card key={formula.id} className="p-2 cursor-pointer hover:bg-muted w-64 flex-shrink-0" onClick={() => handleSelectFormula(formula)}>
                                            <p className="font-semibold text-sm">{formula.name}</p>
                                            <p className="text-xs text-muted-foreground mb-1">{formula.brand}</p>
                                            <div className="text-xs space-y-0.5">
                                                <p><strong>Por 100ml:</strong></p>
                                                <p><strong>Energía:</strong> {totalEnergyPer100ml.toFixed(0)} kcal</p>
                                                <p><strong>Proteína:</strong> {proteinG.toFixed(1)}g ({proteinPct.toFixed(0)}%)</p>
                                                <p><strong>Carbs:</strong> {carbsG.toFixed(1)}g ({carbsPct.toFixed(0)}%)</p>
                                                <p><strong>Grasas:</strong> {fatG.toFixed(1)}g ({fatPct.toFixed(0)}%)</p>
                                            </div>
                                        </Card>
                                    )})}
                                </div>
                                <ScrollBar orientation="horizontal" />
                            </ScrollArea>
    
                            <div className="space-y-4">
                                <h4 className="font-semibold text-primary">Fórmulas Seleccionadas</h4>
                                {watch('selectedFormulas').length === 0 && <p className="text-sm text-muted-foreground">Ninguna fórmula seleccionada.</p>}
                                <ScrollArea className="w-full">
                                    <div className="flex space-x-4 pb-4">
                                        {watch('selectedFormulas').map((selectedFormula: {id: string, servings: number}, index: number) => {
                                            const formulaData = formulas.find(f => f.id === selectedFormula.id);
                                            if (!formulaData) return null;
                                            
                                            const portionInfo = formulaData.macrosPerPortion || {};
                                            const energyPerServing = parseFloat(portionInfo['Energía']?.split(' ')[0].replace(',', '.') || '0');
                                            const proteinPerServing = parseFloat(portionInfo['Proteína']?.split(' ')[0].replace(',', '.') || '0');
                                            const carbsPerServing = parseFloat(portionInfo['Carbs']?.split(' ')[0].replace(',', '.') || '0');
                                            const fatsPerServing = parseFloat(portionInfo['Grasas']?.split(' ')[0].replace(',', '.') || '0');
                                            const volumePerServing = parseFloat(portionInfo['Porción']?.split(' ')[0].replace(',', '.') || formulaData.volume || '0');
    
    
                                            const totalVolume = volumePerServing * selectedFormula.servings;
                                            const totalEnergy = energyPerServing * selectedFormula.servings;
                                            const totalProtein = proteinPerServing * selectedFormula.servings;
                                            const totalCarbs = carbsPerServing * selectedFormula.servings;
                                            const totalFats = fatsPerServing * selectedFormula.servings;
    
                                            const adequacy = {
                                                energy: finalCalculations.prescribedEnergy > 0 ? (totalEnergy / finalCalculations.prescribedEnergy) * 100 : 0,
                                                protein: finalCalculations.protein.grams > 0 ? (totalProtein / finalCalculations.protein.grams) * 100 : 0,
                                                carbs: finalCalculations.carbs.grams > 0 ? (totalCarbs / finalCalculations.carbs.grams) * 100 : 0,
                                                fats: finalCalculations.fats.grams > 0 ? (totalFats / finalCalculations.fats.grams) * 100 : 0,
                                            };
                                            
                                            const gPerKg = {
                                                protein: watch('currentWeight') > 0 ? totalProtein / watch('currentWeight') : 0,
                                                carbs: watch('currentWeight') > 0 ? totalCarbs / watch('currentWeight') : 0,
                                                fats: watch('currentWeight') > 0 ? totalFats / watch('currentWeight') : 0,
                                            };
                                            
                                            const isPrescribed = finalPrescription?.includes(selectedFormula.id);
    
                                            return (
                                                <Card key={selectedFormula.id} className="p-3 relative bg-primary text-primary-foreground w-72 flex-shrink-0">
                                                    <button type="button" onClick={() => handleFinalPrescriptionToggle(selectedFormula.id)} className={cn("absolute top-2 left-2 size-5 rounded-full border-2 bg-background flex items-center justify-center", isPrescribed ? "border-amber-400" : "border-muted-foreground/50")}>
                                                    {isPrescribed && <div className="size-2 rounded-full bg-amber-400"/>}
                                                    </button>
    
                                                    <Button variant="ghost" size="icon" className="absolute top-1 right-1 h-6 w-6 text-primary-foreground/70 hover:text-primary-foreground hover:bg-white/20" onClick={() => handleRemoveFormula(selectedFormula.id)}><X className="h-4 w-4"/></Button>
                                                    <p className="font-bold text-sm pr-6 pl-6 text-amber-400">{formulaData.name}</p>
                                                    <div className="grid grid-cols-2 gap-x-4 items-center mt-2">
                                                        <FormField
                                                            control={control}
                                                            name={`selectedFormulas.${index}.servings`}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <Label className="text-xs text-primary-foreground/80">N° de Tomas</Label>
                                                                    <FormControl><Input type="number" {...field} min={1} className="bg-amber-400 border-amber-500 text-amber-900 font-bold h-8 text-base text-center" /></FormControl>
                                                                </FormItem>
                                                            )}
                                                        />
                                                        <div className="text-xs space-y-0.5">
                                                            <p><strong>Volumen:</strong> {totalVolume.toFixed(0)} ml</p>
                                                            <p><strong>Energía:</strong> {totalEnergy.toFixed(0)} kcal ({adequacy.energy.toFixed(0)}% adec.)</p>
                                                        </div>
                                                    </div>
                                                    <div className="mt-2 text-xs space-y-0.5">
                                                    <p><strong>Proteínas:</strong> {totalProtein.toFixed(1)}g ({adequacy.protein.toFixed(0)}% adec.) / {gPerKg.protein.toFixed(1)} g/kg</p>
                                                    <p><strong>Carbs:</strong> {totalCarbs.toFixed(1)}g ({adequacy.carbs.toFixed(0)}% adec.) / {gPerKg.carbs.toFixed(1)} g/kg</p>
                                                    <p><strong>Grasas:</strong> {totalFats.toFixed(1)}g ({adequacy.fats.toFixed(0)}% adec.) / {gPerKg.fats.toFixed(1)} g/kg</p>
                                                    </div>
                                                </Card>
                                            );
                                        })}
                                    </div>
                                <ScrollBar orientation="horizontal" />
                                </ScrollArea>
                            </div>
                        </AccordionContent>
                    </Card>
                </AccordionItem>
            </Accordion>
          <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[460px] flex justify-end p-4 bg-background/80 backdrop-blur-sm border-t z-30">
            <Button type="button" onClick={() => setIsAddingPrescription(false)}>Guardar Prescripción</Button>
          </div>
        </div>
    );
  }

export default function PatientForm({ patientId, isCreating = false }: PatientFormProps) {

  const [currentStep, setCurrentStep] = useState(0);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);
  const [savedCollections, setSavedCollections] = useState<Record<string, string[]>>({});
  const searchParams = useSearchParams();

  const patient = useMemo(() => {
    if (!patientId) return undefined;
    // This is a placeholder. In a real app, you'd fetch this from a DB.
    // const foundPatient = patients.find((p) => p.id === patientId);
    const foundPatient = undefined;
    if (!foundPatient && patientId) {
      // notFound();
    }
    return foundPatient;
  }, [patientId]);

  const [clientDefaultValues, setClientDefaultValues] = useState<Partial<PatientFormData> | null>(null);
  const [isAddingPrescription, setIsAddingPrescription] = useState(false);
  
  useEffect(() => {
    // Only run on client
    if (typeof window === 'undefined') return;

    const defaultVals: Partial<PatientFormData> = {
      name: patient?.name || '',
      age: patient?.age || '',
      sex: patient?.sex || 'Masculino',
      admissionDate: patient?.admissionDate ? new Date(patient.admissionDate) : undefined,
      reasonForAdmission: patient?.reasonForAdmission || '',
      medicalDiagnosis: patient?.medicalDiagnosis || '',
      currentWeight: patient?.currentWeight || '',
      usualWeight: patient?.usualWeight || '',
      height: patient?.height || '',
      cb: patient?.cb || '',
      cp: patient?.cp || '',
      nfpe: {
        muscleCondition: patient?.nfpe?.muscleCondition || { lossLevel: 'Normal' },
        fatCondition: patient?.nfpe?.fatCondition || { lossLevel: 'Normal' },
        hydration: patient?.nfpe?.hydration || { edema: 'Ninguno', ascitis: 'Ninguno' },
        deficiencies: patient?.nfpe?.deficiencies || '',
      },
      screening: patient?.screening || {
          glim: {
              active: false,
              weightLoss: 'ninguno',
              lowBmi: 'ninguno',
              muscleMass: 'ninguno',
              foodIntake: false,
              inflammation: false,
          },
          vgs: {
              active: false,
              result: '',
          },
          must: {
              active: false,
              imc: '',
              weightLoss: '',
              foodIntake: '',
          },
          nrs: {
              active: false,
              nutritionalStatus: '0',
              diseaseSeverity: '0',
          },
      },
      nutritionalDiagnosis: {
          problem: patient?.nutritionalDiagnosis.problem || '',
          etiology: patient?.nutritionalDiagnosis.etiology || '',
          signs: patient?.nutritionalDiagnosis.signs || '',
      },
      interventionDate: patient?.interventionDate ? new Date(patient.interventionDate) : undefined,
      fastingType: patient?.fastingType || '',
      metabolicPhase: patient?.metabolicPhase || '',
      metabolicStressLevel: patient?.metabolicStressLevel || '0',
      urea24h: patient?.urea24h || '',
      requirements: {
        energyKcalKg: patient?.requirements.energyKcalKg || '',
        proteinGKg: patient?.requirements.proteinGKg || '',
        carbohydratesPercent: patient?.requirements.carbohydratesPercent || '',
        propofol: patient?.requirements.propofol || { active: false },
        specializedModules: patient?.requirements.specializedModules || { active: false, selected: [] },
        stressFactor: patient?.requirements.stressFactor || '',
        pennStateTmax: patient?.requirements.pennStateTmax || '',
        pennStateVe: patient?.requirements.pennStateVe || '',
        calculationType: patient?.requirements.calculationType || 'quick',
        percentageToCover: patient?.requirements.percentageToCover || '100',
        customPercentage: patient?.requirements.customPercentage || undefined,
      },
      selectedFormulas: patient?.selectedFormulas || [],
      finalPrescription: patient?.finalPrescription || [],
      prescriptionDetails: {
        intervention: patient?.prescriptionDetails.intervention || '',
      },
      neIndications: patient?.neIndications || {
        hemodynamicStability: false,
        hemodynamicStabilityDetails: { fc: false, tam: false, ta: false, so2: false, idc: false, lc: false, rd: false, lactato: false, dco2: false, svc: false },
        functionalGITract: false,
        inabilityToCoverOral: false,
        malnutritionRisk: false,
        earlyStartCritical: false,
      },
      contraindications: patient?.contraindications || {
        inestabilidadHemodinamica: false,
        obstruccionIntestinal: false,
        ileoParalitico: false,
        perforacionGastrointestinal: false,
        isquemiaIntestinal: false,
        fistulasAltoDebito: false,
        hemorragiaGastrointestinalGrave: false,
        malabsorcionGastrointestinalGrave: false,
        vomitosDiarrea: false,
        ileoParcial: false,
        pancreatitisAguda: false,
        peritonitisDifusa: false,
      },
      refeedingSyndromeRisk: patient?.refeedingSyndromeRisk || {
          moderate: {
              active: false, imc: false, weightLoss: false, intake: false, exam: false, electrolytes: false,
          },
          significant: {
              active: false, imc: false, weightLoss: false, intake: false, exam: false, electrolytes: false,
          },
      },
      enteralAccess: patient?.enteralAccess || {
          type: '',
          other: '',
      },
      monitoring: patient?.monitoring || {
        parameters: {
          glicemia: false,
          electrolitos: false,
          funcionRenal: false,
          funcionHepatica: false,
          trigliceridos: false,
          balanceHidrico: false,
          signosVitales: false,
          toleranciaGastro: false,
          funcionalidad: false,
          composicionCorporal: false,
        },
      },
    };
    
    setClientDefaultValues(defaultVals);
  }, [patient]);


  
  useEffect(() => {
    try {
      const collectionsRaw = localStorage.getItem('savedFormulaCollections');
      if (collectionsRaw) {
        setSavedCollections(JSON.parse(collectionsRaw));
      }
    } catch (error) {
      console.error("Could not parse saved collections from localStorage:", error);
    }
  }, []);

  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<PatientFormData>({
    resolver: zodResolver(fullPatientSchema),
  });

  useEffect(() => {
    if (clientDefaultValues) {
      form.reset(clientDefaultValues);
    }
  }, [clientDefaultValues, form]);
  
  const watchedFields = form.watch();
  
  const { trigger, getValues, setValue } = form;

  const currentCalculationType = watchedFields.requirements?.calculationType;
  useEffect(() => {
    const fieldsToReset: (keyof PatientFormData['requirements'])[] = [
      'stressFactor', 
      'activityFactor',
      'pennStateTmax',
      'pennStateVe',
      'energyKcalKg'
    ];
  
    const currentValues = getValues();
  
    fieldsToReset.forEach(field => {
      const path = `requirements.${field}`;
      let shouldReset = false;
      if ((field === 'stressFactor' || field === 'activityFactor') && !(currentCalculationType === 'mifflin' || currentCalculationType === 'harris-benedict')) {
          shouldReset = true;
      } else if ((field === 'pennStateTmax' || field === 'pennStateVe') && currentCalculationType !== 'penn-state') {
          shouldReset = true;
      } else if (field === 'energyKcalKg' && currentCalculationType !== 'quick') {
         shouldReset = true;
      }
  
      if (shouldReset && getValues(path as any) != null && getValues(path as any) !== '') {
          setValue(path as any, '', { shouldValidate: true, shouldDirty: true });
      }
    });
  
  }, [currentCalculationType, getValues, setValue]);
  
  

  useEffect(() => {
    const propofolActive = watchedFields.requirements?.propofol?.active;
    if (!propofolActive) {
        form.setValue('requirements.propofol.type', undefined);
        form.setValue('requirements.propofol.infusionRate', undefined);
        form.setValue('requirements.propofol.hours', undefined);
    }
  }, [watchedFields.requirements?.propofol?.active, form]);
  
  useEffect(() => {
    const specializedModulesActive = watchedFields.requirements?.specializedModules?.active;
    if (!specializedModulesActive) {
        form.setValue('requirements.specializedModules.selected', []);
    }
  }, [watchedFields.requirements?.specializedModules?.active, form]);


  const handleNext = async () => {
    const currentFields = steps[currentStep].fields as (keyof PatientFormData)[];
    const isValid = await trigger(currentFields);
    
    if (isValid) {
      if (currentStep < steps.length - 1) {
        setCurrentStep((prev) => prev + 1);
      }
    } else {
        toast({
            variant: "destructive",
            title: "Campos Incompletos",
            description: "Por favor, complete todos los campos requeridos antes de continuar.",
        });
    }
  };

  const handlePrevious = () => setCurrentStep((prev) => prev - 1);
  
  const onSubmit = (data: PatientFormData) => {
    console.log('Final data to save:', data);
    toast({
        title: 'Paciente Guardado',
        description: `Los datos de ${data.name} han sido guardados exitosamente.`,
    });
    router.push('/patients');
  };



  const imc = useMemo(() => {
    const weight = parseFloat(String(watchedFields.currentWeight));
    const height = parseFloat(String(watchedFields.height));
    if (weight > 0 && height > 0) {
      return (weight / ((height / 100) ** 2)).toFixed(2);
    }
    return '0.00';
  }, [watchedFields.currentWeight, watchedFields.height]);

  const weightLoss = useMemo(() => {
    const current = parseFloat(String(watchedFields.currentWeight));
    const usual = parseFloat(String(watchedFields.usualWeight));
    if (current > 0 && usual > 0 && usual > current) {
      return (((usual - current) / usual) * 100).toFixed(1);
    }
    return '0.0';
  }, [watchedFields.currentWeight, watchedFields.usualWeight]);

  const armCircInterpretation = useMemo(() => {
    const cb = parseFloat(String(watchedFields.cb));
    if (cb > 0) {
      return cb < 22 ? 'Riesgo de depleción' : 'Normal';
    }
    return 'N/A';
  }, [watchedFields.cb]);

  const calfCircInterpretation = useMemo(() => {
    const cp = parseFloat(String(watchedFields.cp));
    if (cp > 0) {
      return cp < 31 ? 'Riesgo de sarcopenia' : 'Normal';
    }
    return 'N/A';
  }, [watchedFields.cp]);
  
  const handleClose = () => {
    if (isAddingPrescription) {
      setIsAddingPrescription(false);
    } else {
      router.back();
    }
  }

  const currentStepInfo = steps[currentStep];

  const getStepTitle = () => {
    if (currentStep < steps.length) {
        const { name } = steps[currentStep];
        return { title: name, subtitle: '' };
    }
    return { title: '', subtitle: '' };
  };

  const { title, subtitle } = getStepTitle();
  
  const nutrientCalculations = useMemo(() => {
    const { requirements, currentWeight, sex, age, height } = watchedFields;
    if (!requirements) return {
        vctFromSelection: 0, quick: 0, mifflinStJeor: 0, harrisBenedict: 0, pennState: 0, prescribedEnergy: 0, isEnergyAdjusted: false,
        propofol: { totalKcal: 0, lipidGrams: 0 },
        modules: { totalKcal: 0, totalProtein: 0, totalCarbs: 0, totalFats: 0 },
        protein: { grams: 0, gPerKg: 0, kcal: 0, percentage: 0, isAdjusted: false },
        carbs: { grams: 0, gPerKg: 0, kcal: 0, percentage: 0, isAdjusted: false },
        fats: { grams: 0, gPerKg: 0, kcal: 0, percentage: 0, isAdjusted: false },
        nitrogen: 0, nonProteinCalorieNitrogenRatio: 0
    };
    const weight = Number(currentWeight) || 0;
    const stressFactor = Number(requirements.stressFactor) || 1;
    const activityFactor = Number(requirements.activityFactor) || 1;
    const totalFactor = stressFactor * activityFactor;

    let quick = 0;
    if (requirements.calculationType === 'quick') {
    quick = (Number(requirements.energyKcalKg) || 0) * weight;
    }
    
    let mifflinStJeorResult = 0;
    if (weight > 0 && Number(height) > 0 && Number(age) > 0 && sex) {
        mifflinStJeorResult = (10 * weight) + (6.25 * Number(height)) - (5 * Number(age)) + (sex === 'Masculino' ? 5 : -161);
    }
    
    let harrisBenedictResult = 0;
    if (weight > 0 && Number(height) > 0 && Number(age) > 0 && sex) {
        if (sex === 'Masculino') {
            harrisBenedictResult = (66.5 + (13.75 * weight) + (5.003 * Number(height)) - (6.775 * Number(age)));
        } else {
            harrisBenedictResult = (655.1 + (9.563 * weight) + (1.850 * Number(height)) - (4.676 * Number(age)));
        }
    }
    
    const pennStateResult = (() => {
    const tmax = requirements?.pennStateTmax || 0;
    const ve = requirements?.pennStateVe || 0;
    if (mifflinStJeorResult > 0 && tmax > 0 && ve > 0) {
        return mifflinStJeorResult * 0.96 + Number(tmax) * 167 + Number(ve) * 31 - 6212;
    }
    return 0;
    })();

    let vctFromSelection = 0;
    switch (requirements.calculationType) {
        case 'quick': vctFromSelection = quick; break;
        case 'mifflin': vctFromSelection = mifflinStJeorResult * totalFactor; break;
        case 'harris-benedict': vctFromSelection = harrisBenedictResult * totalFactor; break;
        case 'penn-state': vctFromSelection = pennStateResult > 0 ? pennStateResult : 0; break;
    }
    
    const percentage = requirements.percentageToCover === 'custom'
        ? (Number(requirements.customPercentage) || 100)
        : Number(requirements.percentageToCover);
    
    let prescribedEnergy = vctFromSelection * (percentage / 100);

    const propofol = requirements.propofol;
    let propofolKcal = 0;
    let propofolLipidGrams = 0;
    if (propofol?.active && propofol.type && propofol.infusionRate && propofol.hours) {
        propofolKcal = (Number(propofol.infusionRate) * Number(propofol.hours) * Number(propofol.type));
        propofolLipidGrams = propofolKcal / 9;
    }

    let energyAfterPropofol = prescribedEnergy - propofolKcal;
    let isEnergyAdjustedByPropofol = propofolKcal > 0;
    
    // Module calculations
    const specializedModules = requirements.specializedModules;
    let modulesTotalKcal = 0;
    let modulesTotalProtein = 0;
    let modulesTotalCarbs = 0;
    let modulesTotalFats = 0;

    if (specializedModules?.active && specializedModules.selected) {
        specializedModules.selected.forEach(sm => {
            const moduleData = formulas.find(f => f.id === sm.id);
            if (moduleData && moduleData.macrosPerPortion) {
                const servings = Number(sm.servings) || 0;
                modulesTotalKcal += (parseFloat(moduleData.macrosPerPortion['Energía']?.split(' ')[0].replace(',', '.') || '0') * servings);
                modulesTotalProtein += (parseFloat(moduleData.macrosPerPortion['Proteína']?.split(' ')[0].replace(',', '.') || '0') * servings);
                modulesTotalCarbs += (parseFloat(moduleData.macrosPerPortion['Carbs']?.split(' ')[0].replace(',', '.') || '0') * servings);
                modulesTotalFats += (parseFloat(moduleData.macrosPerPortion['Grasas']?.split(' ')[0].replace(',', '.') || '0') * servings);
            }
        });
    }

    let finalEnergy = energyAfterPropofol - modulesTotalKcal;
    
    const proteinGKg = Number(requirements.proteinGKg) || 0;
    let proteinGramsFromReq = proteinGKg * weight;
    let proteinGrams = proteinGramsFromReq - modulesTotalProtein;
    let proteinKcal = proteinGrams * 4;

    const carbsPercent = Number(requirements.carbohydratesPercent) || 0;
    let carbsKcalFromPercent = finalEnergy > 0 ? finalEnergy * (carbsPercent / 100) : 0;
    let carbsKcal = carbsKcalFromPercent - (modulesTotalCarbs * 4);
    let carbsGrams = carbsKcal / 4;

    let proteinPercentage = finalEnergy > 0 ? ((proteinGrams * 4) / finalEnergy) * 100 : 0;
    if (proteinPercentage < 0) proteinPercentage = 0;

    let fatsKcalFromDiet = finalEnergy - proteinKcal - carbsKcalFromPercent;
    let totalFatsGramsFromDiet = fatsKcalFromDiet / 9;
    
    let fatsGrams = totalFatsGramsFromDiet - propofolLipidGrams - modulesTotalFats;
    if(fatsGrams < 0) fatsGrams = 0;
    let fatsKcal = fatsGrams * 9;
    
    let fatsPercent = finalEnergy > 0 ? (fatsKcalFromDiet / finalEnergy) * 100 : 0;
    if (fatsPercent < 0) fatsPercent = 0;

    let isFatsAdjusted = propofolKcal > 0 || modulesTotalFats > 0;
    
    const finalProteinGrams = Math.max(0, proteinGramsFromReq - modulesTotalProtein);
    const finalCarbsGrams = Math.max(0, (finalEnergy * (carbsPercent / 100)) / 4 - modulesTotalCarbs);
    const finalFatsGrams = Math.max(0, (finalEnergy - (finalProteinGrams*4) - (finalCarbsGrams*4)) / 9 - propofolLipidGrams);
    
    const nitrogenGrams = (finalProteinGrams + modulesTotalProtein) / 6.25;
    const nonProteinKcal = (finalCarbsGrams + modulesTotalCarbs)*4 + (finalFatsGrams + modulesTotalFats + propofolLipidGrams)*9;
    const nonProteinCalorieNitrogenRatio = nitrogenGrams > 0 ? nonProteinKcal / nitrogenGrams : 0;
    
    return { 
        vctFromSelection,
        quick,
        mifflinStJeor: mifflinStJeorResult * totalFactor,
        harrisBenedict: harrisBenedictResult * totalFactor,
        pennState: pennStateResult,
        prescribedEnergy,
        isEnergyAdjusted: isEnergyAdjustedByPropofol || modulesTotalKcal > 0,
        propofol: {
            totalKcal: propofolKcal,
            lipidGrams: propofolLipidGrams,
        },
        modules: {
            totalKcal: modulesTotalKcal,
            totalProtein: modulesTotalProtein,
            totalCarbs: modulesTotalCarbs,
            totalFats: modulesTotalFats,
        },
        protein: {
            grams: finalProteinGrams,
            gPerKg: weight > 0 ? finalProteinGrams / weight : 0,
            kcal: finalProteinGrams * 4,
            percentage: finalEnergy > 0 ? ((finalProteinGrams * 4) / finalEnergy) * 100 : 0,
            isAdjusted: modulesTotalProtein > 0,
        },
        carbs: {
            grams: finalCarbsGrams,
            gPerKg: weight > 0 ? finalCarbsGrams / weight : 0,
            kcal: finalCarbsGrams * 4,
            percentage: carbsPercent,
            isAdjusted: modulesTotalCarbs > 0,
        },
        fats: {
            grams: finalFatsGrams,
            gPerKg: weight > 0 ? finalFatsGrams / weight : 0,
            kcal: finalFatsGrams * 9,
            percentage: finalEnergy > 0 ? ((finalFatsGrams * 9) / finalEnergy) * 100 : 0,
            isAdjusted: isFatsAdjusted,
        },
        nitrogen: nitrogenGrams,
        nonProteinCalorieNitrogenRatio: nonProteinCalorieNitrogenRatio,
    };
}, [watchedFields]);

  useEffect(() => {
    const editMode = searchParams.get('edit') === 'true';
    if(editMode) {
      setIsAddingPrescription(true);
    }
  }, [searchParams]);

  if (!clientDefaultValues) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  
  if (isAddingPrescription) {
    return (
        <FormProvider {...form}>
            <NewPrescriptionView
                setIsAddingPrescription={setIsAddingPrescription}
                form={form}
                nutrientCalculations={nutrientCalculations}
                savedCollections={savedCollections}
            />
        </FormProvider>
    )
  }


  return (
    <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col min-h-screen">
             <div className="relative flex flex-col flex-1">
                <div className="flex flex-col items-center gap-2 pt-8 pb-4">
                    <Link href="/patients" className="flex items-center gap-2 font-bold tracking-tight text-lg font-headline">
                        <Logo className="size-7 text-primary" />
                        <span className="text-2xl">NutriFlow</span>
                    </Link>
                    <h2 className="text-xl font-bold text-center text-primary px-4">
                        {title}
                    </h2>
                </div>

                 <div className="absolute top-4 left-4 z-10">
                    <Button type="button" variant="ghost" size="icon" onClick={() => router.back()} className="h-8 w-8 rounded-full">
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                </div>
                <div className="absolute top-4 right-4 z-10">
                    <Button type="button" variant="ghost" size="icon" onClick={handleClose} className="h-8 w-8 rounded-full">
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                <div className="flex-1 px-4 sm:px-6 py-6 pb-20">
                    <div className="w-full space-y-4">
                        {currentStep === 0 && <Step1 form={form} imc={imc} weightLoss={weightLoss} armCircInterpretation={armCircInterpretation} calfCircInterpretation={calfCircInterpretation} />}
                        {currentStep === 1 && <Step2 form={form} isAddingPrescription={isAddingPrescription} setIsAddingPrescription={setIsAddingPrescription} />}
                        {currentStep === 2 && <Step3 form={form} />}
                    </div>
                </div>

              <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[460px] flex justify-between print-hidden p-4 bg-background/80 backdrop-blur-sm border-t z-30">
                  <div>
                      {currentStep > 0 && (
                      <Button type="button" variant="outline" onClick={handlePrevious} className="rounded-full h-8 px-3 text-xs gap-1">
                          <ChevronLeft className="h-3 w-3"/>
                          Anterior
                      </Button>
                      )}
                  </div>
                  <div className="space-x-2">
                      {currentStep === steps.length - 1 ? (
                          <Button type="submit" className="rounded-full h-8 px-3 text-xs gap-1">
                              <Save className="h-3 w-3"/> Guardar Cambios
                          </Button>
                      ) : (
                          <Button type="button" onClick={handleNext} className="rounded-full h-8 px-3 text-xs gap-1">
                              Siguiente <ChevronRight className="h-3 w-3"/>
                          </Button>
                      )}
                  </div>
              </div>
            </div>
        </form>
    </FormProvider>
  );
}

    