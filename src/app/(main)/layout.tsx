import { BottomNav } from "@/components/BottomNav";

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-canvas">
      <main className="max-w-md mx-auto pb-32">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}