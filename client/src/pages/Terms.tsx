export default function Terms() {
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold font-heading mb-2">Terms & Conditions</h1>
          <p className="text-muted-foreground">For Salon Onboarding</p>
        </div>

        <div className="space-y-6">
          <section className="p-6 border rounded-lg bg-card">
            <h2 className="text-xl font-semibold mb-4">Declaration</h2>
            <p className="text-sm leading-relaxed">
              By submitting this form, I agree to share my salon details with Groomly for onboarding and profile creation.
            </p>
            <div className="mt-4 space-y-2 text-sm">
              <p>I confirm that:</p>
              <ul className="list-disc pl-5 space-y-2">
                <li>My details will be used only for creating and maintaining my salon profile.</li>
                <li>Groomly may display these details to customers for discovery and booking.</li>
                <li>I allow Groomly to use images, videos, and their content available on social media platforms and Google for updating the app.</li>
              </ul>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className="text-xl font-semibold">Terms & Conditions</h2>
            
            <div className="space-y-4">
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">1. Accuracy of Information</h3>
                <p className="text-sm text-muted-foreground">
                  Salon owner is responsible for providing correct and updated details (services, prices, contact, staff info, etc.).
                </p>
              </div>

              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">2. Verification</h3>
                <p className="text-sm text-muted-foreground">
                  Groomly reserves the right to verify details before activating the salon profile.
                </p>
              </div>

              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">3. Use of Information</h3>
                <p className="text-sm text-muted-foreground">
                  The details provided will be displayed on Groomly's app/website for customer discovery and booking purposes.
                </p>
              </div>

              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">4. Privacy</h3>
                <p className="text-sm text-muted-foreground">
                  Groomly will maintain confidentiality of information as per its Privacy Policy. Personal data will not be sold or misused.
                </p>
              </div>

              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">5. Updates</h3>
                <p className="text-sm text-muted-foreground">
                  It is the salon owner's responsibility to notify Groomly of changes to services, pricing, or contact details.
                </p>
              </div>

              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">6. Right to Suspend/Remove</h3>
                <p className="text-sm text-muted-foreground">
                  Groomly may suspend or remove profiles if the information is found to be false, misleading, or against platform guidelines.
                </p>
              </div>

              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">7. Platform Liability</h3>
                <p className="text-sm text-muted-foreground">
                  Groomly acts as a booking/enquiry platform and is not liable for disputes between salon and customers.
                </p>
              </div>

              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold mb-2">8. Media Usage Rights</h3>
                <p className="text-sm text-muted-foreground">
                  I allow Groomly to use images, videos, and their content available on social media platforms and Google for updating the app.
                </p>
              </div>
            </div>
          </section>

          <div className="mt-8 p-4 bg-muted rounded-lg">
            <p className="text-sm text-muted-foreground text-center">
              Last updated: October 2025
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
