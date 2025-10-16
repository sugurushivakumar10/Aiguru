import WizardFooter from '../WizardFooter';

export default function WizardFooterExample() {
  return (
    <WizardFooter 
      onNext={() => console.log('Next clicked')} 
      disabled={false}
    />
  );
}
