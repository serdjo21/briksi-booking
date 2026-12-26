"use client";

import { Phone, Mail, ChevronRight } from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { formatDate, formatPrice, isToday } from "@/lib/admin/bookings-utils";
import type { BookingWithRelations } from "@/data/admin/bookings";

type Props = {
   bookings: BookingWithRelations[];
  onRowClick: (id: string) => void;
};

export function BookingsTable({ bookings, onRowClick }: Props) {
  if (bookings.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center">
        <p className="text-neutral-500 text-sm">
          Nema rezervacija koje odgovaraju filterima.
        </p>
      </div>
    );
  }
  
  return (
    <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
      
      {/* Desktop tabela */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead className="bg-neutral-50 border-b border-neutral-200">
            <tr>
              <Th>Datum</Th>
              <Th>Vreme</Th>
              <Th>Klijent</Th>
              <Th>Usluga</Th>
              <Th>Status</Th>
              <Th align="right">Cena</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr 
  key={b.id} 
  onClick={() => onRowClick(b.id)}
  className="border-b border-neutral-100 hover:bg-neutral-50/50 cursor-pointer transition-colors"
>
                <Td>
                  <div className="flex items-center gap-2">
                    {isToday(b.date) && (
                      <span className="w-1.5 h-1.5 rounded-full bg-neutral-900" 
                            title="Danas" />
                    )}
                    <span className={`text-neutral-900 ${isToday(b.date) ? "font-semibold" : "font-medium"}`}>
                        {formatDate(b.date)}
                    </span>
                  </div>
                </Td>
                <Td>
                  <span className="font-medium text-neutral-900">{b.startTime}</span>
                  <span className="text-neutral-400 text-xs ml-1">– {b.endTime}</span>
                </Td>
                <Td>
                  <div>
                    <div className="font-medium text-neutral-900">
                      {b.firstName} {b.lastName}
                    </div>
                    <div className="text-xs text-neutral-500 flex items-center gap-1 mt-0.5">
                      <Phone size={10} /> {b.phone}
                    </div>
                  </div>
                </Td>
                <Td>
                  <div>
                    <div className="text-neutral-900">{b.services.name}</div>
                    <div className="text-xs text-neutral-500">
                      {b.services.durationMinutes} min
                    </div>
                  </div>
                </Td>
                <Td>
                  <StatusBadge status={b.status} />
                </Td>
                <Td align="right">
                  <span className="font-medium text-neutral-900">
                    {formatPrice(b.services.price)}
                  </span>
                </Td>
                <Td>
                  <ChevronRight size={16} className="text-neutral-400" />
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Mobile kartice */}
      <div className="md:hidden divide-y divide-neutral-100">
        {bookings.map((b) => (
          <div 
  key={b.id} 
  onClick={() => onRowClick(b.id)}
  className="p-4 hover:bg-neutral-50/50 cursor-pointer active:bg-neutral-100"
>
            <div className="flex items-start justify-between mb-2">
              <div>
                <div className="flex items-center gap-2">
                  {isToday(b.date) && (
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-900" />
                  )}
                  <div className="text-sm font-semibold text-neutral-900">
                    {formatDate(b.date)}
                  </div>
                </div>
                <div className="text-xs text-neutral-500 mt-0.5">
                  {b.startTime} – {b.endTime}
                </div>
              </div>
              <StatusBadge status={b.status} />
            </div>
            
            <div className="text-sm text-neutral-900 font-medium">
              {b.firstName} {b.lastName}
            </div>
            <div className="text-xs text-neutral-500 mt-0.5 flex items-center gap-3">
              <span className="flex items-center gap-1">
                <Phone size={10} /> {b.phone}
              </span>
            </div>
            
            <div className="flex items-center justify-between mt-3 pt-3 border-t border-neutral-100">
              <div className="text-sm text-neutral-700">
                {b.services.name}
                <span className="text-neutral-400 text-xs ml-1">
                  · {b.services.durationMinutes} min
                </span>
              </div>
              <div className="text-sm font-medium text-neutral-900">
                {formatPrice(b.services.price)}
              </div>
            </div>
          </div>
        ))}
      </div>
      
    </div>
  );
}

// ─────────── Helper komponente ───────────

function Th({ children, align = "left" }: { children?: React.ReactNode; align?: "left" | "right" }) {
  return (
    <th className={`
      px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider
      ${align === "right" ? "text-right" : "text-left"}
    `}>
      {children}
    </th>
  );
}

function Td({ children, align = "left" }: { children: React.ReactNode; align?: "left" | "right" }) {
  return (
    <td className={`
      px-4 py-3 text-sm
      ${align === "right" ? "text-right" : "text-left"}
    `}>
      {children}
    </td>
  );
}