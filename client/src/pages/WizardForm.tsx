import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { User, Building2, Camera, MapPin, Loader2 } from "lucide-react";
import WizardHeader from "@/components/WizardHeader";
import WizardFooter from "@/components/WizardFooter";
import PhoneInput from "@/components/PhoneInput";
import OTPInput from "@/components/OTPInput";
import ImageUpload from "@/components/ImageUpload";
import MultiImageUpload from "@/components/MultiImageUpload";
import ReviewCard, { ReviewItem } from "@/components/ReviewCard";
import SuccessScreen from "@/components/SuccessScreen";
import { useToast } from "@/hooks/use-toast";

interface FormData {
  fullName: string;
  mobile: string;
  otpVerified: boolean;
  salonName: string;
  googleMapsUrl: string;
  city: string;
  pincode: string;
  address: string;
  menuCardUrl: string;
  noMenuCard: boolean;
  galleryUrls: string[];
  consent: boolean;
}

const STORAGE_KEY = 'salon_wizard_form';
const SUBMISSION_COOKIE = 'last_submission';

export default function WizardForm() {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [showOtp, setShowOtp] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isDetectingLocation, setIsDetectingLocation] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    mobile: '',
    otpVerified: false,
    salonName: '',
    googleMapsUrl: '',
    city: '',
    pincode: '',
    address: '',
    menuCardUrl: '',
    noMenuCard: false,
    galleryUrls: [],
    consent: false,
  });

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setFormData(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load saved data', e);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
  }, [formData]);

  const updateField = <K extends keyof FormData>(field: K, value: FormData[K]) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const sendOTP = async () => {
    try {
      const response = await fetch('/api/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: formData.mobile }),
      });
      
      if (response.ok) {
        setShowOtp(true);
        console.log('OTP sent to', formData.mobile);
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to send OTP');
      }
    } catch (error) {
      console.error('Send OTP error:', error);
      alert('Failed to send OTP');
    }
  };

  const verifyOTP = async (otp: string) => {
    setIsVerifying(true);
    try {
      const response = await fetch('/api/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile: formData.mobile, otp }),
      });
      
      if (response.ok) {
        updateField('otpVerified', true);
      } else {
        const error = await response.json();
        alert(error.error || 'Invalid OTP');
      }
    } catch (error) {
      console.error('Verify OTP error:', error);
      alert('Failed to verify OTP');
    } finally {
      setIsVerifying(false);
    }
  };

  const detectLocation = async () => {
    if (!navigator.geolocation) {
      toast({
        title: "Location not supported",
        description: "Your browser doesn't support location detection",
        variant: "destructive",
      });
      return;
    }

    setIsDetectingLocation(true);
    
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          
          // Generate Google Maps URL from coordinates
          const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
          
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`,
            {
              headers: {
                'User-Agent': 'SalonLeadCapture/1.0'
              }
            }
          );
          
          if (response.ok) {
            const data = await response.json();
            const address = data.address;
            
            const city = address.city || address.town || address.village || address.state_district || '';
            const pincode = address.postcode || '';
            
            // Auto-fill all fields including Google Maps URL
            console.log('[Location] GPS coords:', latitude, longitude);
            console.log('[Location] Generated Maps URL:', googleMapsUrl);
            console.log('[Location] Before update - googleMapsUrl field:', formData.googleMapsUrl);
            
            if (city) updateField('city', city);
            if (pincode) updateField('pincode', pincode);
            updateField('googleMapsUrl', googleMapsUrl);
            
            console.log('[Location] After update - googleMapsUrl field should be:', googleMapsUrl);
            
            // Alert to confirm
            alert(`Maps URL set to: ${googleMapsUrl}`);
            
            toast({
              title: "Location detected",
              description: `${city}${pincode ? ', ' + pincode : ''} and Maps link filled automatically`,
            });
          } else {
            throw new Error('Failed to get address');
          }
        } catch (error) {
          console.error('Reverse geocoding error:', error);
          toast({
            title: "Could not get address",
            description: "Please enter your city and pincode manually",
            variant: "destructive",
          });
        } finally {
          setIsDetectingLocation(false);
        }
      },
      (error) => {
        console.error('Geolocation error:', error);
        let message = 'Please enter your city and pincode manually';
        
        if (error.code === error.PERMISSION_DENIED) {
          message = 'Location access denied. Please allow location access and try again.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          message = 'Location unavailable. Please enter manually.';
        }
        
        toast({
          title: "Location detection failed",
          description: message,
          variant: "destructive",
        });
        setIsDetectingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const canProceedStep1 = formData.fullName.trim() && 
    formData.mobile.length === 10;

  const isValidGoogleMapsUrl = (url: string) => {
    if (!url) return true;
    return url.includes('google.com/maps') || 
           url.includes('maps.google.com') ||
           url.includes('g.page') || 
           url.includes('goo.gl') ||
           url.includes('maps.app.goo.gl');
  };

  const canProceedStep2 = formData.salonName.trim() && 
    formData.city.trim() && 
    formData.pincode.length === 6 &&
    isValidGoogleMapsUrl(formData.googleMapsUrl);

  const canProceedStep3 = true;

  const canSubmit = canProceedStep1 && canProceedStep2 && canProceedStep3 && formData.consent;

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
      window.scrollTo(0, 0);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo(0, 0);
    }
  };

  const checkDuplicateSubmission = () => {
    const lastSubmit = localStorage.getItem(SUBMISSION_COOKIE);
    if (lastSubmit) {
      const lastTime = new Date(lastSubmit).getTime();
      const now = new Date().getTime();
      const tenMinutes = 10 * 60 * 1000;
      return now - lastTime < tenMinutes;
    }
    return false;
  };

  const handleSubmit = async () => {
    if (checkDuplicateSubmission()) {
      alert('You have already submitted recently. Please wait 10 minutes before submitting again.');
      return;
    }

    setIsSubmitting(true);

    try {
      const urlParams = new URLSearchParams(window.location.search);
      const payload = {
        fullName: formData.fullName,
        mobile: `+91${formData.mobile}`,
        otpVerified: false, // Temporarily disabled
        salonName: formData.salonName,
        googleMapsUrl: formData.googleMapsUrl,
        city: formData.city,
        pincode: formData.pincode,
        address: formData.address,
        menuCardUrl: formData.menuCardUrl,
        galleryUrls: formData.galleryUrls,
        source: {
          utm_source: urlParams.get('utm_source') || '',
          utm_medium: urlParams.get('utm_medium') || '',
          utm_campaign: urlParams.get('utm_campaign') || '',
          fbclid: urlParams.get('fbclid') || '',
          referrer: document.referrer,
        },
        userAgent: navigator.userAgent,
        consent: formData.consent,
      };

      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Submission failed');
      }

      localStorage.setItem(SUBMISSION_COOKIE, new Date().toISOString());
      localStorage.removeItem(STORAGE_KEY);
      
      setShowSuccess(true);
    } catch (error) {
      console.error('Submission error:', error);
      alert(error instanceof Error ? error.message : 'Failed to submit application');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (showSuccess) {
    return (
      <SuccessScreen
        onAddPhotos={() => {
          setShowSuccess(false);
          setCurrentStep(3);
        }}
        onPrivacy={() => window.open('/privacy', '_blank')}
        onWhatsApp={() => window.open('https://wa.me/919036654533', '_blank')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <WizardHeader
        currentStep={currentStep}
        totalSteps={4}
        onClose={() => window.confirm('Are you sure you want to close? Your progress will be saved.') && window.history.back()}
        onBack={handleBack}
        canGoBack={currentStep > 1}
      />

      <div className="max-w-md mx-auto px-6 py-8 pb-24">
        {currentStep === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold font-heading mb-2">About You</h2>
              <p className="text-muted-foreground text-sm">Let's start with your basic information</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-sm font-medium">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="fullName"
                name="name"
                autoComplete="name"
                value={formData.fullName}
                onChange={e => updateField('fullName', e.target.value)}
                placeholder="Enter your full name"
                className="h-12 text-base"
                data-testid="input-fullname"
              />
            </div>

            <PhoneInput
              value={formData.mobile}
              onChange={val => updateField('mobile', val)}
            />

            <div className="p-3 bg-muted rounded-lg border border-border">
              <p className="text-sm text-muted-foreground">
                ℹ️ OTP verification is temporarily disabled. Your mobile number will be saved without verification.
              </p>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold font-heading mb-2">Salon Details</h2>
              <p className="text-muted-foreground text-sm">Tell us about your salon</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="salonName" className="text-sm font-medium">
                Salon/Outlet Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="salonName"
                name="organization"
                autoComplete="organization"
                value={formData.salonName}
                onChange={e => updateField('salonName', e.target.value)}
                placeholder="Enter salon name"
                className="h-12 text-base"
                data-testid="input-salonname"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="googleMaps" className="text-sm font-medium">
                Google Business / Maps Link
              </Label>
              <Input
                id="googleMaps"
                name="url"
                type="url"
                autoComplete="url"
                value={formData.googleMapsUrl}
                onChange={e => updateField('googleMapsUrl', e.target.value)}
                placeholder="https://google.com/maps/..."
                className="h-12 text-base"
                data-testid="input-googlemaps"
              />
              {formData.googleMapsUrl && !isValidGoogleMapsUrl(formData.googleMapsUrl) && (
                <p className="text-xs text-destructive">Must be a valid Google Maps link</p>
              )}
            </div>

            <div className="space-y-4">
              <Button
                type="button"
                variant="outline"
                onClick={detectLocation}
                disabled={isDetectingLocation}
                className="w-full h-12"
                data-testid="button-detect-location"
              >
                {isDetectingLocation ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Detecting location...
                  </>
                ) : (
                  <>
                    <MapPin className="mr-2 h-4 w-4" />
                    Use My Location (Auto-fill Maps)
                  </>
                )}
              </Button>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city" className="text-sm font-medium">
                    City <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="city"
                    name="city"
                    autoComplete="address-level2"
                    value={formData.city}
                    onChange={e => updateField('city', e.target.value)}
                    placeholder="Enter city"
                    className="h-12 text-base"
                    data-testid="input-city"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="pincode" className="text-sm font-medium">
                    Pincode <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="pincode"
                    name="pincode"
                    autoComplete="postal-code"
                    value={formData.pincode}
                    onChange={e => updateField('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    className="h-12 text-base"
                    data-testid="input-pincode"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="text-sm font-medium">
                Address (Optional)
              </Label>
              <Textarea
                id="address"
                name="address"
                autoComplete="street-address"
                value={formData.address}
                onChange={e => updateField('address', e.target.value)}
                placeholder="Enter full address"
                rows={3}
                className="text-base resize-none"
                data-testid="input-address"
              />
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold font-heading mb-2">Media</h2>
              <p className="text-muted-foreground text-sm">Upload photos of your salon (Optional)</p>
            </div>

            <div className="space-y-4">
              <ImageUpload
                value={formData.menuCardUrl}
                onChange={val => updateField('menuCardUrl', val)}
                label="Menu Card Photo (Optional)"
                required={false}
                disabled={formData.noMenuCard}
              />

              <div className="flex items-center gap-3 p-3 border rounded-lg bg-muted/30">
                <Checkbox
                  id="noMenuCard"
                  checked={formData.noMenuCard}
                  onCheckedChange={checked => {
                    updateField('noMenuCard', !!checked);
                    if (checked) {
                      updateField('menuCardUrl', '');
                    }
                  }}
                  data-testid="checkbox-no-menu-card"
                />
                <Label htmlFor="noMenuCard" className="text-sm cursor-pointer">
                  I do not have a menu card
                </Label>
              </div>
            </div>

            <div className="border-t pt-6">
              <MultiImageUpload
                value={formData.galleryUrls}
                onChange={val => updateField('galleryUrls', val)}
                min={0}
                max={8}
              />
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold font-heading mb-2">Review & Submit</h2>
              <p className="text-muted-foreground text-sm">Review your information before submitting</p>
            </div>

            <ReviewCard icon={User} title="About You" onEdit={() => setCurrentStep(1)}>
              <ReviewItem label="Name" value={formData.fullName} />
              <ReviewItem label="Mobile" value={`+91 ${formData.mobile.slice(0, 5)} ${formData.mobile.slice(5)}`} />
            </ReviewCard>

            <ReviewCard icon={Building2} title="Salon Details" onEdit={() => setCurrentStep(2)}>
              <ReviewItem label="Salon Name" value={formData.salonName} />
              <ReviewItem label="City" value={formData.city} />
              <ReviewItem label="Pincode" value={formData.pincode} />
              {formData.address && <ReviewItem label="Address" value={formData.address} />}
            </ReviewCard>

            <ReviewCard icon={Camera} title="Media" onEdit={() => setCurrentStep(3)}>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <img src={formData.menuCardUrl} alt="Menu" className="w-16 h-16 object-cover rounded" />
                  <span className="text-sm">Menu Card</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {formData.galleryUrls.map((url, i) => (
                    <img key={i} src={url} alt={`Gallery ${i + 1}`} className="w-full aspect-square object-cover rounded" />
                  ))}
                </div>
              </div>
            </ReviewCard>

            <div className="space-y-4">
              <div className="p-4 border rounded-lg bg-muted/50">
                <p className="text-sm font-medium mb-2">Declaration</p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  By submitting this form, I agree to share my salon details with Groomly for onboarding and profile creation. I confirm that:
                </p>
                <ul className="mt-2 space-y-1 text-xs text-muted-foreground list-disc pl-5">
                  <li>My details will be used only for creating and maintaining my salon profile.</li>
                  <li>Groomly may display these details to customers for discovery and booking.</li>
                  <li>I allow Groomly to use images, videos, and content from social media platforms and Google for the app.</li>
                </ul>
              </div>

              <div className="flex items-start gap-3 p-4 border rounded-lg">
                <Checkbox
                  id="consent"
                  checked={formData.consent}
                  onCheckedChange={checked => updateField('consent', !!checked)}
                  data-testid="checkbox-consent"
                />
                <Label htmlFor="consent" className="text-sm leading-relaxed cursor-pointer">
                  I have read and agree to the{' '}
                  <a href="/terms" target="_blank" className="text-primary underline font-medium">
                    Terms & Conditions
                  </a>
                  {' '}and the above declaration.
                </Label>
              </div>
            </div>
          </div>
        )}
      </div>

      <WizardFooter
        onNext={currentStep === 4 ? handleSubmit : handleNext}
        disabled={
          (currentStep === 1 && !canProceedStep1) ||
          (currentStep === 2 && !canProceedStep2) ||
          (currentStep === 3 && !canProceedStep3) ||
          (currentStep === 4 && !canSubmit)
        }
        isSubmitting={isSubmitting}
        isLastStep={currentStep === 4}
      />
    </div>
  );
}
