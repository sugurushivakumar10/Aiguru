import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

interface PhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export default function PhoneInput({ value, onChange, error }: PhoneInputProps) {
  const formatPhone = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 10);
    if (digits.length <= 5) return digits;
    return `${digits.slice(0, 5)} ${digits.slice(5)}`;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    onChange(formatted.replace(/\s/g, ''));
  };

  return (
    <div className="space-y-2">
      <Label htmlFor="mobile" className="text-sm font-medium">
        Mobile Number <span className="text-destructive">*</span>
      </Label>
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          <Badge variant="secondary" className="text-xs px-2 py-0.5 no-default-hover-elevate no-default-active-elevate">
            +91
          </Badge>
        </div>
        <Input
          id="mobile"
          type="tel"
          value={formatPhone(value)}
          onChange={handleChange}
          placeholder="98765 43210"
          className={`pl-16 h-12 text-base ${error ? 'border-destructive' : ''}`}
          data-testid="input-mobile"
        />
      </div>
      {error ? (
        <p className="text-xs text-destructive" data-testid="text-mobile-error">{error}</p>
      ) : (
        <p className="text-xs text-muted-foreground">We'll only use this to contact you</p>
      )}
    </div>
  );
}
