import { Button } from "@/components/ui/button";
import { ChevronRight, Loader2 } from "lucide-react";

interface WizardFooterProps {
  onNext: () => void;
  disabled?: boolean;
  isSubmitting?: boolean;
  isLastStep?: boolean;
}

export default function WizardFooter({ 
  onNext, 
  disabled, 
  isSubmitting,
  isLastStep = false 
}: WizardFooterProps) {
  return (
    <div className="sticky bottom-0 z-50 bg-background border-t">
      <div className="p-4 pb-safe">
        <Button
          onClick={onNext}
          disabled={disabled || isSubmitting}
          className="w-full h-14 text-base font-medium rounded-t-2xl"
          data-testid="button-next"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Submitting...
            </>
          ) : isLastStep ? (
            'Submit Application'
          ) : (
            <>
              Next Step
              <ChevronRight className="w-5 h-5 ml-2" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
