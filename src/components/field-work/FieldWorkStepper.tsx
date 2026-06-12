"use client";

interface FieldWorkStepperProps {
  steps: { id: string; label: string }[];
  currentIndex: number;
}

export function FieldWorkStepper({ steps, currentIndex }: FieldWorkStepperProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs font-medium text-muted">
        <span>
          Step {currentIndex + 1} of {steps.length}
        </span>
        <span>{Math.round(((currentIndex + 1) / steps.length) * 100)}%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-surface-hover">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / steps.length) * 100}%` }}
        />
      </div>
      <p className="text-sm font-semibold text-foreground">{steps[currentIndex]?.label}</p>
    </div>
  );
}
