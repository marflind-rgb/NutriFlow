
'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Logo } from '@/components/icons/logo';
import Link from 'next/link';
import { CheckCircle2, AlertTriangle, ArrowLeft, ClipboardCheck, ShieldAlert, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const InfoPoint = ({ icon: Icon, children, colorClass, className }: { icon?: React.ElementType, children: React.ReactNode, colorClass: string, className?: string }) => (
  <div className={cn("flex items-start gap-3 p-2 bg-white rounded-lg", className)}>
    {Icon && <Icon className={cn("size-5 mt-0.5 shrink-0", colorClass)} />}
    <div className="text-sm text-foreground/80">{children}</div>
  </div>
);

export default function EspenUciGuidelinePage() {
  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-primary/5 to-background">
       <div className="print-hidden group absolute top-4 left-4 z-20">
          <Button asChild variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-primary">
              <Link href="/guidelines"><ArrowLeft className="text-primary group-hover:text-primary-foreground" /></Link>
          </Button>
        </div>
      <div className="relative pt-12 pb-8">
        <div className="flex flex-col items-center justify-center space-y-2">
            <Link href="/guidelines" className="flex items-center gap-2 font-bold tracking-tight text-lg font-headline">
            <Logo className="size-7 text-primary" />
            <span className="text-2xl">NutriFlow</span>
            </Link>
            <h1 className="text-xl font-bold text-center text-primary px-4">
            Guía ESPEN de Nutrición Clínica en UCI
            </h1>
        </div>
      </div>

      <div className="px-4 sm:px-6 pb-6">
          <Accordion type="multiple" defaultValue={['item-2']} className="w-full space-y-4">
              <AccordionItem value="item-1" className="border-none">
                  <Card className="bg-primary text-primary-foreground shadow-2xl shadow-primary/20">
                      <AccordionTrigger className="p-2 font-bold no-underline hover:no-underline text-base w-full text-center">
                        <span className="text-center w-full">Terminología</span>
                      </AccordionTrigger>
                      <AccordionContent className="p-2 space-y-2">
                          <div className="grid grid-cols-1 gap-2 text-left">
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>NE:</strong> Nutrición Enteral.</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>NM:</strong> neuromuscular.</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>TCE:</strong> trauma cráneoencefálico.</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>NP:</strong> Nutrición Parenteral.</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>CI:</strong> Calorimetría Indirecta.</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>GE:</strong> Gasto Energético</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>REE:</strong> Gasto Energético en Reposo</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>SR:</strong> Síndrome de Realimentación</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>VRG:</strong> Volumen Residual Gástrico</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>BIA:</strong> Análisis de Impedancia Bioeléctrica</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>NRS-2002:</strong> Nutritional Risk Screening</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>MUST:</strong> Malnutrition Universal Screening Tool</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>VGS:</strong> Valoración Global Subjetiva</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>GLIM:</strong> Global Leadership Initiative on Malnutrition</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>GLN:</strong> Glutamina</InfoPoint>
                              <InfoPoint colorClass="text-blue-600" className="flex-col !items-start !gap-1 !p-2"><strong>ESPEN:</strong> Sociedad Europea de Nutrición Clínica y Metabolismo</InfoPoint>
                          </div>
                      </AccordionContent>
                  </Card>
              </AccordionItem>
              <AccordionItem value="item-definitions" className="border-none">
                <Card className="bg-primary text-primary-foreground shadow-2xl shadow-primary/20">
                    <AccordionTrigger className="p-2 font-bold no-underline hover:no-underline text-base w-full text-center">
                      <span className="text-center w-full">Definiciones</span>
                    </AccordionTrigger>
                    <AccordionContent className="p-2 space-y-2">
                        <div className="grid grid-cols-1 gap-2 text-left">
                            <InfoPoint colorClass="text-blue-600" className="!p-2"><strong>Nutrición Enteral (NE):</strong> Provisión de nutrientes a través del tracto gastrointestinal (GI).</InfoPoint>
                            <InfoPoint colorClass="text-blue-600" className="!p-2"><strong>Nutrición Parenteral (NP):</strong> Provisión intravenosa de nutrientes.</InfoPoint>
                            <InfoPoint colorClass="text-blue-600" className="!p-2"><strong>Calorimetría Indirecta (CI):</strong> Mide el consumo de oxígeno y la producción de dióxido de carbono para determinar el gasto energético.</InfoPoint>
                            <InfoPoint colorClass="text-blue-600" className="!p-2"><strong>Análisis de Impedancia Bioeléctrica (BIA):</strong> Técnica para evaluar la composición corporal y el ángulo de fase.</InfoPoint>
                            <InfoPoint colorClass="text-blue-600" className="!p-2"><strong>Cociente Respiratorio:</strong> Relación entre la producción de dióxido de carbono y el consumo de oxígeno.</InfoPoint>
                            <InfoPoint colorClass="text-blue-600" className="!p-2"><strong>Malnutrition Universal Screening Tool (MUST):</strong> Herramienta universal de detección de malnutrición.</InfoPoint>
                            <InfoPoint colorClass="text-blue-600" className="!p-2"><strong>Valoración Global Subjetiva (VGS):</strong> Método de evaluación del estado nutricional.</InfoPoint>
                            <InfoPoint colorClass="text-blue-600" className="!p-2">
                                <div>
                                  <strong>Global Leadership Initiative on Malnutrition (GLIM):</strong> Criterios globales para el diagnóstico de desnutrición.
                                </div>
                            </InfoPoint>
                            <InfoPoint colorClass="text-blue-600" className="!p-2"><strong>Glutamina (GLN):</strong> Aminoácido que puede suplementarse en casos específicos como quemaduras graves.</InfoPoint>
                            <InfoPoint colorClass="text-blue-600" className="!p-2"><strong>Intolerancia a la Alimentación Enteral:</strong> Empeoramiento de la función GI en respuesta a la alimentación.</InfoPoint>
                            <InfoPoint colorClass="text-blue-600" className="!p-2"><strong>Volumen Residual Gástrico:</strong> Cantidad de líquido aspirado del estómago para evaluar la tolerancia.</InfoPoint>
                            <InfoPoint colorClass="text-blue-600" className="!p-2"><strong>Síndrome de Realimentación:</strong> Cambios de fluidos y electrolitos al realimentar a desnutridos; se caracteriza por hipofosfatemia.</InfoPoint>
                        </div>
                    </AccordionContent>
                </Card>
              </AccordionItem>
              <AccordionItem value="item-general" className="border-none">
                  <Card className="bg-primary text-primary-foreground shadow-2xl shadow-primary/20">
                      <AccordionTrigger className="p-2 font-bold no-underline hover:no-underline text-base w-full text-center">
                        <span className="text-center w-full">General</span>
                      </AccordionTrigger>
                      <AccordionContent className="p-2 space-y-2">
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Riesgo desnutrición:</strong> Considerarlo en todo crítico {'>'}48 h en UCI</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Terapia nutricional:</strong> todos, principalmente {'>'}48 h.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Vía oral:</strong> preferible si posible.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Evaluación:</strong> clínica general (hasta validación herramienta específica).</InfoPoint>
                          <InfoPoint icon={ShieldAlert} colorClass="text-destructive"><strong>Evitar sobrealimentación:</strong> no NE/NP completa temprana; progresiva (3-7 días).</InfoPoint>
                      </AccordionContent>
                  </Card>
              </AccordionItem>
              <AccordionItem value="item-temprana" className="border-none">
                  <Card className="bg-primary text-primary-foreground shadow-2xl shadow-primary/20">
                      <AccordionTrigger className="p-2 font-bold no-underline hover:no-underline text-base w-full text-center">
                        <span className="text-center w-full">Nutrición Temprana (NE/NP)</span>
                      </AccordionTrigger>
                      <AccordionContent className="p-2 space-y-2">
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Sin vía oral:</strong> NE temprana ({'<'}48 h).</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>NE vs NP:</strong> NE temprana preferible a NP temprana.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Indicaciones NE temprana:</strong> ECMO, TCE, Ictus, lesión medular, Pancreatitis aguda grave, cirugía GI/aórtica, trauma abdominal (continuidad), bloqueo NM, prono, abdomen abierto, diarrea.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>NP temprana:</strong> progresiva si contraindicación NE en desnutridos severos.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Intolerancia NE:</strong> valorar NP caso por caso tras 1ª semana.</InfoPoint>
                      </AccordionContent>
                  </Card>
              </AccordionItem>
              <AccordionItem value="item-retraso" className="border-none">
                  <Card className="bg-primary text-primary-foreground shadow-2xl shadow-primary/20">
                      <AccordionTrigger className="p-2 font-bold no-underline hover:no-underline text-base w-full text-center">
                        <span className="text-center w-full">Retraso y Vía de Administración</span>
                      </AccordionTrigger>
                      <AccordionContent className="p-2 space-y-2">
                          <InfoPoint icon={ShieldAlert} colorClass="text-destructive"><strong>Retrasar NE:</strong> shock no controlado, hipoxemia/acidosis grave, sangrado GI activo, isquemia, fístula alto gasto sin acceso distal, síndrome compartimental, residuo {'>'}500 mL/6h.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>NE dosis baja:</strong> hipotermia, hipertensión intraabdominal, fallo hepático agudo controlado.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Riesgo aspiración:</strong> alimentación pospilórica.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Modo:</strong> continuo (no bolos).</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Acceso:</strong> gástrico estándar.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Intolerancia gástrica:</strong> pospilórica si falla procinético.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Contraindicación oral/NE:</strong> NP días 3-7.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Inicio NP:</strong> tras agotar estrategias tolerancia NE.</InfoPoint>
                      </AccordionContent>
                  </Card>
              </AccordionItem>
              <AccordionItem value="item-objetivos" className="border-none">
                  <Card className="bg-primary text-primary-foreground shadow-2xl shadow-primary/20">
                      <AccordionTrigger className="p-2 font-bold no-underline hover:no-underline text-base w-full text-center">
                        <span className="text-center w-full">Objetivos Energía/Proteínas</span>
                      </AccordionTrigger>
                      <AccordionContent className="p-2 space-y-2">
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Gasto energético (EE):</strong> calorimetría indirecta (CI) en ventilados.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Con CI:</strong> isocalórica progresiva tras fase temprana.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Sin CI:</strong> VO2/VCO2 mejor que ecuaciones.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Ecuaciones:</strong> hipocalórica ({'<'}70%) 1ª semana.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Fase temprana:</strong> hipocalórica ({'<'}70% EE).</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Tras día 3:</strong> aumentar a 80-100% EE medido.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Proteínas:</strong> 1.3 g/kg/d progresivo.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Actividad física:</strong> recomendada.</InfoPoint>
                      </AccordionContent>
                  </Card>
              </AccordionItem>
              <AccordionItem value="item-sustratos" className="border-none">
                  <Card className="bg-primary text-primary-foreground shadow-2xl shadow-primary/20">
                      <AccordionTrigger className="p-2 font-bold no-underline hover:no-underline text-base w-full text-center">
                        <span className="text-center w-full">Sustratos</span>
                      </AccordionTrigger>
                      <AccordionContent className="p-2 space-y-2">
                          <InfoPoint icon={ShieldAlert} colorClass="text-destructive"><strong>Glucosa/CH:</strong> máx 5 mg/kg/min.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Lípidos IV:</strong> parte de NP.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Dosis lípidos:</strong> máx 1.5 g/kg/d.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Quemados {'>'}20%:</strong> glutamina enteral (0.3-0.5 g/kg/d) 10-15 días.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Trauma:</strong> glutamina enteral (0.2-0.3 g/kg/d) primeros 5 días.</InfoPoint>
                          <InfoPoint icon={ShieldAlert} colorClass="text-destructive"><strong>Resto críticos:</strong> NO glutamina enteral extra.</InfoPoint>
                          <InfoPoint icon={ShieldAlert} colorClass="text-destructive"><strong>Inestables/Fallo órganos:</strong> NO glutamina parenteral.</InfoPoint>
                          <InfoPoint icon={ShieldAlert} colorClass="text-destructive"><strong>Omega-3 altas dosis:</strong> NO en bolo.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Omega-3 enteral:</strong> dosis nutricionales permitidas.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Rutina:</strong> no uso rutinario dosis altas.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>En NP:</strong> enriquecer con EPA+DHA (0.1-0.2 g/kg/d) permitido.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Micronutrientes:</strong> diario con NP.</InfoPoint>
                          <InfoPoint icon={ShieldAlert} colorClass="text-destructive"><strong>Antioxidantes:</strong> no dosis altas (monoterapia) sin deficiencia.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Vitamina D:</strong> medir en riesgo.</InfoPoint>
                      </AccordionContent>
                  </Card>
              </AccordionItem>
              <AccordionItem value="item-casos" className="border-none">
                  <Card className="bg-primary text-primary-foreground shadow-2xl shadow-primary/20">
                      <AccordionTrigger className="p-2 font-bold no-underline hover:no-underline text-base w-full text-center">
                        <span className="text-center w-full">Casos Especiales</span>
                      </AccordionTrigger>
                      <AccordionContent className="p-2 space-y-2">
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>No intubados:</strong> suplementos orales, luego NE.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Disfagia:</strong> textura adaptada o NE.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Aspiración alta:</strong> NE pospilórica o NP temporal.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Cirugía abdominal/esofágica:</strong> NE temprana.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Complicación Qx:</strong> NE preferible a NP.</InfoPoint>
                          <InfoPoint icon={ShieldAlert} colorClass="text-destructive"><strong>Fuga/fístula:</strong> acceso distal. Sin acceso distal: NP.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Estoma alto gasto:</strong> valorar reinfusión quimo.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Trauma:</strong> NE temprana mejor que NP.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Sepsis:</strong> NE temprana progresiva tras estabilización.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Obesos:</strong> isocalórica alta en proteínas (CI/Nitrógeno).</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Obesos sin CI:</strong> energía peso ajustado; proteínas 1.3 g/kg peso ajustado.</InfoPoint>
                      </AccordionContent>
                  </Card>
              </AccordionItem>
              <AccordionItem value="item-monitoreo" className="border-none">
                  <Card className="bg-primary text-primary-foreground shadow-2xl shadow-primary/20">
                      <AccordionTrigger className="p-2 font-bold no-underline hover:no-underline text-base w-full text-center">
                        <span className="text-center w-full">Monitoreo</span>
                      </AccordionTrigger>
                      <AccordionContent className="p-2 space-y-2">
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Glucemia:</strong> inicio y c/4h (primeros 2 días).</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Insulina:</strong> si {'>'}10 mmol/L ({'>'}180 mg/dL).</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Procinéticos:</strong> eritromicina IV 1ª línea (intolerancia).</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Alternativa:</strong> metoclopramida +/- eritromicina.</InfoPoint>
                          <InfoPoint icon={CheckCircle2} colorClass="text-green-600"><strong>Electrolitos (K, Mg, P):</strong> diario 1ª semana.</InfoPoint>
                          <InfoPoint icon={AlertTriangle} colorClass="text-amber-500"><strong>Hipofosfatemia ({'<'}0.65):</strong> medir/suplementar 2-3 veces/día.</InfoPoint>
                          <InfoPoint icon={ShieldAlert} colorClass="text-destructive"><strong>Sd. Realimentación:</strong> restringir energía 48 h, aumento gradual.</InfoPoint>
                      </AccordionContent>
                  </Card>
              </AccordionItem>
          </Accordion>
      </div>
    </div>
  );
}

    