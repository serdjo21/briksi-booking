import Link from "next/link";
import { ChevronRight } from "lucide-react";

export function ProfileMenuItem({
  href,
  label,
  icon,
  danger,
}: {
  href: string;
  label: string;
  icon?: React.ReactNode;
  danger?: boolean;
}) {
  // Spoljni linkovi (npr. pravne stranice na briksi.rs) idu u novi tab
  const external = href.startsWith("http");

  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="flex items-center justify-between px-6 py-4 border-b border-line hover:bg-surface transition-colors"
    >
      <div className="flex items-center gap-3">
        {icon && (
          <span className={danger ? "text-danger" : "text-ink-muted"}>
            {icon}
          </span>
        )}
        <span
          className={`font-medium text-sm ${
            danger ? "text-danger" : "text-ink"
          }`}
        >
          {label}
        </span>
      </div>
      <ChevronRight
        className={`w-4 h-4 ${danger ? "text-danger" : "text-ink-dim"}`}
      />
    </Link>
  );
}