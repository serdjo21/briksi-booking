"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, User, Scissors, Tag, CalendarCheck } from "lucide-react";

const items = [
  { href: "/", label: "Početna", icon: Home },
  { href: "/profil", label: "Profil", icon: User },
  { href: "/zakazi", label: "Zakaži", icon: Scissors, primary: true },
  { href: "/cene", label: "Cene", icon: Tag },
  { href: "/termini", label: "Termini", icon: CalendarCheck },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-canvas/95 backdrop-blur-md border-t border-line">
      <div className="flex items-stretch justify-around max-w-md mx-auto px-2">
        {items.map(({ href, label, icon: Icon, primary }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);

          if (primary) {
            return (
              <Link
                key={href}
                href={href}
                className="flex flex-col items-center justify-end flex-1 py-1 relative"
              >
                <div
                  className={`-mt-5 w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                    active
                      ? "bg-ferrari shadow-[0_8px_20px_-6px_rgba(204,0,0,0.6)]"
                      : "bg-ferrari shadow-[0_4px_12px_-4px_rgba(204,0,0,0.4)]"
                  }`}
                >
                  <Icon className="w-6 h-6 text-white" strokeWidth={2} />
                </div>
                <span
                  className={`mt-1 text-[0.58rem] tracking-[0.2em] uppercase font-semibold ${
                    active ? "text-ink" : "text-ink-dim"
                  }`}
                >
                  {label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-col items-center justify-center flex-1 py-3 gap-1 transition-colors ${
                active ? "text-ink" : "text-ink-dim"
              }`}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.2 : 1.6} />
              <span className="text-[0.58rem] tracking-[0.2em] uppercase font-semibold">
                {label}
              </span>
              {active && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-ferrari" />
              )}
            </Link>
          );
        })}
      </div>
      <div className=" h-2 safe-bottom" />
    </nav>
  );
}