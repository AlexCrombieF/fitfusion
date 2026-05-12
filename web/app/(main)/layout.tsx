import Navigation from "@/components/ui/Navigation";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-void">
      <Navigation />
      <main className="flex-1 lg:pl-64 pb-20 lg:pb-0 min-h-screen">
        {children}
      </main>
    </div>
  );
}
