import OTPInput from '../OTPInput';

export default function OTPInputExample() {
  return (
    <OTPInput 
      onComplete={(otp) => console.log('OTP:', otp)}
      onResend={() => console.log('Resend OTP')}
    />
  );
}
