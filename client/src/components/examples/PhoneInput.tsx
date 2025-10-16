import { useState } from 'react';
import PhoneInput from '../PhoneInput';

export default function PhoneInputExample() {
  const [phone, setPhone] = useState('9876543210');
  
  return <PhoneInput value={phone} onChange={setPhone} />;
}
