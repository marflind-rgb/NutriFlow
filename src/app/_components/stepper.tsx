'use client';

import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface Step {
  id: string;
  name: string;
}

interface StepperProps {
  steps: Step[];
  currentStep: number;
}

export function Stepper({ steps, currentStep }: StepperProps) {
  return (
    <div className="flex items-center w-full">
      {steps.map((step, index) => {
        const isCompleted = index < currentStep;
        const isActive = index === currentStep;

        return (
          <div key={step.id} className="flex items-center w-full">
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'flex items-center justify-center size-8 rounded-full transition-colors',
                  isCompleted ? 'bg-secondary text-secondary-foreground' : '',
                  isActive ? 'bg-primary text-primary-foreground' : '',
                  !isCompleted && !isActive ? 'bg-muted text-muted-foreground' : ''
                )}
              >
                {isCompleted ? <Check className="size-5" /> : <span className="font-bold">{step.id}</span>}
              </div>
              <p
                className={cn(
                  'mt-2 text-xs text-center text-muted-foreground transition-colors',
                  isActive && 'font-bold text-primary'
                )}
              >
                {step.name}
              </p>
            </div>
            {index < steps.length - 1 && (
              <div className="flex-1 h-0.5 bg-border -mx-2" />
            )}
          </div>
        );
      })}
    </div>
  );
}

    