import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Camera, Plus, X, Loader2 } from "lucide-react";
import imageCompression from "browser-image-compression";

interface MultiImageUploadProps {
  value: string[];
  onChange: (images: string[]) => void;
  min?: number;
  max?: number;
}

export default function MultiImageUpload({ 
  value = [], 
  onChange, 
  min = 3, 
  max = 8 
}: MultiImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressImage = async (file: File): Promise<File> => {
    const options = {
      maxSizeMB: 1,
      maxWidthOrHeight: 1600,
      useWebWorker: true,
    };

    return await imageCompression(file, options);
  };

  const uploadImage = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) throw new Error('Upload failed');

    const result = await response.json();
    return result.url;
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    setUploading(true);
    try {
      const compressed = await Promise.all(files.map(compressImage));
      const uploaded = await Promise.all(compressed.map(uploadImage));
      onChange([...value, ...uploaded].slice(0, max));
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload images');
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const canAddMore = value.length < max;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">
          Outlet Gallery Photos ({min > 0 ? `${min}–${max} recommended` : `Optional, up to ${max}`})
        </p>
        <span className="text-xs text-muted-foreground" data-testid="text-gallery-count">
          {value.length} / {max} uploaded
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {value.map((img, index) => (
          <div
            key={index}
            className="relative aspect-square rounded-lg overflow-hidden group"
          >
            <img src={img} alt={`Gallery ${index + 1}`} className="w-full h-full object-cover" />
            <Button
              size="icon"
              variant="destructive"
              onClick={() => removeImage(index)}
              className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
              data-testid={`button-remove-gallery-${index}`}
            >
              <X className="w-3 h-3" />
            </Button>
          </div>
        ))}

        {canAddMore && (
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="aspect-square rounded-lg border-2 border-dashed hover-elevate active-elevate-2 flex flex-col items-center justify-center gap-2 transition-colors"
            data-testid="button-add-gallery"
          >
            {uploading ? (
              <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
            ) : (
              <>
                <Plus className="w-6 h-6 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Add</span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => fileInputRef.current?.click()}
          disabled={!canAddMore || uploading}
          className="flex-1"
          data-testid="button-upload-gallery"
        >
          <Camera className="w-4 h-4 mr-2" />
          Add Photos
        </Button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleFileSelect}
        className="hidden"
      />
    </div>
  );
}
