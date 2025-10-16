import { Button } from "@/components/ui/button";
import { CheckCircle, Camera, Shield, MessageCircle } from "lucide-react";

interface SuccessScreenProps {
  onAddPhotos?: () => void;
  onPrivacy?: () => void;
  onWhatsApp?: () => void;
}

export default function SuccessScreen({ onAddPhotos, onPrivacy, onWhatsApp }: SuccessScreenProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 space-y-8">
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="rounded-full bg-chart-3/10 p-6">
            <CheckCircle className="w-20 h-20 text-chart-3" />
          </div>
        </div>
        
        <h1 className="text-3xl font-bold font-heading" data-testid="text-success-title">
          Application Submitted!
        </h1>
        
        <p className="text-muted-foreground max-w-sm" data-testid="text-success-message">
          Thank you for registering your salon. We'll review your application and contact you within 24 hours.
        </p>
      </div>

      <div className="w-full max-w-md space-y-3">
        <Button
          variant="outline"
          className="w-full h-12"
          onClick={onAddPhotos}
          data-testid="button-add-photos"
        >
          <Camera className="w-5 h-5 mr-2" />
          Add More Photos
        </Button>

        <Button
          variant="ghost"
          className="w-full h-12"
          onClick={onPrivacy}
          data-testid="button-privacy"
        >
          <Shield className="w-5 h-5 mr-2" />
          View Privacy Policy
        </Button>

        <Button
          className="w-full h-12 bg-chart-3 hover:bg-chart-3/90 text-white"
          onClick={onWhatsApp}
          data-testid="button-whatsapp"
        >
          <MessageCircle className="w-5 h-5 mr-2" />
          WhatsApp Support
        </Button>
      </div>
    </div>
  );
}
