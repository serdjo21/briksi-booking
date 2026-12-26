"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Menu, X, LayoutDashboard, Calendar, Scissors, Clock, 
  Image as ImageIcon, Star, Images, ExternalLink, LogOut,
  CalendarOff
} from "lucide-react";
import { signOut } from "next-auth/react";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/rezervacije", label: "Rezervacije", icon: Calendar },
  { href: "/admin/usluge", label: "Usluge", icon: Scissors },
  { href: "/admin/radno-vrijeme", label: "Radno vreme", icon: Clock },
{ href: "/admin/blokirana-vremena", label: "Blokirana vremena", icon: CalendarOff },
  { href: "/admin/galerija", label: "Galerija", icon: ImageIcon },
  { href: "/admin/home-slajdovi", label: "Home slajdovi", icon: Images },
  { href: "/admin/recenzije", label: "Recenzije", icon: Star },
];

export function AdminMobileNav() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  
  // Close on route change
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);
  
  // Lock scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);
  
  return (
    <>
      {/* Top bar */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-14 bg-neutral-950 
                         border-b border-neutral-800 z-40 flex items-center 
                         justify-between px-4">
        <div>
          <div className="font-display text-2xl font-normal leading-none text-white">Briksi</div>
          <div className="text-[0.55rem] tracking-[0.3em] text-neutral-500">ADMIN</div>
        </div>
        <button 
          onClick={() => setIsOpen(true)}
          className="text-white p-2"
          aria-label="Otvori meni"
        >
          <Menu size={24} />
        </button>
      </header>
      
      {/* Overlay */}
      {isOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/60 z-50"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Slide-in panel */}
      <aside className={`
        md:hidden fixed top-0 left-0 bottom-0 w-72 bg-neutral-950 z-50
        border-r border-neutral-800 transform transition-transform duration-300
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        flex flex-col
      `}>
        
        <div className="px-6 py-5 border-b border-neutral-800 flex items-center justify-between">
          <div>
            <div className="font-display text-3xl font-normal leading-none text-white">Briksi</div>
            <div className="text-[0.6rem] tracking-[0.3em] text-neutral-500 mt-1">ADMIN</div>
          </div>
          <button onClick={() => setIsOpen(false)} className="text-neutral-400 p-1">
            <X size={22} />
          </button>
        </div>
        
        <nav className="flex-1 px-3 py-6 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href || 
                            (item.href !== "/admin" && pathname.startsWith(item.href));
            const Icon = item.icon;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex items-center gap-3 px-3 py-3 mb-1 rounded-lg text-sm font-medium 
                  transition-all relative
                  ${isActive 
                    ? "bg-neutral-900 text-white" 
                    : "text-neutral-400 hover:bg-neutral-900/50 hover:text-neutral-200"
                  }
                `}
              >
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-white rounded-r" />
                )}
                <Icon size={18} strokeWidth={1.75} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        
        <div className="px-3 py-4 border-t border-neutral-800 space-y-1">
          <Link
            href="/"
            className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm 
                       text-neutral-400 hover:bg-neutral-900/50 hover:text-neutral-200"
          >
            <ExternalLink size={18} strokeWidth={1.75} />
            <span>Nazad na sajt</span>
          </Link>
          
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm 
                       text-neutral-400 hover:bg-neutral-900 hover:text-white"
          >
            <LogOut size={18} strokeWidth={1.75} />
            <span>Odjavi se</span>
          </button>
        </div>
        
      </aside>
    </>
  );
}