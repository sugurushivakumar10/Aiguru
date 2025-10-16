import { useState } from 'react';
import MultiImageUpload from '../MultiImageUpload';

export default function MultiImageUploadExample() {
  const [images, setImages] = useState<string[]>([]);
  
  return <MultiImageUpload value={images} onChange={setImages} />;
}
