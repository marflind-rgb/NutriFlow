'use client';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import type { Formula } from '@/lib/definitions';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Check, Bookmark } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';


interface FormulaCardProps {
  formula: Formula;
  allFormulasInOrder: Formula[];
  isSelectedForCompare: boolean;
  onCompareToggle: (formulaId: string, isSelected: boolean) => void;
  isDisabled: boolean;
  hasActiveFilters: boolean;
  isSaved: boolean;
  onSaveToggle: (formulaId: string) => void;
}

export function FormulaCard({ formula, allFormulasInOrder, isSelectedForCompare, onCompareToggle, isDisabled, hasActiveFilters, isSaved, onSaveToggle }: FormulaCardProps) {
  
  const detailUrl = new URLSearchParams();
  const formulaIdsInOrder = allFormulasInOrder.map(f => f.id);
  detailUrl.set('filteredIds', formulaIdsInOrder.join(','));


  const moduleFeature = formula.specialFeatures.find(f => f.includes('Módulo'));
  const isModule = !!moduleFeature;

  const imagePlaceholder = PlaceHolderImages.find(img => img.id === formula.image);


  return (
    <Card className={cn(
      "shadow-lg hover:shadow-xl transition-shadow hover:ring-2 hover:ring-primary/50 rounded-xl",
      isSelectedForCompare && "border-primary ring-2 ring-primary"
    )}>
      <div className="relative">
        <div className="absolute top-2 right-2 z-10 flex flex-col items-center gap-2">
            <Checkbox
              id={`compare-${formula.id}`}
              checked={isSelectedForCompare}
              onCheckedChange={(checked) => onCompareToggle(formula.id, !!checked)}
              className="size-4 rounded-full border-muted-foreground/50 bg-background/50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
              aria-label={`Seleccionar ${formula.name} para comparar`}
              disabled={isDisabled && !isSelectedForCompare}
            >
                <Check className="size-3"/>
            </Checkbox>
            <button
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); onSaveToggle(formula.id); }}
                className={cn(
                    "flex items-center justify-center size-6 rounded-full transition-colors bg-background/50 hover:bg-muted"
                )}
                aria-label={`Guardar ${formula.name} en una colección`}
            >
                <Bookmark className={cn("size-4", isSaved ? "fill-current text-primary" : "fill-none text-muted-foreground/50")} />
            </button>
        </div>
        <Link href={`/formulas/${formula.id}?${detailUrl.toString()}`} className="block p-4">
            <div className="flex items-center gap-4">
                {imagePlaceholder && (
                    <div className="flex-shrink-0">
                        <Image
                            src={imagePlaceholder.imageUrl}
                            alt={`Imagen de ${formula.name}`}
                            width={64}
                            height={64}
                            data-ai-hint={imagePlaceholder.imageHint}
                            className="rounded-lg object-contain aspect-square bg-white"
                        />
                    </div>
                )}
                <div className="flex-1 space-y-2">
                    <div>
                        <p className="font-bold text-lg leading-tight">{formula.name}</p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                        {isModule && moduleFeature ? (
                          <Badge variant="secondary" className="bg-primary/10 text-primary py-0 px-1.5 text-[10px]">{moduleFeature}</Badge>
                        ) : (
                          <>
                            {formula.composition && <Badge variant="secondary" className="bg-primary/10 text-primary py-0 px-1.5 text-[10px]">{formula.composition}</Badge>}
                            <Badge variant="secondary" className="bg-primary/10 text-primary py-0 px-1.5 text-[10px]">{formula.caloricDensity}</Badge>
                            {formula.proteinContent && <Badge variant="secondary" className="bg-primary/10 text-primary py-0 px-1.5 text-[10px]">{formula.proteinContent}</Badge>}
                          </>
                        )}
                    </div>
                </div>
            </div>
        </Link>
      </div>
    </Card>
  );
}
