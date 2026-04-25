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
  return (
    <Link
      href={href}
      className="flex items-center justify-between px-6 py-4 border-b border-line hover:bg-surface transition-colors"
    >
      <div className="flex items-center gap-3">
        {icon && (
          <span className={danger ? "text-ferrari" : "text-ink-muted"}>
            {icon}
          </span>
        )}
        <span
          className={`font-medium text-sm ${
            danger ? "text-ferrari" : "text-ink"
          }`}
        >
          {label}
        </span>
      </div>
      <ChevronRight
        className={`w-4 h-4 ${danger ? "text-ferrari" : "text-ink-dim"}`}
      />
    </Link>
  );
}