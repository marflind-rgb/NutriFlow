'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { FormulaCard } from './formula-card';
import type { Formula } from '@/lib/definitions';
import { AnimatePresence, motion } from 'framer-motion';

const ITEMS_PER_PAGE = 8;

interface FormulaListProps {
  formulas: Formula[];
  selectedToCompare: Set<string>;
  onCompareToggle: (formulaId: string, isSelected: boolean) => void;
  hasActiveFilters: boolean;
  savedFormulas: Record<string, string[]>;
  onSaveToggle: (formulaId: string) => void;
}

export function FormulaList({ formulas, selectedToCompare, onCompareToggle, hasActiveFilters, savedFormulas, onSaveToggle }: FormulaListProps) {
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);
  const observer = useRef<IntersectionObserver | null>(null);

  const lastElementRef = useCallback((node: HTMLDivElement) => {
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && visibleCount < formulas.length) {
        setVisibleCount(prev => prev + ITEMS_PER_PAGE);
      }
    });
    if (node) observer.current.observe(node);
  }, [visibleCount, formulas.length]);
  
  // Reset visible count when formulas change
  useEffect(() => {
    setVisibleCount(ITEMS_PER_PAGE);
  }, [formulas]);

  const isFormulaSaved = (formulaId: string) => {
    return Object.values(savedFormulas).some(collection => collection.includes(formulaId));
  }

  const visibleFormulas = formulas.slice(0, visibleCount);

  if (formulas.length === 0) {
    return <div className="text-center text-muted-foreground py-10">No se encontraron fórmulas con los criterios seleccionados.</div>
  }

  return (
    <div className="space-y-4">
       <AnimatePresence>
        {visibleFormulas.map((formula, index) => {
          const isLast = index === visibleFormulas.length - 1;
          const isDisabled = selectedToCompare.size >= 4 && !selectedToCompare.has(formula.id);
          return (
             <motion.div
              key={formula.id}
              ref={isLast ? lastElementRef : null}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <FormulaCard
                formula={formula}
                allFormulasInOrder={formulas}
                isSelectedForCompare={selectedToCompare.has(formula.id)}
                onCompareToggle={onCompareToggle}
                isDisabled={isDisabled}
                hasActiveFilters={hasActiveFilters}
                isSaved={isFormulaSaved(formula.id)}
                onSaveToggle={onSaveToggle}
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
      {visibleCount < formulas.length && (
        <div className="text-center text-muted-foreground py-4">Cargando más fórmulas...</div>
      )}
    </div>
  );
}
