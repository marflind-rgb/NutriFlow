
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Logo } from '@/components/icons/logo';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, AlertTriangle, ShieldAlert } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Image from 'next/image';

const InfoPoint = ({ icon: Icon, children, colorClass, className }: { icon?: React.ElementType, children: React.ReactNode, colorClass: string, className?: string }) => {
    const text = React.Children.toArray(children).join('');
    
    const cleanText = text.replace(/\[cite:[^\]]*\]/g, '').replace(/\[cite_start\]/g, '').trim();

    const parts = cleanText.split(/(:)/);

    return (
      <div className={cn("flex items-start gap-3 p-2 bg-white rounded-lg", className)}>
        {Icon && <Icon className={cn("size-5 mt-0.5 shrink-0", colorClass)} />}
        <p className="text-sm text-foreground/80">
            {parts[0] && <strong>{parts[0]}{parts[1]}</strong>}
            {parts.slice(2).join('')}
        </p>
      </div>
    );
};


const sections = [
    { value: 'item-a', title: 'Evaluación Nutricional', items: [
      { text: "Tamizaje: Obligatorio al ingreso (NRS 2002 o NUTRIC); marcadores tradicionales (albúmina) inválidos.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Cálculo energético: Calorimetría indirecta ideal; alternativa ecuaciones o 25-30 kcal/kg/día.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Proteína: Evaluación continua de suficiencia.", icon: CheckCircle2, color: 'text-blue-600' }
    ]},
    { value: 'item-b', title: 'Inicio de Nutrición Enteral (NE)', items: [
      { text: "Temporalidad: 24-48 horas en pacientes críticos sin ingesta.", icon: CheckCircle2, color: 'text-green-600' },
      { text: "Acceso: Gástrico por defecto; postpilórico si riesgo aspiración/intolerancia.", icon: CheckCircle2, color: 'text-green-600' },
      { text: "Contractilidad: Ruidos hidroaéreos no requeridos.", icon: CheckCircle2, color: 'text-green-600' },
      { text: "Estabilidad: Retener ante inestabilidad hemodinámica; reinicio cauteloso tras retiro de vasopresores.", icon: AlertTriangle, color: 'text-amber-500' }
    ]},
    { value: 'item-c', title: 'Dosificación de NE', items: [
      { text: "Bajo Riesgo: No requieren terapia especializada en la primera semana.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "SDRA/ALI: Trófica (10-20 kcal/h o 500 kcal/d) o completa equivalentes fase inicial.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Alto Riesgo: Avanzar a la meta en 24-48h; intentar cubrir >80% de requerimientos en 48-72h.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Proteína: Rango 1.2-2.0 g/kg/d.", icon: CheckCircle2, color: 'text-blue-600' }
    ]},
    { value: 'item-d', title: 'Monitoreo y Tolerancia', items: [
      { text: "Residuo Gástrico: No uso rutinario. No suspender NE por volúmenes <500 mL sin otros signos de intolerancia.", icon: AlertTriangle, color: 'text-amber-500' },
      { text: "Protocolos: Basados en volumen.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Aspiración: Elevar cabecera 30º - 45º, clorhexidina oral 2 veces al día. Si alto riesgo: postpilórica, infusión continua, procinéticos (metoclopramida/eritromicina). No usar colorantes azules.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Diarrea: No suspensión automática; evaluación etiológica.", icon: AlertTriangle, color: 'text-amber-500' }
    ]},
    { value: 'item-e', title: 'Fórmulas enterales', items: [
      { text: "Inicio: Polimérica estándar (1 - 1.5 kcal/ml). Evitar especializadas de rutina.", icon: CheckCircle2, color: 'text-green-600' },
      { text: "Inmunomodulación: No rutina UCI médica. Considerar en UCI Quirúrgica (Trauma/TCE/Postoperatorio)", icon: AlertTriangle, color: 'text-amber-500' },
      { text: "Fibra: No profiláctica (mixta); soluble/péptidos si diarrea persistente.", icon: AlertTriangle, color: 'text-amber-500' }
    ]},
    { value: 'item-f', title: 'Terapia Coadyuvante', items: [
      { text: "No fibra insoluble en riesgo de isquemia intestinal.", icon: AlertTriangle, color: 'text-amber-500' },
      { text: "Probióticos: Solo poblaciones selectas probadas.", icon: AlertTriangle, color: 'text-amber-500' },
      { text: "Antioxidantes: Vitaminas (E, C) y elementos traza (selenio, zinc, cobre).", icon: CheckCircle2, color: 'text-green-600' },
      { text: "Glutamina: No rutina enteral.", icon: ShieldAlert, color: 'text-destructive' }
    ]},
    { value: 'item-i', title: 'Falla Pulmonar', items: [
      { text: "Composición: No bajas carbohidratos/altas grasas.", icon: ShieldAlert, color: 'text-destructive' },
      { text: "Densidad: Alta (1.5-2 kcal/mL) si restricción hídrica.", icon: CheckCircle2, color: 'text-green-600' },
      { text: "Fosfato: Monitoreo y reposición estricta.", icon: AlertTriangle, color: 'text-amber-500' }
    ]},
    { value: 'item-j', title: 'Falla Renal', items: [
      { text: "Energía: 25-30 kcal/kg/d.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Fórmulas: Estándar; proteína 1.2-2 g/kg/d; especializadas si desorden electrolítico.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Diálisis/CRRT: Proteína hasta 2.5 g/kg/d.", icon: CheckCircle2, color: 'text-blue-600' }
    ]},
    { value: 'item-k', title: 'Falla Hepática', items: [
      { text: "Peso: Seco o habitual; no restricción proteica.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Vía: Enteral preferente.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Fórmulas: Estándar; BCAA solo encefalopatía refractaria.", icon: AlertTriangle, color: 'text-amber-500' }
    ]},
    { value: 'item-l', title: 'Pancreatitis Aguda', items: [
      { text: "Leve: Oral a tolerancia; soporte si fallo >7 días.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Moderada/Severa: Fórmula polimérica estándar.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Probióticos: Considerar con NE temprana.", icon: AlertTriangle, color: 'text-amber-500' }
    ]},
    { value: 'item-m', title: 'Subgrupos Quirúrgicos', items: [
      { text: "Trauma: NE 24-48 h en trauma severo. Proteína 1.2-2 g/kg/d", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "TCE: NE temprana; fórmulas arginina o EPA/DHA. Proteína 1.5-2.5 g/kg/d", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Abdomen Abierto: NE temprana (sin lesión intestinal); +15-30 g proteína/L exudado.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Quemaduras: NE muy precoz (4-6 h); proteína 1.5-2.0 g/kg/d; calorimetría semanal.", icon: CheckCircle2, color: 'text-blue-600' }
    ]},
    { value: 'item-n', title: 'Sepsis', items: [
      { text: "Inicio: NE 24-48 h post-resucitación.", icon: CheckCircle2, color: 'text-green-600' },
      { text: "Dosis: Trófica inicial (10-20 kcal/h), avance >80% semana 1; proteína 1.2-2 g/kg/d.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Inmunomodulación: No rutina.", icon: ShieldAlert, color: 'text-destructive' }
    ]},
    { value: 'item-o', title: 'Postoperatorio Mayor', items: [
      { text: "Evaluación: Tamizaje obligatorio.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Inicio: NE <24 h factible.", icon: CheckCircle2, color: 'text-green-600' },
      { text: "Inmunonutrición: Rutina UCI quirúrgica.", icon: AlertTriangle, color: 'text-amber-500' },
      { text: "Dieta: Sólidos directo, no es necesario líquidos claros primero.", icon: CheckCircle2, color: 'text-green-600' }
    ]},
    { value: 'item-p', title: 'Enfermedad Crítica Crónica', items: [
      { text: "Manejo: NE agresiva hiperproteica + ejercicio.", icon: CheckCircle2, color: 'text-blue-600' }
    ]},
    { value: 'item-q', title: 'Obesidad en UCI', items: [
      { text: "Estrategia: Hipocalórica hiperproteica.", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Energía: 65-70% calorimetría o 11-14 kcal/kg (IMC 30-50 actual), 22-25 kcal/kg (IMC >50 ideal).", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Proteína: 2.0 g/kg (IMC 30-40 ideal) a 2.5 g/kg (IMC >40 ideal).", icon: CheckCircle2, color: 'text-blue-600' },
      { text: "Bariátrica: Tiamina obligatoria (antes dextrosa) + micronutrientes.", icon: AlertTriangle, color: 'text-amber-500' }
    ]}
];


export default function AspenSccmGuidelinePage() {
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
                Guía ASPEN/SCCM en Paciente Crítico
            </h1>
        </div>
      </div>

      <div className="px-4 sm:px-6 pb-6">
          <Accordion type="multiple" defaultValue={['item-a']} className="w-full space-y-4">
              {sections.map(section => (
                <AccordionItem key={section.value} value={section.value} className="border-none">
                    <Card className="bg-primary text-primary-foreground shadow-2xl shadow-primary/20">
                        <AccordionTrigger className="p-2 font-bold no-underline hover:no-underline text-base w-full text-center">
                            <span className="text-center w-full flex items-center justify-center gap-2">
                                {section.title}
                            </span>
                        </AccordionTrigger>
                        <AccordionContent className="p-2 space-y-2">
                            <div className="space-y-2">
                                {section.items.map((item, index) => (
                                    <InfoPoint key={index} icon={item.icon} colorClass={item.color}>{item.text}</InfoPoint>
                                ))}
                            </div>
                        </AccordionContent>
                    </Card>
                </AccordionItem>
              ))}
          </Accordion>
      </div>
    </div>
  );
}
