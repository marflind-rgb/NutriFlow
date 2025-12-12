'use client';
import { useState, useMemo } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { RotateCcw } from 'lucide-react';

export default function QuickCalculatorClient() {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [energyKcalKg, setEnergyKcalKg] = useState('');
  const [proteinGKg, setProteinGKg] = useState('');
  const [carbsPercent, setCarbsPercent] = useState('');
  
  const numWeight = parseFloat(weight) || 0;
  const numHeight = parseFloat(height) || 0;
  const numEnergyKcalKg = parseFloat(energyKcalKg) || 0;
  const numProteinGKg = parseFloat(proteinGKg) || 0;
  const numCarbsPercent = parseFloat(carbsPercent) || 0;

  const imc = useMemo(() => {
    if (numWeight > 0 && numHeight > 0) {
      return (numWeight / ((numHeight / 100) ** 2)).toFixed(2);
    }
    return '0.00';
  }, [numWeight, numHeight]);

  const results = useMemo(() => {
    if (numWeight <= 0) return null;

    const totalEnergy = numWeight * numEnergyKcalKg;
    const totalProteinG = numWeight * numProteinGKg;
    
    const proteinKcal = totalProteinG * 4;
    const proteinPercent = totalEnergy > 0 ? (proteinKcal / totalEnergy) * 100 : 0;
    
    const carbsKcal = totalEnergy * (numCarbsPercent / 100);
    const carbsG = carbsKcal / 4;
    
    const fatPercent = 100 - proteinPercent - numCarbsPercent;
    const fatKcal = totalEnergy * (fatPercent / 100);
    const fatG = fatKcal / 9;

    const totalMacroPercent = proteinPercent + numCarbsPercent + (fatPercent > 0 ? fatPercent : 0);

    return { totalEnergy, totalProteinG, proteinPercent, carbsG, fatG, fatPercent, totalMacroPercent };
  }, [numWeight, numEnergyKcalKg, numProteinGKg, numCarbsPercent]);

  const handleReset = () => {
    setWeight('');
    setHeight('');
    setEnergyKcalKg('');
    setProteinGKg('');
    setCarbsPercent('');
  };

  return (
    <div className="space-y-6 pt-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
            <Label htmlFor="weight">Peso (kg)</Label>
            <Input id="weight" type="number" placeholder="70" value={weight} onChange={(e) => setWeight(e.target.value)} />
        </div>
        <div className="space-y-2">
            <Label htmlFor="height">Talla (cm)</Label>
            <Input id="height" type="number" placeholder="175" value={height} onChange={(e) => setHeight(e.target.value)} />
        </div>
        <div className="space-y-2">
            <Label htmlFor="energy">Energía (kcal/kg)</Label>
            <Input id="energy" type="number" placeholder="25" value={energyKcalKg} onChange={(e) => setEnergyKcalKg(e.target.value)} />
        </div>
        <div className="space-y-2">
            <Label htmlFor="protein">Proteína (g/kg)</Label>
            <Input id="protein" type="number" placeholder="1.2" value={proteinGKg} onChange={(e) => setProteinGKg(e.target.value)} />
        </div>
        <div className="space-y-2">
            <Label htmlFor="carbs">Carbohidratos (%)</Label>
            <Input id="carbs" type="number" placeholder="50" value={carbsPercent} onChange={(e) => setCarbsPercent(e.target.value)} />
        </div>
      </div>

      {results && (
        <Card className="overflow-hidden">
            <CardHeader><CardTitle>Resultados</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
                <p><strong>IMC:</strong> {imc} kg/m²</p>
                <p><strong>Energía Total:</strong> {results.totalEnergy.toFixed(0)} kcal</p>
                <div className="border-t pt-2 mt-2">
                    <p><strong>Proteína:</strong> {results.totalProteinG.toFixed(1)} g ({results.proteinPercent.toFixed(1)}%)</p>
                    <p><strong>Carbohidratos:</strong> {results.carbsG.toFixed(1)} g ({numCarbsPercent}%)</p>
                    <p><strong>Grasas:</strong> {results.fatG.toFixed(1)} g ({results.fatPercent > 0 ? results.fatPercent.toFixed(1) : 0}%)</p>
                </div>
            </CardContent>
            <CardFooter className={cn("p-0 transition-colors", results.totalMacroPercent >= 95 && results.totalMacroPercent <= 105 && "bg-blue-100/60 dark:bg-blue-900/30")}>
                <p className="font-bold w-full text-center text-accent py-3">VCT %: {results.totalMacroPercent.toFixed(1)}%</p>
            </CardFooter>
        </Card>
      )}

      <div className="text-center pt-4">
        <Button onClick={handleReset} variant="outline" className="rounded-full">
          <RotateCcw className="mr-2 h-4 w-4"/>
          Limpiar
        </Button>
      </div>
    </div>
  );
}
