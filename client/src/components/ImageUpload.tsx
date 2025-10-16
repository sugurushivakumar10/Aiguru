import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Upload, X, Loader2, Check } from "lucide-react";
import imageCompression from "browser-image-compression";

interface ImageUploadProps {
  value?: string;
  onChange: (dataUrl: string) => void;
  label: string;
  required?: boolean;
}

export default function ImageUpload({ value, onChange, label, required }: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const compressImage = async (file: File): Promise<string> => {
    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1600,
      useWebWorker: true,
    };

    const compressedFile = await imageCompression(file, options);
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(compressedFile);
    });
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const dataUrl = await compressImage(file);
      onChange(dataUrl);
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium">
        {label} {required && <span className="text-destructive">*</span>}
      </p>

      {value ? (
        <div className="relative rounded-lg overflow-hidden">
          <img src={value} alt={label} className="w-full h-48 object-cover" />
          <div className="absolute top-2 right-2 flex gap-2">
            <Button
              size="icon"
              variant="destructive"
              onClick={() => onChange('')}
              className="h-8 w-8"
              data-testid="button-remove-image"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
          <div className="absolute bottom-2 right-2 bg-chart-3 text-white rounded-full p-1">
            <Check className="w-4 h-4" />
          </div>
        </div>
      ) : (
        <div className="border-2 border-dashed rounded-lg p-8 text-center space-y-4 min-h-48 flex flex-col items-center justify-center">
          {uploading ? (
            <Loader2 className="w-12 h-12 text-muted-foreground animate-spin" />
          ) : (
            <Camera className="w-12 h-12 text-muted-foreground" />
          )}
          
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              data-testid="button-upload-image"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Photo
            </Button>
            <Button
              variant="default"
              onClick={() => cameraInputRef.current?.click()}
              disabled={uploading}
              data-testid="button-camera-image"
            >
              <Camera className="w-4 h-4 mr-2" />
              Take Picture
            </Button>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
}
