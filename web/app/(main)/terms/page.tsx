export default function TermsPage() {
  const sections = [
    {
      title: "1. Acceptance of Terms",
      body: `By accessing or using FitFusion ("the Service"), you agree to be bound by these Terms of Service. If you do not agree, please do not use the Service.`,
    },
    {
      title: "2. Description of Service",
      body: `FitFusion is an AI-powered virtual try-on platform that allows users to upload photos of clothing, build a digital wardrobe, and virtually try on outfits. Features include community look sharing, AI outfit recommendations, and wardrobe management.`,
    },
    {
      title: "3. User Accounts",
      body: `You must create an account to access certain features. You are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account. You must provide accurate information during registration.`,
    },
    {
      title: "4. User Content",
      body: `You retain ownership of content you upload (photos, wardrobe items, looks). By uploading content, you grant FitFusion a non-exclusive, worldwide, royalty-free licence to store, display, and process that content solely to provide the Service. You are responsible for ensuring you have the right to upload any content.`,
    },
    {
      title: "5. Acceptable Use",
      body: `You agree not to: upload content that is illegal, offensive, or infringes third-party rights; attempt to reverse engineer, scrape, or exploit the Service; use the Service for any commercial purpose without our written consent; impersonate other users or create fake accounts.`,
    },
    {
      title: "6. Free and Pro Plans",
      body: `FitFusion offers a free tier with usage limits (20 wardrobe items, 10 saved looks, 5 AI try-ons per month). Pro plans are available for unlimited access. Pricing and plan details are available in the app. We reserve the right to change pricing with 30 days' notice.`,
    },
    {
      title: "7. Privacy",
      body: `Your privacy is important to us. Please review our Privacy Policy, which is incorporated into these Terms by reference and explains how we collect, use, and share your information.`,
    },
    {
      title: "8. Intellectual Property",
      body: `FitFusion and its original content, features, and functionality are owned by FitFusion and protected by international copyright, trademark, and other intellectual property laws. Our AI models and recommendation systems are proprietary.`,
    },
    {
      title: "9. Disclaimers",
      body: `The Service is provided "as is" without warranties of any kind. AI try-on results are approximations and may not perfectly represent how clothing fits your body. We do not guarantee the accuracy of size or fit recommendations.`,
    },
    {
      title: "10. Limitation of Liability",
      body: `To the fullest extent permitted by law, FitFusion shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the Service.`,
    },
    {
      title: "11. Changes to Terms",
      body: `We may update these Terms at any time. We will notify you of significant changes via email or in-app notification. Continued use of the Service after changes constitutes acceptance of the new Terms.`,
    },
    {
      title: "12. Contact",
      body: `For questions about these Terms, contact us at legal@fitfusion.app.`,
    },
  ];

  return (
    <div className="min-h-screen pb-24" style={{ background: "var(--bg-void)" }}>
      <div className="max-w-2xl mx-auto px-6 pt-12 pb-8">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-3">Legal</p>
        <h1 className="text-4xl font-medium text-white mb-2"
          style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
          Terms of Service
        </h1>
        <p className="text-sm text-white/35 mb-10">Last updated: May 2026</p>

        <div className="space-y-8">
          {sections.map(({ title, body }) => (
            <div key={title}>
              <h2 className="text-sm font-semibold text-white/80 mb-2">{title}</h2>
              <p className="text-sm text-white/45 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
