'use client';
import { useState, useMemo, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Filter, GitCommitHorizontal, Search, X, ArrowLeft, Library, FolderOpen } from 'lucide-react';
import { FormulaFilters } from './formula-filters';
import { FormulaList } from './formula-list';
import { formulas } from '@/lib/data';
import type { Formula, Filters } from '@/lib/definitions';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { Logo } from '@/components/icons/logo';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';


function ComparisonSheet({ selectedFormulas }: { selectedFormulas: Formula[] }) {
  const [highlight, setHighlight] = useState(false);

  const comparisonData = useMemo(() => {
    if (selectedFormulas.length === 0) return [];
    
    const fields: { key: keyof Formula | string; label: string; unit?: string, isMacro?: boolean }[] = [
      { key: 'volume', label: 'Volumen', unit: 'mL' },
      { key: 'energy', label: 'Densidad Calórica', unit: 'kcal/ml' },
      { key: 'Energía (kcal)', label: 'Energía', unit: 'kcal' },
      { key: 'carbohydrates', label: 'Carbs', unit: 'g', isMacro: true },
      { key: 'protein', label: 'Proteína', unit: 'g', isMacro: true },
      { key: 'Grasas (g)', label: 'Grasas', unit: 'g', isMacro: true },
      { key: 'Fibra (g)', label: 'Fibra', unit: 'g' },
      { key: 'Sodio (mg)', label: 'Sodio', unit: 'mg' },
      { key: 'osmolarity', label: 'Osmolaridad', unit: 'mOsm/L' },
    ];

    return fields.map(field => {
      const values = selectedFormulas.map(f => {
        let value: any;
        const info = f.nutritionalInfo.perContainer || f.nutritionalInfo.per100ml || {};
        
        let totalEnergyPerContainer = 0;
        if(f.nutritionalInfo.perContainer && f.nutritionalInfo.perContainer['Energía (kcal)']) {
          totalEnergyPerContainer = parseFloat(f.nutritionalInfo.perContainer['Energía (kcal)'].replace(/,/g, '.'));
        } else if (f.volume && f.energy) {
          totalEnergyPerContainer = f.volume * f.energy;
        }

        switch (field.key) {
          case 'volume':
            value = f.volume;
            break;
          case 'energy':
            value = f.energy;
            break;
          case 'osmolarity':
            value = f.osmolarity;
            break;
          case 'Energía (kcal)':
            value = totalEnergyPerContainer.toFixed(0);
            break;
          case 'carbohydrates': {
            const carbsG = parseFloat(info['Carbs (g)']?.replace(/,/g, '.') || (f.volume * (f.carbohydrates || 0) / 100).toFixed(1));
            value = `${carbsG.toFixed(1)}`;
            if (field.isMacro && totalEnergyPerContainer > 0) {
                const percentage = (carbsG * 4 / totalEnergyPerContainer) * 100;
                value += ` [${percentage.toFixed(0)}%]`;
            }
            break;
          }
          case 'protein': {
            const proteinG = parseFloat(info['Proteínas (g)']?.replace(/,/g, '.') || (f.volume * (f.protein || 0) / 100).toFixed(1));
            value = `${proteinG.toFixed(1)}`;
            if (field.isMacro && totalEnergyPerContainer > 0) {
                const percentage = (proteinG * 4 / totalEnergyPerContainer) * 100;
                value += ` [${percentage.toFixed(0)}%]`;
            }
            break;
          }
          case 'Grasas (g)': {
            const fatG = parseFloat(info['Grasas (g)']?.replace(/,/g, '.') || '0');
             value = `${fatG.toFixed(1)}`;
            if (field.isMacro && totalEnergyPerContainer > 0) {
                const percentage = (fatG * 9 / totalEnergyPerContainer) * 100;
                value += ` [${percentage.toFixed(0)}%]`;
            }
            break;
          }
          default:
             value = info[field.key as string];
        }
        
        return String(value || 'N/A').replace('undefined', 'N/A');
      });

      const allSame = values.every(v => v === values[0]);
      
      return { field: field.label, values, allSame };
    }).filter(row => row.values.some(v => v !== 'N/A' && v !== '0.0'));
  }, [selectedFormulas]);
    
  return (
    <div className="h-full flex flex-col">
        <DialogHeader className="p-6 pb-4">
            <DialogTitle>Tabla Comparativa</DialogTitle>
            <div className="flex items-center space-x-1 pt-2">
                <Switch
                  id="highlight-diff"
                  checked={highlight}
                  onCheckedChange={setHighlight}
                  className="data-[state=checked]:bg-primary"
                  style={{ transform: 'scale(0.8)' }}
                />
                <Label htmlFor="highlight-diff" className="text-sm font-normal">
                  Resaltar Diferencias
                </Label>
            </div>
        </DialogHeader>
        <div className="flex-1 overflow-hidden px-6 pb-6">
            <ScrollArea className="w-full h-full">
                <Table className="min-w-full border-collapse">
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[150px] sticky left-0 bg-background z-10 shadow-sm">Parámetro</TableHead>
                            {selectedFormulas.map(f => (
                                <TableHead key={f.id} className="text-center min-w-[150px]">
                                    <div className="flex flex-col items-center gap-1">
                                        <p className="font-bold">{f.name}</p>
                                        <p className="text-xs text-muted-foreground">{f.brand}</p>
                                    </div>
                                </TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {comparisonData.map(row => (
                            <TableRow key={String(row.field)} className={cn(highlight && row.allSame && "text-muted-foreground/60")}>
                                <TableCell className={cn("font-semibold sticky left-0 bg-background z-10 shadow-sm")}>{row.field}</TableCell>
                                {row.values.map((value, index) => (
                                    <TableCell key={index} className={cn("text-center", highlight && !row.allSame && "bg-primary/10 text-primary font-bold")}>
                                        {value}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        </div>
    </div>
  );
}

function SaveToCollectionDialog({
  isOpen,
  onOpenChange,
  onSave,
  collections,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onSave: (collectionName: string) => void;
  collections: string[];
}) {
  const [selectedCollection, setSelectedCollection] = useState('');
  const [newCollectionName, setNewCollectionName] = useState('');

  const handleSave = () => {
    const collectionToSave = newCollectionName.trim() || selectedCollection;
    if (collectionToSave) {
      onSave(collectionToSave);
      setNewCollectionName('');
      onOpenChange(false);
    }
  };
  
  const handleRadioChange = (value: string) => {
    setSelectedCollection(value);
    setNewCollectionName('');
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Guardar en Colección</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <Input
            placeholder="Nueva colección..."
            value={newCollectionName}
            onChange={(e) => {
              setNewCollectionName(e.target.value);
              setSelectedCollection('');
            }}
          />
          {collections.length > 0 && (
            <RadioGroup value={selectedCollection} onValueChange={handleRadioChange}>
              <ScrollArea className="h-32">
                <div className="space-y-2">
                    {collections.map((collection) => (
                    <div key={collection} className="flex items-center space-x-2">
                        <RadioGroupItem value={collection} id={collection} />
                        <Label htmlFor={collection} className="font-normal">{collection}</Label>
                    </div>
                    ))}
                </div>
              </ScrollArea>
            </RadioGroup>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
          <Button onClick={handleSave}>Guardar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CollectionsDialog({
  isOpen,
  onOpenChange,
  savedFormulas,
}: {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  savedFormulas: Record<string, string[]>;
}) {
  const collections = Object.keys(savedFormulas);

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mis Colecciones</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          {collections.length > 0 ? (
            <ScrollArea className="max-h-80">
              <div className="space-y-3">
                {collections.map((collection) => (
                  <Card key={collection} className="cursor-pointer hover:bg-muted">
                    <CardContent className="p-4 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <FolderOpen className="text-primary" />
                        <p className="font-semibold">{collection}</p>
                      </div>
                      <Badge variant="secondary">{savedFormulas[collection].length} fórmulas</Badge>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          ) : (
            <p className="text-muted-foreground text-center py-4">
              Aún no tienes colecciones guardadas.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}


export default function FormulaSearchPage() {
  const [isFilterPanelOpen, setFilterPanelOpen] = useState(false);
  const [isCompareSheetOpen, setCompareSheetOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);
  const [filters, setFilters] = useState<Filters>({
    composition: [],
    modules: [],
    specialConditions: [],
    caloricDensity: [],
    proteinContent: [],
    presentation: [],
    osmolarity: [],
    other: [],
  });
  const [selectedToCompare, setSelectedToCompare] = useState<Set<string>>(new Set());

  // State for "Save to Collection" feature
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [isCollectionsDialogOpen, setIsCollectionsDialogOpen] = useState(false);
  const [formulaToSave, setFormulaToSave] = useState<string | null>(null);
  const [savedFormulas, setSavedFormulas] = useState<Record<string, string[]>>({
    "Formulas disponible en el Hospital...": [],
    "Mi vademecum": [],
  });

  const handleSaveToggle = (formulaId: string) => {
    // Check if the formula is already saved. If so, maybe we want to allow removing it.
    // For now, opening the dialog to add/move it is fine.
    setFormulaToSave(formulaId);
    setIsSaveDialogOpen(true);
  };

  const handleSaveFormula = (collectionName: string) => {
    if (!formulaToSave) return;
    
    setSavedFormulas(prev => {
        const newCollections = { ...prev };
        
        // Ensure the new collection exists if it doesn't
        if (!newCollections[collectionName]) {
            newCollections[collectionName] = [];
        }

        // Remove formula from any collection it might already be in
        Object.keys(newCollections).forEach(key => {
            newCollections[key] = newCollections[key].filter(id => id !== formulaToSave);
        });

        // Add formula to the new or selected collection
        newCollections[collectionName].push(formulaToSave);
        
        return newCollections;
    });
  };


  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [searchTerm]);

  const filteredFormulas = useMemo(() => {
    let initialFilter = formulas.filter((formula) => {
      const searchMatch =
        formula.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
        formula.brand.toLowerCase().includes(debouncedSearchTerm.toLowerCase());

      const filterMatch = Object.entries(filters).every(([key, values]) => {
        if (values.length === 0) return true;
        
        if (key === 'presentation') {
            return values.some(v => {
                if (v === 'Cerrado') return formula.administrationSystem === 'Cerrado';
                if (v === 'Abierto-Líquido') return formula.administrationSystem === 'Abierto' && formula.presentation === 'Líquido';
                if (v === 'Abierto-Polvo') return formula.administrationSystem === 'Abierto' && formula.presentation === 'En polvo';
                return false;
            });
        }
        
        if (key === 'modules' || key === 'osmolarity' || key === 'other') {
            return values.some(v => formula.specialFeatures.includes(v));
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

    // Custom sorting logic
    return initialFilter.sort((a, b) => {
        const getSystemRank = (f: Formula) => {
            if (f.administrationSystem === 'Abierto' && f.presentation === 'Líquido') return 1;
            if (f.administrationSystem === 'Abierto' && f.presentation === 'En polvo') return 2;
            if (f.administrationSystem === 'Cerrado') return 3;
            return 99; 
        };

        const getCompositionRank = (f: Formula) => {
            if (f.composition === 'Módulos') return 10;
            if (f.composition === 'Polimérica') return 1;
            if (f.composition === 'Semielemental') return 2;
            if (f.composition === 'Oligomérica') return 3;
            return 9; 
        };
        
        const getOligomericRank = (f: Formula) => {
            if (f.id === '37') return 1; // Inmunex
            if (f.id === '47') return 2; // Enterex IMX
            if (f.id === '38') return 3; // Enterex® Hepatic
            if (f.id === '41') return 4; // Survimed® OPD Drink
            if (f.id === '44') return 5; // Survimed® OPD
            return 99;
        }

        const getModuleRank = (f: Formula) => {
            if(f.specialFeatures.includes('Módulo proteico')) return 1;
            if(f.specialFeatures.includes('Módulo lipídico')) return 2;
            if(f.specialFeatures.includes('Módulo de CHO')) return 3;
            if(f.specialFeatures.includes('Módulo especializado')) return 4;
            return 99;
        }

        const getCaloricRank = (f: Formula) => {
            if (f.caloricDensity === 'Hipercalórica') return 1;
            if (f.caloricDensity === 'Normocalórica') return 2;
            if (f.caloricDensity === 'Hipocalórica') return 3;
            return 99;
        };

        const getProteinRank = (f: Formula) => {
            if (f.proteinContent === 'Hiperproteica') return 1;
            if (f.proteinContent === 'Normoproteica') return 2;
            if (f.proteinContent === 'Hipoproteica') return 3;
            return 99;
        };

        const getClosedSystemRank = (f: Formula) => {
            if (f.id === '44') return 1; // Survimed® OPD (bag)
            if (f.id === '40') return 2; // Diben
            if (f.id === '42') return 3; // Fresubin® HP Energy
            if (f.id === '45') return 4; // ENbrace® Standar
            if (f.id === '43') return 5; // ENbrace® Energy HP
            if (f.id === '46') return 6; // ENbrace® D
            return 99;
        };
        
        // Primary Rank: Composition
        const compRankA = getCompositionRank(a);
        const compRankB = getCompositionRank(b);
        if (compRankA !== compRankB) return compRankA - compRankB;

        // If both are modules, sort by module type
        if (compRankA === 10) { // 'Módulos'
            const moduleRankA = getModuleRank(a);
            const moduleRankB = getModuleRank(b);
            if (moduleRankA !== moduleRankB) return moduleRankA - moduleRankB;
        }

        // Secondary Rank: System
        const systemRankA = getSystemRank(a);
        const systemRankB = getSystemRank(b);
        if (systemRankA !== systemRankB) return systemRankA - systemRankB;
        
        // Tertiary Ranks: Custom ranks within compositions
        if (a.composition === 'Oligomérica' || a.composition === 'Semielemental') {
            const oligoRankA = getOligomericRank(a);
            const oligoRankB = getOligomericRank(b);
            if (oligoRankA !== oligoRankB) return oligoRankA - oligoRankB;
        }

        // Rank 4: Inside Polimericas
        if (a.composition === 'Polimérica') {
            const caloricRankA = getCaloricRank(a);
            const caloricRankB = getCaloricRank(b);
            if (caloricRankA !== caloricRankB) return caloricRankA - caloricRankB;

            const proteinRankA = getProteinRank(a);
            const proteinRankB = getProteinRank(b);
            if (proteinRankA !== proteinRankB) return proteinRankA - proteinRankB;
        }

        // Rank 5: Inside Cerrado system
        if (systemRankA === 3) {
            const customRankA = getClosedSystemRank(a);
            const customRankB = getClosedSystemRank(b);
            if (customRankA !== customRankB) return customRankA - customRankB;
        }
        
        // Fallback: alphabetical
        return a.name.localeCompare(b.name);
    });

  }, [debouncedSearchTerm, filters]);

  const selectedFormulasForCompare = useMemo(() => {
    return Array.from(selectedToCompare).map(id => formulas.find(f => f.id === id)).filter(Boolean) as Formula[];
  }, [selectedToCompare]);

  const handleCompareToggle = (formulaId: string, isSelected: boolean) => {
    setSelectedToCompare(prev => {
      const newSet = new Set(prev);
      if (isSelected) {
        if (newSet.size < 4) {
          newSet.add(formulaId);
        }
      } else {
        newSet.delete(formulaId);
      }
      return newSet;
    });
  };

  const hasActiveFilters = useMemo(() => {
    return Object.values(filters).some(arr => arr.length > 0) || debouncedSearchTerm.length > 0;
  }, [filters, debouncedSearchTerm]);

  return (
    <div className="space-y-6 p-4 sm:p-6 pb-24">
      <div className="flex justify-between items-center w-full">
        <div className="print-hidden group">
          <Button asChild variant="ghost" size="icon" className="h-8 w-8 rounded-full hover:bg-primary">
              <Link href="/"><ArrowLeft className="text-primary group-hover:text-primary-foreground" /></Link>
          </Button>
        </div>

         <div className="flex items-center gap-2">
              <Button asChild variant="ghost" size="icon" className="group rounded-full h-10 w-10 drop-shadow-md hover:bg-primary" onClick={() => setIsCollectionsDialogOpen(true)}>
                  <div style={{cursor: 'pointer'}}>
                      <FolderOpen className="size-7 text-primary group-hover:text-primary-foreground" />
                      <span className="sr-only">Abrir colecciones guardadas</span>
                  </div>
              </Button>
          </div>
      </div>


      <div className="flex flex-col items-center justify-center pt-2 pb-8 space-y-2">
        <Link href="/formulas" className="flex items-center gap-2 font-bold tracking-tight text-lg font-headline">
          <Logo className="size-7 text-primary" />
          <span className="text-2xl">NutriFlow</span>
        </Link>
      </div>

      <div className="flex justify-center items-center gap-3">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground z-10 h-5 w-5" />
          <Input
            placeholder="Empieza tu busqueda"
            className="w-full rounded-full shadow-lg hover:shadow-xl transition-shadow h-10 pl-12 text-base hover:ring-2 hover:ring-primary/50 focus-visible:ring-primary/50"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button 
          variant="outline" 
          size="icon"
          onClick={() => setFilterPanelOpen(true)}
          className="group rounded-full h-10 w-10 bg-background shadow-lg hover:shadow-xl transition-shadow flex-shrink-0 hover:ring-2 hover:ring-primary/50 hover:bg-primary"
        >
          <Filter className="text-primary group-hover:text-primary-foreground"/>
        </Button>
      </div>

      <FormulaFilters
        isOpen={isFilterPanelOpen}
        onOpenChange={setFilterPanelOpen}
        filters={filters}
        onFiltersChange={setFilters}
      />

      <FormulaList 
        formulas={filteredFormulas}
        selectedToCompare={selectedToCompare}
        onCompareToggle={handleCompareToggle}
        hasActiveFilters={hasActiveFilters}
        savedFormulas={savedFormulas}
        onSaveToggle={handleSaveToggle}
      />
      
      <SaveToCollectionDialog
        isOpen={isSaveDialogOpen}
        onOpenChange={setIsSaveDialogOpen}
        onSave={handleSaveFormula}
        collections={Object.keys(savedFormulas)}
      />

      <CollectionsDialog 
        isOpen={isCollectionsDialogOpen}
        onOpenChange={setIsCollectionsDialogOpen}
        savedFormulas={savedFormulas}
      />

      <AnimatePresence>
        {selectedToCompare.size > 0 && (
          <motion.div
            className="fixed bottom-6 left-0 right-0 z-20 flex justify-center"
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            <Dialog open={isCompareSheetOpen} onOpenChange={setCompareSheetOpen}>
              <DialogTrigger asChild>
                <Button size="default" className="rounded-full shadow-2xl shadow-primary/20" variant="default">
                  <GitCommitHorizontal className="mr-2 h-4 w-4 rotate-90" />
                  Comparar ({selectedToCompare.size}/4)
                </Button>
              </DialogTrigger>
              <DialogContent className="w-[95vw] max-w-[95vw] h-[90vh] flex flex-col p-0 rounded-2xl">
                <ComparisonSheet selectedFormulas={selectedFormulasForCompare} />
              </DialogContent>
            </Dialog>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
