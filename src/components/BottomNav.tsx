"use client";

import { usePathname } from "next/navigation";
import { Link } from "next-view-transitions";
import { Home, User, Scissors, Tag, CalendarCheck } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";

const items = [
  { href: "/", label: "Početna", icon: Home },
  { href: "/profil", label: "Profil", icon: User },
  { href: "/zakazi", label: "Zakaži", icon: Scissors, primary: true },
  { href: "/cene", label: "Cene", icon: Tag },
  { href: "/termini", label: "Termini", icon: CalendarCheck },
];

export function BottomNav() {
  const pathname = usePathname();
  const [pendingHref, setPendingHref] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, ready: false });

  // Helper: koja stavka je aktivna, uzimajući pendingHref u obzir
  const getActiveIndex = (path: string) => {
    return items.findIndex(({ href }) =>
      href === "/" ? path === "/" : path.startsWith(href)
    );
  };

  const visualPath = pendingHref ?? pathname;
  const activeIndex = getActiveIndex(visualPath);

  // Resetuj pending kada se pathname stvarno promeni
  useEffect(() => {
    setPendingHref(null);
  }, [pathname]);

  // Izračunaj poziciju indikatora
  useEffect(() => {
    const target = itemRefs.current[activeIndex];
    const container = containerRef.current;
    if (!target || !container) return;

    const containerRect = container.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    setIndicator({
      left: targetRect.left - containerRect.left + targetRect.width / 2 - 12,
      width: 24,
      ready: true,
    });
  }, [activeIndex]);

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-canvas/95 backdrop-blur-md border-t border-line">
      <div
        ref={containerRef}
        className="relative flex items-stretch justify-around max-w-md mx-auto px-2"
      >
        {/* Pomerajući indikator */}
        {indicator.ready && (
          <span
            className="absolute bottom-2 h-1 rounded-full bg-ferrari pointer-events-none transition-all duration-300 ease-out"
            style={{
              left: `${indicator.left}px`,
              width: `${indicator.width}px`,
              opacity: items[activeIndex]?.primary ? 0 : 1,
            }}
          />
        )}

        {items.map(({ href, label, icon: Icon, primary }, i) => {
          const active = i === activeIndex;
          const isPending = pendingHref === href;

          const handleClick = () => {
            if (href === pathname) return;
            setPendingHref(href);
            startTransition(() => {});
          };

          if (primary) {
            return (
              <Link
                key={href}
                href={href}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                onClick={handleClick}
                className="flex flex-col items-center justify-end flex-1 py-1 relative"
              >
                <div
                  className={`-mt-5 w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 ${
                    active
                      ? "bg-ferrari shadow-[0_8px_20px_-6px_rgba(204,0,0,0.6)] scale-105"
                      : "bg-ferrari shadow-[0_4px_12px_-4px_rgba(204,0,0,0.4)]"
                  } ${isPending ? "animate-pulse-fast" : ""}`}
                >
                  <Icon
                    className={`w-6 h-6 text-white transition-transform ${
                      isPending ? "animate-spin-slow" : ""
                    }`}
                    strokeWidth={2}
                  />
                </div>
                <span
                  className={`mt-1 text-[0.58rem] tracking-[0.2em] uppercase font-semibold transition-colors ${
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
              ref={(el) => {
                itemRefs.current[i] = el;
              }}
              onClick={handleClick}
              className={`flex flex-col items-center justify-center flex-1 py-3 gap-1 transition-colors duration-200 relative ${
                active ? "text-ink" : "text-ink-dim"
              }`}
            >
              <Icon
                className={`w-5 h-5 transition-all duration-200 ${
                  isPending ? "animate-bounce-subtle" : ""
                } ${active ? "scale-110" : "scale-100"}`}
                strokeWidth={active ? 2.2 : 1.6}
              />
              <span className="text-[0.58rem] tracking-[0.2em] uppercase font-semibold">
                {label}
              </span>
            </Link>
          );
        })}
      </div>
      <div className="h-2 safe-bottom" />
    </nav>
  );
}