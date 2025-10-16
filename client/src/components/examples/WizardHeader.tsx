import WizardHeader from '../WizardHeader';

export default function WizardHeaderExample() {
  return <WizardHeader currentStep={2} totalSteps={4} canGoBack={true} />;
}
