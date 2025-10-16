import { User, Building2, Camera, CheckCircle } from "lucide-react";

interface StepTabsProps {
  currentStep: number;
  onStepClick?: (step: number) => void;
}

const steps = [
  { id: 1, label: "About You", icon: User },
  { id: 2, label: "Salon Details", icon: Building2 },
  { id: 3, label: "Media", icon: Camera },
  { id: 4, label: "Review", icon: CheckCircle },
];

export default function StepTabs({ currentStep, onStepClick }: StepTabsProps) {
  return (
    <div className="flex items-center justify-between gap-2 px-4">
      {steps.map((step) => {
        const Icon = step.icon;
        const isActive = currentStep === step.id;
        const isPast = currentStep > step.id;

        return (
          <button
            key={step.id}
            onClick={() => onStepClick?.(step.id)}
            className={`flex flex-col items-center gap-1 flex-1 py-2 transition-colors ${
              isActive ? "text-primary" : isPast ? "text-foreground" : "text-muted-foreground"
            }`}
            data-testid={`tab-step-${step.id}`}
          >
            <Icon className="w-4 h-4" />
            <span className="text-xs font-medium truncate max-w-full">{step.label}</span>
            {isActive && (
              <div className="w-full h-0.5 bg-primary rounded-full mt-1" />
            )}
          </button>
        );
      })}
    </div>
  );
}
