import SuccessScreen from '../SuccessScreen';

export default function SuccessScreenExample() {
  return (
    <SuccessScreen 
      onAddPhotos={() => console.log('Add photos')}
      onPrivacy={() => console.log('Privacy')}
      onWhatsApp={() => console.log('WhatsApp')}
    />
  );
}
