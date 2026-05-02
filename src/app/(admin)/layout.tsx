import { requireAdmin } from "@/lib/adminAuth";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminMobileNav } from "@/components/admin/AdminMobileNav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Role guard — ako nije admin, redirect
  await requireAdmin();
  
  return (
    <div className="min-h-screen bg-neutral-100">
      <AdminSidebar />
      <AdminMobileNav />
      
      {/* Main content area — pomjeren desno za sidebar na desktopu, dolje za header na mobile */}
      <main className="md:ml-64 pt-14 md:pt-0 min-h-screen">
        <div className="p-6 md:p-10 max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  );
}