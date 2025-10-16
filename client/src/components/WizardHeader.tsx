import { X, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import StepTabs from "./StepTabs";
import ProgressBar from "./ProgressBar";

interface WizardHeaderProps {
  currentStep: number;
  totalSteps: number;
  onClose?: () => void;
  onBack?: () => void;
  canGoBack?: boolean;
}

export default function WizardHeader({ 
  currentStep, 
  totalSteps, 
  onClose, 
  onBack,
  canGoBack = false
}: WizardHeaderProps) {
  const percentage = Math.round((currentStep / totalSteps) * 100);

  return (
    <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b">
      <div className="flex items-center justify-between h-14 px-4">
        <Button
          size="icon"
          variant="ghost"
          onClick={onBack}
          disabled={!canGoBack}
          className={!canGoBack ? "invisible" : ""}
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        
        <span className="text-sm font-medium text-muted-foreground" data-testid="text-progress">
          {percentage}% complete
        </span>
        
        <Button
          size="icon"
          variant="ghost"
          onClick={onClose}
          data-testid="button-close"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>
      
      <StepTabs currentStep={currentStep} />
      <ProgressBar currentStep={currentStep} totalSteps={totalSteps} />
    </div>
  );
}
