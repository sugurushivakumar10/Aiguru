import { useState } from 'react';
import ImageUpload from '../ImageUpload';

export default function ImageUploadExample() {
  const [image, setImage] = useState('');
  
  return (
    <ImageUpload 
      value={image} 
      onChange={setImage} 
      label="Menu Card Photo" 
      required 
    />
  );
}
