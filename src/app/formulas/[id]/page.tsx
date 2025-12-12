import React from 'react';
import { formulas } from '@/lib/data';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Save, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Logo } from '@/components/icons/logo';
import type { Formula, IngredientSource } from '@/lib/definitions';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { cn } from '@/lib/utils';

const subNutrientKeywords = [
    'saturad', 'monoinsaturad', 'poliinsaturad', 'mct', 'epa', 'dha', 'colesterol', 
    'azúcar', 'lactosa', 'isomaltulosa', 'almidón', 
    'fibra', 'fos', 'nitrógeno', 'hmb', 'omega', 'trans',
    'arginina', 'glutamina', 'l-arginina', 'l-glutamina',
    'acido caprilico', 'acido caprico', 'l-leucina', 'l-isoleucina', 'l-valina',
    'glicina', 'l-lisina', 'l-prolina', 'l-alanina', 'l-arginina', 'glicina',
    'l-treonina', 'l-histidina', 'l-serina', 'l-metionina', 'l-triptófano',
    'l-cisteína', 'l-tirosina', 'taurina', 'carnitina'
];

function isSubNutrient(key: string): boolean {
    const lowerKey = key.toLowerCase();
    return subNutrientKeywords.some(keyword => lowerKey.includes(keyword));
}

function NutritionTable({ nutritionalInfo }: { nutritionalInfo: Formula['nutritionalInfo'] }) {
    const dataContainer = nutritionalInfo.perContainer;
    const containerHeader = nutritionalInfo.containerHeader || `Por Envase`;

    if (!dataContainer) return null;

    const allKeys = Object.keys(dataContainer);
    
    // Move osmolarity to the end if it exists
    const osmolarityKey = allKeys.find(key => key.toLowerCase().includes('osmolaridad'));
    let sortedKeys = osmolarityKey 
        ? allKeys.filter(key => !key.toLowerCase().includes('osmolaridad'))
        : allKeys;
    
    if (osmolarityKey) sortedKeys.push(osmolarityKey);


    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Nutriente</TableHead>
                    <TableHead className="text-right">{containerHeader}</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {sortedKeys.map((key) => {
                    if (key.toLowerCase().includes('osmolaridad')) return null;
                    const isSub = isSubNutrient(key);
                    return (
                        <TableRow key={key}>
                            <TableCell className={cn("font-medium py-1", isSub && "pl-6 text-gray-500 font-normal")}>{key}</TableCell>
                            <TableCell className={cn("text-right py-1", "text-foreground")}>{dataContainer[key] || '-'}</TableCell>
                        </TableRow>
                    );
                })}
            </TableBody>
        </Table>
    );
}

function IngredientsList({ ingredients, allergens }: { ingredients: Formula['ingredients'], allergens: Formula['allergens'] }) {
    if (Array.isArray(ingredients)) {
        // This is a fallback for the old string array format
        const capitalizedAllergens = allergens.map(allergen => allergen.charAt(0).toUpperCase() + allergen.slice(1)).join(', ');
        return (
            <div className="text-sm leading-relaxed">
                <p className="text-muted-foreground">
                    {ingredients.map((ingredient, index) => {
                      const isLast = index === ingredients.length - 1;
                      const isAllergen = allergens.some(allergen => ingredient.toLowerCase().includes(allergen.toLowerCase()));
                      return (
                        <span key={index}>
                          {isAllergen ? (
                            <span className="font-semibold text-accent">{ingredient}</span>
                          ) : (
                            <span>{ingredient}</span>
                          )}
                          {!isLast && ', '}
                        </span>
                      );
                    })}
                </p>
                {allergens.length > 0 && <p className="mt-2"><strong>Contiene:</strong> {capitalizedAllergens}.</p>}
            </div>
        );
    }
    
    // New object-based format
    return (
        <div className="space-y-2 text-sm">
            {Object.entries(ingredients as IngredientSource).map(([category, items]) => {
                // We handle 'Alérgenos' separately now.
                if (category.toLowerCase() === 'alérgenos') return null;
                
                let processedItems = items;
                // Highlight allergens within the ingredient string
                allergens.forEach(allergen => {
                    const regex = new RegExp(`(${allergen})`, 'gi');
                    processedItems = processedItems.replace(regex, `<strong class="font-semibold text-accent">$1</strong>`);
                });

                return (
                  <div key={category} className="flex">
                    <p className="font-semibold w-28 shrink-0">{category}:</p>
                    <p className="text-muted-foreground" dangerouslySetInnerHTML={{ __html: processedItems }}></p>
                  </div>
                )
            })}
             {allergens && allergens.length > 0 && (ingredients as IngredientSource)['Alérgenos'] && (
                <div className="flex pt-2">
                    <p className="font-semibold w-28 shrink-0">Alérgenos:</p>
                    <p className="text-muted-foreground">{(ingredients as IngredientSource)['Alérgenos']}.</p>
                </div>
            )}
        </div>
    );
}

const SectionAccordion = ({ title, children, defaultOpen = false }: { title: string, children: React.ReactNode, defaultOpen?: boolean }) => {
    if (!children) return null;
    return (
        <AccordionItem value={title} className="border-b-0">
            <Card className="border-blue-100">
                <CardContent className="p-0">
                    <AccordionTrigger className="p-4 text-base font-bold no-underline hover:no-underline" style={{ color: '#3852A1' }}>
                        {title}
                    </AccordionTrigger>
                    <AccordionContent className="p-4 pt-0 space-y-4">
                        {children}
                    </AccordionContent>
                </CardContent>
            </Card>
        </AccordionItem>
    )
}

export default async function FormulaDetailPage({ params, searchParams }: { params: { id: string }, searchParams: { filteredIds?: string } }) {
  let formula = formulas.find((f) => f.id === params.id);

  if (!formula) {
    notFound();
  }

  // Calculate per 100ml if it's missing for liquid formulas
  if (formula.presentation === 'Líquido' && !formula.nutritionalInfo.per100ml && formula.nutritionalInfo.perContainer) {
    const per100ml: Record<string, string> = {};
    const factor = 100 / formula.volume;
    for (const key in formula.nutritionalInfo.perContainer) {
      const value = formula.nutritionalInfo.perContainer[key];
      const numValue = parseFloat(value.replace(/,/g, '.'));
      if (!isNaN(numValue) && !key.toLowerCase().includes('osmol')) {
        per100ml[key] = (numValue * factor).toFixed(2);
      } else {
        per100ml[key] = value; // Keep original string if not a number
      }
    }
    // Re-create formula object to be mutable
    formula = {
        ...formula,
        nutritionalInfo: {
            ...formula.nutritionalInfo,
            per100ml: per100ml
        }
    };
  }


  const orderedIds = searchParams.filteredIds ? searchParams.filteredIds.split(',') : formulas.map(f => f.id);
  
  const currentIndex = orderedIds.findIndex((id) => id === params.id);
  const prevFormulaId = currentIndex > 0 ? orderedIds[currentIndex - 1] : null;
  const nextFormulaId = currentIndex < orderedIds.length - 1 ? orderedIds[currentIndex + 1] : null;

  const imagePlaceholder = PlaceHolderImages.find(img => img.id === formula.image);

  const navParams = new URLSearchParams();
  if (searchParams.filteredIds) {
      navParams.set('filteredIds', searchParams.filteredIds);
  }

  const primaryFeatureStrings = [
    'Nutrición completa',
    'Nutrición suplementaria',
    'Módulo de proteína',
    'Módulo lipídico',
    'Módulo de CHO',
    'Módulo especializado',
    'Inmunomoduladora',
    'Hipertónica', 
    'Isotónica', 
    'Hipotónica', 
    'Específica para DM e hiperglucemias',
    'Específica para Cáncer',
    'Específico para ERC Prediálisis',
    'Específico para ERC Diálisis',
    'Específica para Enfermedad Pulmonar',
    'Específica para enfermedad hepática'
  ];
  
  const isModule = formula.composition === 'Módulos';

  const primaryFeaturesUnordered = [
    ...formula.specialFeatures.filter(feat => primaryFeatureStrings.includes(feat)),
    (isModule ? null : formula.composition),
    formula.caloricDensity,
    formula.proteinContent,
  ].filter(Boolean);

  const order = [
    "Nutrición suplementaria",
    "Módulo de proteína",
    "Módulo lipídico",
    "Módulo de CHO",
    "Módulo especializado",
    "Polimérica",
    "Oligomérica",
    "Semielemental",
    "Hipercalórica", "Normocalórica", "Hipocalórica",
    "Hiperproteica", "Normoproteica", "Hipoproteica",
    "Hipertónica", "Isotónica", "Hipotónica",
    "Inmunomoduladora",
    "Específica para Cáncer",
    "Específica para DM e hiperglucemias",
    "Especifico para ERC Prediálisis",
    "Específico para ERC Diálisis",
    "Específica para Enfermedad Pulmonar",
    'Específica para enfermedad hepática'
  ];
  
  const primaryFeatures = primaryFeaturesUnordered.sort((a,b) => {
    let aIndex = order.indexOf(a!);
    let bIndex = order.indexOf(b!);
    if(a?.startsWith('Nutrición')) aIndex = -2; // Always first
    if(b?.startsWith('Nutrición')) bIndex = -2;

    if (aIndex === -1) aIndex = Infinity;
    if (bIndex === -1) bIndex = Infinity;

    return aIndex - bIndex;
  });

  const secondaryFeatures = formula.specialFeatures.filter(feat => !primaryFeatures.includes(feat));


  const sortedCaloricDistribution = formula.caloricDistribution 
    ? Object.entries(formula.caloricDistribution).sort(([, a], [, b]) => parseFloat(b) - parseFloat(a))
    : [];

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-primary/20 to-card-light">
      <div className="relative pt-8 pb-6">
        <div className="print-hidden group absolute top-4 left-4">
            <Button asChild variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-primary">
                <Link href="/formulas"><ArrowLeft className="text-primary group-hover:text-primary-foreground" /></Link>
            </Button>
        </div>
        <Link href="/formulas" className="flex items-center justify-center gap-2 font-bold tracking-tight text-lg mb-4">
          <Logo className="size-7 text-primary" />
          <span className="text-2xl">NutriFlow</span>
        </Link>
        <div className="flex justify-center items-center w-full px-2 gap-2">
            {prevFormulaId ? (
                <Button asChild variant="ghost" size="icon" className="group h-8 w-8 rounded-full hover:bg-primary">
                    <Link href={`/formulas/${prevFormulaId}?${navParams.toString()}`}><ChevronLeft className="text-primary group-hover:text-primary-foreground" /></Link>
                </Button>
            ) : <div className="w-8"/> /* Placeholder */}

            <div className="w-48">
                <Card className="rounded-3xl shadow-xl shadow-primary/20 bg-[conic-gradient(at_top,_var(--tw-gradient-stops))] from-blue-200/40 via-blue-100/30 to-background dark:from-blue-900/30 dark:via-blue-900/10 backdrop-blur-sm">
                    <CardContent className="flex flex-col items-center justify-center p-3 text-center aspect-square">
                        {imagePlaceholder && (
                            <Image
                                src={imagePlaceholder.imageUrl}
                                alt={`Imagen de ${formula.name}`}
                                width={140}
                                height={140}
                                data-ai-hint={imagePlaceholder.imageHint}
                                className="rounded-lg object-contain aspect-square"
                            />
                        )}
                    </CardContent>
                </Card>
            </div>
            
            {nextFormulaId ? (
                <Button asChild variant="ghost" size="icon" className="group h-8 w-8 rounded-full hover:bg-primary">
                    <Link href={`/formulas/${nextFormulaId}?${navParams.toString()}`}><ChevronRight className="text-primary group-hover:text-primary-foreground" /></Link>
                </Button>
            ) : <div className="w-8"/> /* Placeholder */}
        </div>
      </div>

      <div className="bg-background space-y-6 pt-6 pb-6 shadow-2xl rounded-t-[30px]">
        <div className="text-center px-4 sm:px-6">
            <h1 className="text-2xl font-bold">{formula.name}</h1>
            <p className="text-sm text-muted-foreground">{formula.brand}</p>
        </div>
        
        <div className="px-4 sm:px-6 space-y-4">
            <Accordion type="multiple" className="w-full space-y-4" defaultValue={['Características']}>

                <SectionAccordion title="Presentación">
                   <div className="text-muted-foreground text-sm whitespace-pre-line">{formula.presentationFull}</div>
                </SectionAccordion>

                {formula.price && (
                    <SectionAccordion title="Precio de mercado">
                        <p className="text-muted-foreground text-sm">{formula.price}</p>
                    </SectionAccordion>
                )}
                
                <SectionAccordion title="Características" defaultOpen>
                    <div className="flex flex-wrap items-baseline gap-2">
                         <span className="font-semibold">Fórmula:</span>
                        {primaryFeatures.map((feat, i) => (
                            <Badge key={i} variant="default" className="bg-primary/90 text-primary-foreground rounded-full">{feat}</Badge>
                        ))}
                        {secondaryFeatures.map((feat, i) => (
                           <Badge key={i} variant="outline" className="text-muted-foreground border-muted-foreground/50 rounded-full">{feat}</Badge>
                        ))}
                    </div>
                </SectionAccordion>

                {formula.density && (
                    <SectionAccordion title="Densidad calórica">
                        <p className="text-muted-foreground text-sm">{formula.density}</p>
                    </SectionAccordion>
                )}

                {formula.caloricDistribution && (
                  <SectionAccordion title="Distribución calórica">
                      <div className="space-y-2 text-sm">
                        {sortedCaloricDistribution.map(([key, value]) => (
                          <div key={key} className="flex">
                            <p className="font-semibold w-28 shrink-0">{key}:</p>
                            <p className="text-muted-foreground">{value}</p>
                          </div>
                        ))}
                      </div>
                  </SectionAccordion>
                )}

                {formula.macrosPerPortion && (
                  <SectionAccordion title="Macronutrientes por porción">
                      <div className="space-y-2 text-sm">
                        {Object.entries(formula.macrosPerPortion).map(([key, value]) => (
                          <div key={key} className="flex">
                            <p className="font-semibold w-28 shrink-0">{key}:</p>
                            <p className="text-muted-foreground">{value}</p>
                          </div>
                        ))}
                      </div>
                  </SectionAccordion>
                )}
                
                <SectionAccordion title="Tabla Nutricional">
                    <NutritionTable nutritionalInfo={formula.nutritionalInfo} />
                </SectionAccordion>
                
                {formula.osmolarity && (
                    <SectionAccordion title="Osmolaridad">
                        <p className="text-muted-foreground text-sm">{formula.osmolarity} mOsm/L</p>
                    </SectionAccordion>
                )}

                <SectionAccordion title="Ingredientes">
                    <IngredientsList ingredients={formula.ingredients} allergens={formula.allergens} />
                </SectionAccordion>

                {formula.preparation && (
                  <SectionAccordion title="Preparación">
                      <div className="text-muted-foreground text-sm whitespace-pre-line">{formula.preparation}</div>
                  </SectionAccordion>
                )}

            </Accordion>
            
            <Card className="border-blue-100">
                <CardContent className="space-y-4 p-4">
                    <h3 className="font-bold text-base" style={{ color: '#3852A1' }}>Notas</h3>
                    <Textarea placeholder="Añada aquí sus notas personales sobre esta fórmula..." />
                    <div className="flex justify-end">
                      <Button size="icon" className="rounded-full">
                          <Save className="h-4 w-4" />
                      </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
