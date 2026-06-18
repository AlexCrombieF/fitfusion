import Navigation from "@/components/ui/Navigation";
import { OnboardingModal } from "@/components/onboarding/OnboardingModal";
import { TermsConsentModal } from "@/components/onboarding/TermsConsentModal";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-void">
      <Navigation />
      <main className="flex-1 lg:pl-64 pb-nav lg:pb-0 min-h-screen">
        {children}
      </main>
      <TermsConsentModal />
      <OnboardingModal />
    </div>
  );
}
