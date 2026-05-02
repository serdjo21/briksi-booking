"use client";

import { List, CalendarDays } from "lucide-react";

type View = "list" | "calendar";

type Props = {
  view: View;
  onChange: (v: View) => void;
};

export function ViewToggle({ view, onChange }: Props) {
  return (
    <div className="inline-flex bg-neutral-100 p-1 rounded-lg">
      <button
        onClick={() => onChange("calendar")}
        className={`
          flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium
          transition-all
          ${view === "calendar"
            ? "bg-white text-neutral-900 shadow-sm"
            : "text-neutral-600 hover:text-neutral-900"
          }
        `}
      >
        <CalendarDays size={16} strokeWidth={2} />
        Kalendar
      </button>
      <button
        onClick={() => onChange("list")}
        className={`
          flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium
          transition-all
          ${view === "list"
            ? "bg-white text-neutral-900 shadow-sm"
            : "text-neutral-600 hover:text-neutral-900"
          }
        `}
      >
        <List size={16} strokeWidth={2} />
        Lista
      </button>
    </div>
  );
}