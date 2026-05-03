"use client";

import { useState, useEffect, useRef } from "react";
import { Loader2, Check, AlertTriangle } from "lucide-react";
import { updateWorkingDay } from "@/app/(admin)/admin/radno-vrijeme/actions";
import type { WorkingDay } from "@/data/admin/working-hours";

type Conflict = {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  clientName: string;
};

type Props = {
  day: WorkingDay;
};

export function WorkingDayRow({ day }: Props) {
  const [openTime, setOpenTime] = useState(day.openTime);
  const [closeTime, setCloseTime] = useState(day.closeTime);
  const [isClosed, setIsClosed] = useState(day.isClosed);
  
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  
  const debounceRef = useRef<NodeJS.Timeout | null>(null);
  const isFirstRender = useRef(true);
  
  // Auto-save sa debounce
  useEffect(() => {
    // Skip prvi render (init iz parent-a)
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    
    if (debounceRef.current) clearTimeout(debounceRef.current);
    
    debounceRef.current = setTimeout(async () => {
      setStatus("saving");
      setError(null);
      
      const result = await updateWorkingDay({
        dayOfWeek: day.dayOfWeek,
        openTime,
        closeTime,
        isClosed,
      });
      
      if (result.error) {
        setError(result.error);
        setStatus("error");
      } else {
        setStatus("saved");
        setConflicts(result.conflicts || []);
        // Reset status posle 2s
        setTimeout(() => setStatus("idle"), 2000);
      }
    }, 600);
    
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [openTime, closeTime, isClosed, day.dayOfWeek]);
  
  return (
    <div className="bg-white border border-neutral-200 rounded-xl p-4">
      <div className="flex items-center gap-4 flex-wrap">
        
        {/* Naziv dana */}
        <div className="w-28 flex-shrink-0">
          <div className="text-sm font-semibold text-neutral-900">
            {day.label}
          </div>
        </div>
        
        {/* Toggle otvoreno/zatvoreno */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsClosed(!isClosed)}
            className={`
              relative inline-flex h-5 w-9 items-center rounded-full transition-colors
              ${!isClosed ? "bg-emerald-500" : "bg-neutral-300"}
            `}
          >
            <span 
              className={`
                inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform
                ${!isClosed ? "translate-x-5" : "translate-x-1"}
              `}
            />
          </button>
          <span className="text-xs text-neutral-600 w-16">
            {isClosed ? "Zatvoreno" : "Otvoreno"}
          </span>
        </div>
        
        {/* Time inputs (samo ako je otvoreno) */}
        {!isClosed && (
          <>
            <div className="flex items-center gap-2">
              <label className="text-xs text-neutral-600">Od:</label>
              <input
                type="time"
                value={openTime}
                onChange={(e) => setOpenTime(e.target.value)}
                className="px-2 py-1 text-sm border border-neutral-200 rounded
                           text-neutral-900 bg-white
                           focus:outline-none focus:border-neutral-400"
              />
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-neutral-600">Do:</label>
              <input
                type="time"
                value={closeTime}
                onChange={(e) => setCloseTime(e.target.value)}
                className="px-2 py-1 text-sm border border-neutral-200 rounded
                           text-neutral-900 bg-white
                           focus:outline-none focus:border-neutral-400"
              />
            </div>
          </>
        )}
        
        {/* Status indicator */}
        <div className="ml-auto flex items-center gap-2">
          {status === "saving" && (
            <span className="flex items-center gap-1.5 text-xs text-neutral-500">
              <Loader2 size={12} className="animate-spin" />
              Snima...
            </span>
          )}
          {status === "saved" && (
            <span className="flex items-center gap-1.5 text-xs text-emerald-600">
              <Check size={12} />
              Sačuvano
            </span>
          )}
          {status === "error" && error && (
            <span className="text-xs text-red-600">
              {error}
            </span>
          )}
        </div>
      </div>
      
      {/* Konflikti — upozorenje */}
      {conflicts.length > 0 && (
        <div className="mt-3 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertTriangle size={14} className="text-amber-600 mt-0.5 flex-shrink-0" />
            <div className="flex-1 text-xs">
              <div className="font-semibold text-amber-900 mb-1">
                {conflicts.length === 1 
                  ? "Postoji rezervacija van novog radnog vremena:"
                  : `Postoji ${conflicts.length} rezervacija van novog radnog vremena:`
                }
              </div>
              <ul className="space-y-0.5 text-amber-800">
                {conflicts.slice(0, 5).map(c => (
                  <li key={c.id}>
                    • {new Date(c.date).toLocaleDateString("sr-RS")} u {c.startTime} — {c.clientName}
                  </li>
                ))}
                {conflicts.length > 5 && (
                  <li className="text-amber-700 italic">
                    ...i još {conflicts.length - 5}
                  </li>
                )}
              </ul>
              <div className="text-amber-700 mt-1.5">
                Promjena je sačuvana, ali bi bilo dobro da kontaktiraš ove klijente.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}