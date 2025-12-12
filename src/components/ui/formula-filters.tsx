'use client';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { filterOptions } from '@/lib/data';
import type { Filters, FilterCategory } from '@/lib/definitions';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

interface FormulaFiltersProps {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  isDialog?: boolean;
  collections?: string[];
  excludeCategories?: FilterCategory[];
}

const filterLabels: { [key: string]: string } = {
    collection: 'Colección',
    presentation: 'Sistema',
    aporteDeNutrientes: 'Aporte de Nutrientes',
    composition: 'Composición',
    caloricDensity: 'Densidad Calórica',
    proteinContent: 'Aporte Proteico',
    osmolarity: 'Osmolaridad',
    modules: 'Módulos',
    specialConditions: 'Fórmulas especiales',
    other: 'Otros',
};


export function FormulaFilters({ isOpen, onOpenChange, filters, onFiltersChange, isDialog = false, collections = [], excludeCategories = [] }: FormulaFiltersProps) {

  const handleCheckboxChange = (category: FilterCategory, value: string, checked: boolean) => {
    const currentValues = filters[category] || [];
    const newValues = checked
      ? [...currentValues, value]
      : currentValues.filter((v) => v !== value);
    onFiltersChange({ ...filters, [category]: newValues });
  };
  
  const handleRadioChange = (category: FilterCategory, value: string) => {
    onFiltersChange({ ...filters, [category]: value });
  };

  const clearFilters = () => {
    const cleared: any = {};
    Object.keys(filters).forEach(key => {
        if(key === 'collection') {
            cleared[key] = 'General';
        } else {
            cleared[key] = [];
        }
    })
    onFiltersChange(cleared);
  };

  const content = (
      <Accordion type="multiple" defaultValue={Object.keys(filterLabels)} className="w-full">
        {Object.entries(filterLabels).map(([key, label]) => {
            if (excludeCategories.includes(key as FilterCategory)) {
                return null;
            }
            if (key === 'collection' && isDialog) {
                return (
                    <AccordionItem value={key} key={key}>
                        <AccordionTrigger className="text-secondary-foreground" style={{ color: '#4F58A8' }}>{label}</AccordionTrigger>
                        <AccordionContent>
                           <RadioGroup 
                                value={filters.collection}
                                onValueChange={(value) => handleRadioChange(key as FilterCategory, value)}
                            >
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="General" id="General"/>
                                    <Label htmlFor="General" className="font-normal">General</Label>
                                </div>
                                {collections.map(collection => (
                                    <div key={collection} className="flex items-center space-x-2">
                                        <RadioGroupItem value={collection} id={collection}/>
                                        <Label htmlFor={collection} className="font-normal">{collection}</Label>
                                    </div>
                                ))}
                            </RadioGroup>
                        </AccordionContent>
                    </AccordionItem>
                )
            }
            
            if (key === 'collection' && !isDialog) return null;

            return (
              <AccordionItem value={key} key={key}>
                <AccordionTrigger className="text-secondary-foreground" style={{ color: '#4F58A8' }}>{label}</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-2">
                    {filterOptions[key as FilterCategory]?.map((option) => (
                      <div key={option} className="flex items-center space-x-2">
                        <Checkbox
                          id={`${key}-${option}`}
                          checked={Array.isArray(filters[key as FilterCategory]) && (filters[key as FilterCategory] as string[]).includes(option)}
                          onCheckedChange={(checked) => handleCheckboxChange(key as FilterCategory, option, !!checked)}
                          className="rounded-full"
                        />
                        <Label htmlFor={`${key}-${option}`} className="font-normal">
                          {option}
                        </Label>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            )
        })}
      </Accordion>
  );

  if (isDialog) {
    return content;
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md flex flex-col">
        <SheetHeader>
          <SheetTitle>Filtros Avanzados</SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-1 -mx-6 px-6">
          {content}
        </ScrollArea>
        <div className="pt-4 border-t">
          <Button variant="outline" onClick={clearFilters} className="w-full rounded-full">Limpiar Filtros</Button>
          <Button onClick={() => onOpenChange?.(false)} className="w-full rounded-full mt-2">Aplicar</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
