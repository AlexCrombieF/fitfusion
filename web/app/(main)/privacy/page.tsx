export default function PrivacyPage() {
  const sections = [
    {
      title: "1. Information We Collect",
      body: `We collect information you provide directly: your name, email address, profile photo, and wardrobe content. We also collect usage data (pages visited, features used) and device information (browser type, operating system) to improve the Service.`,
    },
    {
      title: "2. How We Use Your Information",
      body: `We use your information to: provide and improve the Service; personalise AI outfit recommendations based on your style preferences and wardrobe; send transactional emails (account confirmation, password reset); and communicate service updates. We do not use your data for advertising profiling.`,
    },
    {
      title: "3. Your Wardrobe and Photos",
      body: `Photos you upload (wardrobe items, profile photos, try-on photos) are stored securely on Supabase infrastructure. They are only visible to you unless you explicitly make a look public. Try-on results are stored in your history and not shared without your consent.`,
    },
    {
      title: "4. Public Content",
      body: `Looks you mark as "Public" are visible to all FitFusion users and may appear on the community feed. Your username and avatar will be associated with public looks. You can make a look private at any time from Saved Looks.`,
    },
    {
      title: "5. Data Sharing",
      body: `We do not sell your personal data. We share data only with: service providers necessary to operate FitFusion (cloud storage, authentication, AI processing); legal authorities when required by law; and in anonymised, aggregated form for analytics.`,
    },
    {
      title: "6. AI and Machine Learning",
      body: `If you opt in to "Share Data with AI" in Settings, anonymised data from your style preferences and wardrobe may be used to improve our recommendation models. This is optional and off by default. No personally identifiable information is used in model training.`,
    },
    {
      title: "7. Cookies and Local Storage",
      body: `We use local storage to remember your theme preference (dark/light mode) and session state. We do not use third-party tracking cookies.`,
    },
    {
      title: "8. Data Retention",
      body: `We retain your data for as long as your account is active. If you delete your account, we will permanently remove your personal data within 30 days. Anonymised usage statistics may be retained indefinitely.`,
    },
    {
      title: "9. Your Rights",
      body: `You have the right to: access the personal data we hold about you; correct inaccurate data; request deletion of your account and data; export your wardrobe and look data. To exercise these rights, contact us at privacy@fitfusion.app.`,
    },
    {
      title: "10. Security",
      body: `We use industry-standard security measures including encrypted storage, secure authentication (Supabase Auth), and HTTPS throughout. However, no system is completely secure — please use a strong password and enable two-factor authentication where available.`,
    },
    {
      title: "11. Children's Privacy",
      body: `FitFusion is not directed at children under 13. We do not knowingly collect personal information from children. If you believe a child has provided us with personal information, please contact us immediately.`,
    },
    {
      title: "12. Changes to This Policy",
      body: `We may update this Privacy Policy periodically. We will notify you of material changes via email or in-app notification. Continued use after changes constitutes acceptance.`,
    },
    {
      title: "13. Contact",
      body: `For privacy questions or data requests, contact us at privacy@fitfusion.app.`,
    },
  ];

  return (
    <div className="min-h-screen pb-24" style={{ background: "var(--bg-void)" }}>
      <div className="max-w-2xl mx-auto px-6 pt-12 pb-8">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-white/30 mb-3">Legal</p>
        <h1 className="text-4xl font-medium text-white mb-2"
          style={{ fontFamily: "Cormorant Garamond, Georgia, serif" }}>
          Privacy Policy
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
