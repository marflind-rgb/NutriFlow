
'use client';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye, ChevronDown, CheckCircle2, AlertTriangle, ShieldAlert, ClipboardCheck, BookOpen } from 'lucide-react';
import Link from 'next/link';
import { Logo } from '@/components/icons/logo';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger
} from "@/components/ui/dialog"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from '@/components/ui/label';

const InfoPoint = ({ icon: Icon, children, colorClass, className }: { icon?: React.ElementType, children: React.ReactNode, colorClass: string, className?: string }) => (
  <div className={cn("flex items-start gap-3 p-3 bg-white rounded-lg border", className)}>
    {Icon && <Icon className={cn("size-5 mt-0.5 shrink-0", colorClass)} />}
    <div className="text-sm text-foreground/80">{children}</div>
  </div>
);

const Node = ({ children, className, onClick }: { children: React.ReactNode, className?: string, onClick?: () => void }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.5 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className={cn(
        "p-3 text-center text-sm font-semibold shadow-md rounded-lg w-full",
        onClick ? 'cursor-pointer' : '',
        className
      )}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
};

const DecisionNode = ({ children, className, onClick }: { children: React.ReactNode, className?: string, onClick?: () => void }) => {
  return (
    <Node 
      className={cn("bg-amber-200/80 text-amber-900", className)}
      onClick={onClick}
    >
      {children}
    </Node>
  )
}

const ActionNode = ({ children, className, onClick }: { children: React.ReactNode, className?: string, onClick?: () => void }) => {
  return (
    <Node 
      className={cn("bg-sky-200/80 text-sky-900", className)}
      onClick={onClick}
    >
      {children}
    </Node>
  )
}

const ProcessNode = ({ children, className, onClick }: { children: React.ReactNode, className?: string, onClick?: () => void }) => {
    return (
      <Node 
        className={cn("bg-slate-200 text-slate-800", className)}
        onClick={onClick}
      >
        {children}
      </Node>
    )
}

const Line = ({ className }: { className?: string }) => (
  <motion.div 
    layout
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    transition={{ delay: 0.2 }}
    className={cn("bg-gray-300 w-0.5 h-4 my-2", className)} 
  />
);

type Step = 
  'start' | 
  'oral_nutrition' |
  'contraindication_en_q1' |
  'early_en' |
  'screening' |
  'malnutrition_q' |
  'early_pn' |
  'no_early_nutrition' |
  'contraindication_en_q2' |
  'en_late' |
  'pn_late' |
  'monitor'
  ;


const Arrow = ({ className }: { className?: string }) => <p className={cn("font-bold text-2xl text-muted-foreground my-2", className)}>↓</p>;
const FullNode = ({ children, className }: { children: React.ReactNode, className?: string }) => (<div className={cn("p-3 text-center text-sm font-semibold shadow-md rounded-lg w-auto flex-shrink-0", className)}>{children}</div>);
const FullDecisionNode = ({ children, className }: { children: React.ReactNode, className?: string }) => (<FullNode className={cn("bg-amber-200/80 text-amber-900", className)}>{children}</FullNode>);
const FullActionNode = ({ children, className }: { children: React.ReactNode, className?: string }) => (<FullNode className={cn("bg-sky-200/80 text-sky-900", className)}>{children}</FullNode>);
const FullProcessNode = ({ children, className }: { children: React.ReactNode, className?: string }) => (<FullNode className={cn("bg-slate-200 text-slate-800", className)}>{children}</FullNode>);
const LabelNode = ({ children, className }: { children: React.ReactNode, className?: string }) => <p className={cn("font-bold text-lg mb-2", className)}>{children}</p>;


export default function AlgorithmClientPage() {
    const [path, setPath] = useState<Step[]>(['start']);
    
    const reset = () => {
      setPath(['start']);
    }

    const handleDecision = (nextStep: Step) => {
        let fullPath = [...path, nextStep];
        
        // Auto-advance logic
        const endNodes: Step[] = ['en_late', 'pn_late', 'early_en', 'early_pn', 'oral_nutrition'];
        if (endNodes.includes(nextStep) && !fullPath.includes('monitor')) {
            fullPath.push('monitor');
        }
        
        setPath(fullPath);
    };
    
    const goBackTo = (step: Step) => {
        const stepIndex = path.lastIndexOf(step);
        if (stepIndex !== -1) {
            setPath(path.slice(0, stepIndex + 1));
        }
    }

    const currentStep = path[path.length - 1];
    const isParenteral = path.includes('pn_late') || path.includes('early_pn');

    const renderFullView = () => {
      return (
        <ScrollArea className="w-full h-full">
            <div className="p-4 font-sans flex flex-col items-center gap-2 text-center">
                
                <FullNode className="!bg-primary !text-primary-foreground !w-auto px-6">Nutrición clínica en UCI</FullNode>
                <Arrow />
                <FullDecisionNode className="!w-auto">¿Es posible la nutrición oral?</FullDecisionNode>
                
                <div className="flex w-full max-w-2xl justify-around mx-auto">
                </div>
                
                <div className="flex justify-center items-start gap-4 w-full max-w-2xl mx-auto">
                    {/* SÍ Branch */}
                    <div className="flex flex-col items-center gap-2 p-2 bg-primary/5 rounded-lg border shadow-sm flex-1">
                        <Arrow/>
                        <LabelNode>SÍ</LabelNode>
                        <FullActionNode>Nutrición Oral</FullActionNode>
                    </div>

                    {/* NO Branch */}
                    <div className="flex flex-col items-center gap-2 p-2 bg-primary/5 rounded-lg border shadow-sm flex-1">
                        <Arrow/>
                        <LabelNode>NO</LabelNode>
                        <FullDecisionNode className="!w-auto px-6">¿Contraindicación para NE?</FullDecisionNode>
                        <Arrow />
                        <div className="flex items-start gap-4">
                            {/* NO Branch (nested) */}
                            <div className="flex flex-col items-center gap-2 p-2 bg-white rounded-lg border">
                                <LabelNode>NO</LabelNode>
                                <FullActionNode>Nutrición Enteral Temprana</FullActionNode>
                            </div>
                            {/* SÍ Branch (nested) */}
                             <div className="flex flex-col items-center gap-2 p-2 bg-white rounded-lg border">
                                <LabelNode>SÍ</LabelNode>
                                <FullProcessNode>Cribado y Evaluación</FullProcessNode>
                                <Arrow />
                                <FullDecisionNode>¿Desnutrición confirmada?</FullDecisionNode>
                                <Arrow />
                                <div className="flex items-start gap-2">
                                     <div className="p-2 bg-white rounded-lg border flex flex-col items-center">
                                        <LabelNode>NO</LabelNode>
                                        <FullProcessNode>Sin nutrición temprana</FullProcessNode>
                                        <Arrow />
                                        <FullDecisionNode className="!w-auto">¿Contraindic. NE persiste?</FullDecisionNode>
                                        <Arrow />
                                        <div className="flex items-start gap-2">
                                            <div className="p-2 bg-white rounded-lg border flex flex-col items-center">
                                                <LabelNode>NO</LabelNode>
                                                <FullActionNode>Nutrición Enteral (NE)</FullActionNode>
                                            </div>
                                            <div className="p-2 bg-white rounded-lg border flex flex-col items-center">
                                                <LabelNode>SÍ</LabelNode>
                                                <FullActionNode>Nutrición Parenteral (NP)</FullActionNode>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-center gap-2 p-2 bg-white rounded-lg border">
                                        <LabelNode>SÍ</LabelNode>
                                        <FullActionNode>Nutrición Parenteral Temprana</FullActionNode>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Common pathway at the end */}
                <Arrow />
                <div className="flex flex-col items-center gap-2 p-2 bg-primary/5 rounded-lg border shadow-lg">
                  <div className="flex flex-row flex-wrap justify-center gap-2 items-start">
                      <FullActionNode className="!bg-blue-800 text-white">Vía de administración NE</FullActionNode>
                      <FullActionNode className="!bg-blue-800 text-white">Objetivos de energía y proteínas</FullActionNode>
                      <FullActionNode className="!bg-blue-800 text-white">Otros sustratos</FullActionNode>
                      <FullActionNode className="!bg-blue-800 text-white">Nutrición médica en casos especiales</FullActionNode>
                  </div>
                  <Arrow />
                  <div className="flex flex-col gap-2 items-center w-full">
                      <FullActionNode className="!bg-blue-900 text-white !w-auto">Monitorear tolerancia</FullActionNode>
                      <Arrow />
                      <FullActionNode className="!bg-blue-900 text-white !w-auto">Monitorear síndrome de realimentación</FullActionNode>
                  </div>
                </div>
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
      );
    };
    
    const renderInteractiveView = () => (
      <AnimatePresence mode="popLayout">
        <div className="flex flex-col items-center space-y-3 p-4">
            {path.includes('start') && (
                <Node className="px-6 py-2 !bg-primary !text-primary-foreground">Nutrición clínica en UCI</Node>
            )}

            {currentStep === 'start' && <Line />}
            
            {currentStep === 'start' && (
                 <div className="flex flex-col items-center gap-3">
                    <DecisionNode>¿Es posible la nutrición oral?</DecisionNode>
                    <div className="text-2xl text-muted-foreground">↓</div>
                    <div className="flex gap-16">
                        <Button onClick={() => handleDecision('contraindication_en_q1')} className="bg-gray-500 hover:bg-gray-600 h-10 px-4 rounded-full text-white">NO</Button>
                        <Button onClick={() => handleDecision('oral_nutrition')} className="bg-blue-600 hover:bg-blue-700 h-10 px-4 rounded-full text-white">SÍ</Button>
                    </div>
                 </div>
            )}
            
            {path.includes('oral_nutrition') && (
              <>
                <Line />
                <ActionNode onClick={() => goBackTo('oral_nutrition')}>Nutrición Oral</ActionNode>
              </>
            )}

            {path.includes('contraindication_en_q1') && (
                <>
                 <Line />
                 <div className="flex flex-col items-center gap-3">
                    <Dialog>
                        <DialogTrigger asChild>
                            <DecisionNode onClick={() => goBackTo('contraindication_en_q1')}>¿Existe contraindicación para NE?</DecisionNode>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Contraindicaciones de Nutrición Enteral</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-semibold text-destructive mb-2">Contraindicaciones Absolutas</h4>
                                    <ul className="space-y-2 list-disc pl-5 text-sm text-muted-foreground">
                                        <li>Inestabilidad Hemodinámica Grave / Shock no controlado.</li>
                                        <li>Obstrucción Intestinal Completa.</li>
                                        <li>Íleo Paralítico Severo o atonía intestinal.</li>
                                        <li>Perforación Gastrointestinal.</li>
                                        <li>Isquemia Intestinal Confirmada.</li>
                                        <li>Fístulas Gastrointestinales de Alto Débito.</li>
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="font-semibold text-amber-600 mb-2">Contraindicaciones Relativas (Precaución)</h4>
                                    <ul className="space-y-2 list-disc pl-5 text-sm text-muted-foreground">
                                        <li>Vómitos o Diarrea Intratables.</li>
                                        <li>Íleo Parcial o Leve.</li>
                                        <li>Pancreatitis Aguda Grave (evaluar caso).</li>
                                    </ul>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>

                     {currentStep === 'contraindication_en_q1' && (
                        <>
                        <div className="text-2xl text-muted-foreground">↓</div>
                        <div className="flex gap-16">
                            <Button onClick={() => handleDecision('early_en')} className="bg-blue-600 hover:bg-blue-700 h-10 px-4 rounded-full text-white">NO</Button>
                            <Button onClick={() => handleDecision('screening')} className="bg-gray-500 hover:bg-gray-600 h-10 px-4 rounded-full text-white">SÍ</Button>
                        </div>
                        </>
                     )}
                 </div>
                </>
            )}

            {path.includes('early_en') && (
              <>
                <Line />
                <ActionNode onClick={() => goBackTo('early_en')}>Nutrición Enteral Temprana (dentro de las 48 Hrs)</ActionNode>
              </>
            )}
            
            {path.includes('screening') && (
              <>
                <Line />
                <ProcessNode onClick={() => goBackTo('screening')}>Cribado y Evaluación</ProcessNode>
                {currentStep === 'screening' && <Line />}
              </>
            )}
            
            {currentStep === 'screening' && (
                <div className="flex flex-col items-center gap-3">
                    <DecisionNode>¿Desnutrición confirmada?</DecisionNode>
                    <div className="text-2xl text-muted-foreground">↓</div>
                     <div className="flex gap-16">
                        <Button onClick={() => handleDecision('no_early_nutrition')} className="bg-gray-500 hover:bg-gray-600 h-10 px-4 rounded-full text-white">NO</Button>
                        <Button onClick={() => handleDecision('early_pn')} className="bg-blue-600 hover:bg-blue-700 h-10 px-4 rounded-full text-white">SÍ</Button>
                    </div>
                </div>
            )}
            
             {path.includes('early_pn') && (
              <>
                <Line />
                <ActionNode onClick={() => goBackTo('early_pn')}>Nutrición Parenteral Temprana</ActionNode>
              </>
            )}

            {path.includes('no_early_nutrition') && (
               <>
                <Line />
                <ProcessNode onClick={() => goBackTo('no_early_nutrition')}>Sin nutrición temprana</ProcessNode>
                {currentStep === 'no_early_nutrition' && <Line />}
              </>
            )}

            {currentStep === 'no_early_nutrition' && (
                <div className="flex flex-col items-center gap-3">
                    <DecisionNode>¿Contraindicación para NE persiste?</DecisionNode>
                    <div className="text-2xl text-muted-foreground">↓</div>
                    <div className="flex gap-16">
                        <Button onClick={() => handleDecision('en_late')} className="bg-blue-600 hover:bg-blue-700 h-10 px-4 rounded-full text-white">NO</Button>
                        <Button onClick={() => handleDecision('pn_late')} className="bg-gray-500 hover:bg-gray-600 h-10 px-4 rounded-full text-white">SÍ</Button>
                    </div>
                </div>
            )}

            {path.includes('en_late') && (
                 <>
                    <Line />
                    <ActionNode onClick={() => goBackTo('en_late')}>Nutrición Enteral (NE)</ActionNode>
                 </>
            )}
            
            {path.includes('pn_late') && (
              <>
                <Line />
                <ActionNode onClick={() => goBackTo('pn_late')}>Nutrición Parenteral (NP)</ActionNode>
              </>
            )}

            {path.includes('monitor') && (
                <>
                    <Line />
                    <div className="flex flex-col gap-2 items-center p-4 rounded-xl bg-gradient-to-b from-purple-100/50 to-background border border-purple-200/80 shadow-inner">
                        {(path.includes('en_late') || path.includes('early_en')) && (
                           <Dialog>
                            <DialogTrigger asChild>
                              <Button variant="outline" className="bg-blue-800 text-white w-56">Vía de administración NE</Button>
                            </DialogTrigger>
                            <DialogContent className="p-2 sm:p-4">
                              <DialogHeader>
                                <DialogTitle className="text-sm">Selección de Vía de Acceso Enteral</DialogTitle>
                              </DialogHeader>
                              <div className="p-1 font-sans text-center text-xs">
                                <FullDecisionNode className="!text-xs !p-1 !leading-tight whitespace-normal">Duración del soporte nutricional</FullDecisionNode>
                                <div className="flex w-full items-start gap-2 mt-2">
                                  {/* Short duration branch */}
                                  <div className="flex-1 flex flex-col items-center gap-1 p-1 border rounded-lg bg-slate-50">
                                    <LabelNode className="!text-sm">&lt; 4 semanas</LabelNode>
                                    <Arrow className="my-1"/>
                                    <div className='p-2 border rounded-lg bg-white w-full'>
                                        <LabelNode className="text-xs">Sin Riesgo</LabelNode>
                                        <Arrow className="my-0"/>
                                        <FullActionNode className="!bg-green-200 text-green-900 w-full !p-2 !text-xs whitespace-normal">Sonda nasogástrica (SNG)</FullActionNode>
                                    </div>
                                    <div className='p-2 border rounded-lg bg-white w-full mt-2'>
                                        <LabelNode className="text-xs">Con Riesgo</LabelNode>
                                        <Arrow className="my-0"/>
                                        <div className='space-y-1'>
                                            <FullActionNode className="!bg-green-200 text-green-900 w-full !p-2 !leading-tight !text-xs">Sonda nasoduodenal</FullActionNode>
                                            <FullActionNode className="!bg-green-200 text-green-900 w-full !p-2 !leading-tight !text-xs">Sonda nasoyeyunal</FullActionNode>
                                        </div>
                                    </div>
                                  </div>
                                  {/* Long duration branch */}
                                  <div className="flex-1 flex flex-col items-center gap-1 p-1 border rounded-lg bg-slate-50">
                                    <LabelNode className="!text-sm">&gt; 4 semanas</LabelNode>
                                    <Arrow className="my-1"/>
                                    <div className='p-2 border rounded-lg bg-white w-full'>
                                        <LabelNode className="text-xs">Sin Riesgo</LabelNode>
                                        <Arrow className="my-0"/>
                                        <FullActionNode className="!bg-green-200 text-green-900 w-full !p-2 !text-xs">Gastrostomía</FullActionNode>
                                    </div>
                                    <div className='p-2 border rounded-lg bg-white w-full mt-2'>
                                        <LabelNode className="text-xs">Con Riesgo</LabelNode>
                                        <Arrow className="my-0"/>
                                        <div className='space-y-1'>
                                            <FullActionNode className="!bg-green-200 text-green-900 w-full !p-2 !text-xs">Gastrostomía con procedimiento Anti-Reflujo</FullActionNode>
                                            <FullActionNode className="!bg-green-200 text-green-900 w-full !p-2 !text-xs">Yeyunostomía</FullActionNode>
                                            <FullActionNode className="!bg-green-200 text-green-900 w-full !p-2 !text-xs">Gastro-yeyunostomía</FullActionNode>
                                        </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                        {isParenteral && (
                          <Button variant="outline" className="bg-blue-800 text-white w-56" disabled>Vía de administración NP</Button>
                        )}
                         <Dialog disabled={isParenteral}>
                            <DialogTrigger asChild><Button variant="outline" className="bg-blue-800 text-white w-56" disabled={isParenteral}>Objetivos de energía y proteínas</Button></DialogTrigger>
                             <DialogContent>
                                 <DialogHeader>
                                     <DialogTitle>Metas Calóricas y Proteicas (ESPEN)</DialogTitle>
                                 </DialogHeader>
                                  <div className="space-y-4">
                                      <InfoPoint icon={BookOpen} colorClass="text-blue-600"><strong>Gasto Energético:</strong> Usar calorimetría indirecta (CI) si está disponible. Sin CI, ecuaciones son una alternativa.</InfoPoint>
                                      <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Fase Aguda (Día 1-3):</strong> Meta HIPOCALÓRICA ({'<'} 70% del Gasto Energético).</InfoPoint>
                                      <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Fase Tardía ({'>'} Día 3):</strong> Progresar a meta ISOCALÓRICA (80-100% Gasto Energético).</InfoPoint>
                                      <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Proteínas:</strong> 1.3 g/kg/d</InfoPoint>
                                  </div>
                             </DialogContent>
                        </Dialog>
                        <Dialog disabled={isParenteral}>
                            <DialogTrigger asChild><Button variant="outline" className="bg-blue-800 text-white w-56" disabled={isParenteral}>Otros sustratos</Button></DialogTrigger>
                            <DialogContent><DialogHeader><DialogTitle>Sustratos Específicos (ESPEN)</DialogTitle></DialogHeader>
                            <div className="space-y-4">
                                <InfoPoint icon={CheckCircle2} colorClass="text-green-600">
                                  <strong>Quemados ({'>'}20% SC) y Trauma:</strong> SÍ, considerar Glutamina enteral (0.3-0.5 g/kg/d para quemados; 0.2-0.3 g/kg/d para trauma).
                                </InfoPoint>
                                <InfoPoint icon={ShieldAlert} colorClass="text-destructive"><strong>UCI General / Sepsis / Inestables:</strong> NO administrar Glutamina extra (enteral o parenteral).</InfoPoint>
                                <InfoPoint icon={ShieldAlert} colorClass="text-destructive"><strong>Omega-3:</strong> No administrar dosis altas en bolos rutinarios. En NP, se pueden usar emulsiones enriquecidas (0.1-0.2 g/kg/d).</InfoPoint>
                            </div>
                            </DialogContent>
                        </Dialog>
                        <Dialog disabled={isParenteral}>
                            <DialogTrigger asChild><Button variant="outline" className="bg-blue-800 text-white w-56" disabled={isParenteral}>Nutrición en casos especiales</Button></DialogTrigger>
                             <DialogContent><DialogHeader><DialogTitle>Casos Especiales (ESPEN)</DialogTitle></DialogHeader>
                            <div className="space-y-4">
                              <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>No intubados:</strong> Suplementos orales, luego NE.</InfoPoint>
                              <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Disfagia:</strong> Textura adaptada o NE.</InfoPoint>
                              <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Aspiración alta:</strong> NE pospilórica.</InfoPoint>
                              <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Cirugía abdominal/esofágica:</strong> NE temprana.</InfoPoint>
                              <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Complicación Qx:</strong> NE preferible.</InfoPoint>
                              <InfoPoint icon={ShieldAlert} colorClass="text-destructive"><strong>Fuga/fístula:</strong> Acceso distal.</InfoPoint>
                              <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Trauma:</strong> NE temprana.</InfoPoint>
                              <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Sepsis:</strong> NE temprana progresiva tras estabilización.</InfoPoint>
                              <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Obesos:</strong> Isocalórica, alta en proteínas (1.3 g/kg peso ajustado).</InfoPoint>
                            </div>
                            </DialogContent>
                        </Dialog>
                        {(path.includes('en_late') || path.includes('early_en')) && (
                          <Dialog>
                              <DialogTrigger asChild><Button variant="outline" className="bg-blue-800 text-white w-56">Selección de Fórmula Enteral</Button></DialogTrigger>
                              <DialogContent>
                                  <DialogHeader><DialogTitle>Selección de Fórmula</DialogTitle></DialogHeader>
                                  <div className="p-4 font-sans text-center">
                                      <FullDecisionNode>¿Función gastrointestinal comprometida?</FullDecisionNode>
                                      <div className="flex w-full items-start gap-4 mt-2">
                                          <div className="flex-1 flex flex-col items-center gap-2 p-2 border rounded-lg bg-slate-50">
                                              <LabelNode>NO</LabelNode>
                                              <Arrow />
                                              <FullActionNode className="!bg-green-200 text-green-900 w-full">Fórmula Estándar</FullActionNode>
                                          </div>
                                          <div className="flex-1 flex flex-col items-center gap-2 p-2 border rounded-lg bg-slate-50">
                                              <LabelNode>SÍ</LabelNode>
                                              <Arrow />
                                              <FullActionNode className="!bg-green-200 text-green-900 w-full">Fórmula Especializada</FullActionNode>
                                          </div>
                                      </div>
                                      <Arrow />
                                      <FullDecisionNode>¿Tolera la alimentación?</FullDecisionNode>
                                      <div className="flex w-full items-start gap-4 mt-2">
                                          <div className="flex-1 flex flex-col items-center gap-2 p-2 border rounded-lg bg-slate-50">
                                              <LabelNode>SÍ</LabelNode>
                                              <Arrow />
                                              <FullActionNode className="!bg-sky-200 text-sky-900 w-full">Avanzar a vía oral</FullActionNode>
                                          </div>
                                          <div className="flex-1 flex flex-col items-center gap-2 p-2 border rounded-lg bg-slate-50">
                                              <LabelNode>NO</LabelNode>
                                              <Arrow />
                                              <FullActionNode className="!bg-sky-200 text-sky-900 w-full">Suplementar con NP</FullActionNode>
                                          </div>
                                      </div>
                                  </div>
                              </DialogContent>
                          </Dialog>
                        )}
                    </div>
                    <Line />
                    <div className="flex flex-col gap-2 items-center">
                       <Dialog>
                            <DialogTrigger asChild>
                               <Button variant="outline" className="!bg-blue-900 text-white w-56" onClick={() => goBackTo('monitor')}>Monitorear tolerancia</Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader><DialogTitle>Monitoreo de Tolerancia a la NE</DialogTitle></DialogHeader>
                                <ul className="space-y-2 list-disc pl-5">
                                    <li>Distensión abdominal</li>
                                    <li>Sobrellenado gástrico ({'>'}500 ml en 6h)</li>
                                    <li>Vómitos o regurgitación de la dieta</li>
                                    <li>Distensión intestinal y riesgo de isquemia</li>
                                    <li>Diarrea</li>
                                </ul>
                            </DialogContent>
                        </Dialog>
                        <Line className="h-2" />
                        <Dialog>
                            <DialogTrigger asChild>
                               <Button variant="outline" className="!bg-blue-900 text-white w-56 h-auto whitespace-normal" onClick={() => goBackTo('monitor')}>Monitorear síndrome de realimentación</Button>
                            </DialogTrigger>
                             <DialogContent className="h-[90vh] flex flex-col">
                                <DialogHeader><DialogTitle>Monitoreo del Síndrome de Realimentación (SR)</DialogTitle></DialogHeader>
                                <ScrollArea className="flex-1 -mx-6 px-6">
                                <div className="space-y-4">
                                    <InfoPoint icon={ShieldAlert} colorClass="text-destructive"><strong>Alerta:</strong> Hipofosfatemia ({'<'} 0.65 mmol/L) es el signo principal.</InfoPoint>
                                    <Card>
                                        <CardHeader><CardTitle className="text-base">Riesgo Moderado (Necesitas 2 criterios)</CardTitle></CardHeader>
                                        <CardContent>
                                            <ul className="list-disc pl-5 mt-1 text-muted-foreground space-y-1 text-sm">
                                                <li>IMC: 16 – 18.5 kg/m²</li>
                                                <li>Peso: Pérdida del 5% en 1 mes.</li>
                                                <li>{'Ayuno / Ingesta: Ingesta nula o insignificante por 5–6 días o <75% del REE por >7 días (enfermedad o lesión aguda) o <75% del REE por >1 mes.'}</li>
                                                <li>Examen físico: Pérdida de grasa o masa muscular leve/moderada.</li>
                                                <li>Electrolitos: Niveles mínimamente bajos o con necesidad de suplementación mínima.</li>
                                            </ul>
                                        </CardContent>
                                    </Card>
                                    <Card>
                                        <CardHeader><CardTitle className="text-base">Riesgo Significativo (Necesitas 1 criterio)</CardTitle></CardHeader>
                                        <CardContent>
                                            <ul className="list-disc pl-5 mt-1 text-muted-foreground space-y-1 text-sm">
                                                <li>IMC: {'<'} 16 kg/m²</li>
                                                <li>Peso: Pérdida rápida ({'>7.5%'} en 3 meses o {'>10%'} en 6 meses).</li>
                                                <li>{'Ayuno / Ingesta: (Cualquiera de estas situaciones): Ingesta nula o insignificante por >7 días o <50% del REE por >5 días (enfermedad o lesión aguda) o <50% del REE por >1 mes.'}</li>
                                                <li>Examen físico: Signos de desnutrición severa (pérdida grasa/muscular).</li>
                                                <li>Electrolitos: Desequilibrios importantes de Potasio, Fósforo o Magnesio (o necesidad de alto aporte).</li>
                                            </ul>
                                        </CardContent>
                                    </Card>
                                    <Card>
                                        <CardHeader><CardTitle className="text-base">Protocolo de Acción</CardTitle></CardHeader>
                                        <CardContent>
                                            <ul className="space-y-2 list-decimal pl-5 text-sm">
                                                <li>Restringir energía al 50% por 48h.</li>
                                                <li>Reponer electrolitos (Fósforo, Potasio, Magnesio).</li>
                                                <li>Administrar Tiamina.</li>
                                                <li>Medir electrolitos 2-3 veces al día.</li>
                                                <li>Aumentar calorías gradualmente tras estabilización.</li>
                                            </ul>
                                        </CardContent>
                                    </Card>
                                </div>
                                </ScrollArea>
                            </DialogContent>
                        </Dialog>
                    </div>
                </>
            )}
            
            {!path.includes('monitor') && (['en_late', 'pn_late', 'early_en', 'early_pn', 'oral_nutrition'].some(step => path.includes(step))) && (
                <>
                    <Line />
                     <div 
                        className="flex flex-col gap-2 items-center p-4 rounded-xl bg-gradient-to-b from-purple-100/50 to-background border border-purple-200/80 shadow-inner cursor-pointer"
                        onClick={() => {
                            const newPath: Step[] = [...path];
                            if(!newPath.includes('monitor')) newPath.push('monitor');
                            setPath(newPath);
                        }}
                    >
                      <ActionNode className="!bg-blue-800 text-white w-56">Guía de Prescripción y Monitoreo</ActionNode>
                    </div>
                </>
            )}


        </div>
      </AnimatePresence>
    );

  return (
    <div className="p-4 sm:p-6 space-y-4 bg-gradient-to-br from-primary/5 to-background">
      <div className="flex flex-col items-center justify-center pt-8 pb-4 space-y-2">
        <Link href="/guidelines" className="flex items-center gap-2 font-bold tracking-tight text-lg font-headline">
          <Logo className="size-7 text-primary" />
          <span className="text-2xl">NutriFlow</span>
        </Link>
        <h1 className="text-xl font-bold text-center text-primary px-4">
          Nutrición clínica en UCI
        </h1>
      </div>

      <Card>
        <CardContent className="p-0 min-h-[400px] flex items-center justify-center">
          {renderInteractiveView()}
        </CardContent>
        <CardFooter className="flex justify-between items-center p-2 border-t">
          <Button onClick={reset} variant="outline" className="rounded-full h-8 px-3 text-xs">Reiniciar</Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full">
                <Eye className="text-muted-foreground" />
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[95vw] max-w-[95vw] h-[90vh] flex flex-col p-0 sm:p-6 rounded-2xl">
              <DialogHeader>
                <DialogTitle>Vista Completa del Algoritmo</DialogTitle>
              </DialogHeader>
              <div className="flex-1 overflow-hidden">
                {renderFullView()}
              </div>
            </DialogContent>
          </Dialog>
        </CardFooter>
      </Card>
    </div>
  );
}

    
    