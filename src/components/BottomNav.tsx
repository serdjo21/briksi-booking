"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Tag, Calendar, User } from "lucide-react";

const items = [
  { href: "/", label: "Početna", icon: Home },
  { href: "/cene", label: "Cene", icon: Tag },
  { href: "/zakazi", label: "Zakaži", icon: Calendar },
  { href: "/profil", label: "Profil", icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-neutral-200 z-50">
      <div className="flex items-stretch justify-around max-w-md mx-auto">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center flex-1 py-3 gap-1 transition-colors ${
                active ? "text-ferrari" : "text-neutral-500"
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 1.8} />
              <span className="text-[0.62rem] tracking-[0.2em] uppercase font-semibold">
                {label}
              </span>
            </Link>
          );
        })}
      </div>
      <div className="h-[env(safe-area-inset-bottom)] bg-white" />
    </nav>
  );
}