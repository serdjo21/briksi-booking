"use client";

import { useState, useEffect, useTransition } from "react";
import { 
  X, User, Phone, Mail, Calendar, Clock, Scissors, 
  FileText, Trash2, Loader2, MessageSquare 
} from "lucide-react";
import { StatusBadge } from "./StatusBadge";
import { 
  formatDate, formatDateShort, formatPrice, STATUS_LABELS 
} from "@/lib/admin/bookings-utils";
import { updateBookingStatus, deleteBooking } from "@/app/(admin)/admin/rezervacije/actions";
import type { BookingWithRelations } from "@/data/admin/bookings";
import type { BookingStatus } from "@/generated/prisma/client";
import { WhatsAppActions } from "./WhatsAppActions";

type Props = {
  booking: BookingWithRelations | null;
  onClose: () => void;
};

export function BookingDetailPanel({ booking, onClose }: Props) {
  const [isPending, startTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // ESC zatvara panel
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && booking) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [booking, onClose]);
  
  // Lock body scroll kad je panel otvoren
  useEffect(() => {
    if (booking) {
      document.body.style.overflow = "hidden";
    }
    return () => { document.body.style.overflow = ""; };
  }, [booking]);
  
  // Reset confirm delete kad se promijeni rezervacija
  useEffect(() => {
    setConfirmDelete(false);
    setError(null);
  }, [booking?.id]);
  
  if (!booking) return null;
  
  const handleStatusChange = (newStatus: BookingStatus) => {
    if (newStatus === booking.status) return;
    setError(null);
    
    startTransition(async () => {
      const result = await updateBookingStatus(booking.id, newStatus);
      if (result.error) {
        setError(result.error);
      } else {
        // Panel se zatvara, lista se osvježava kroz revalidatePath
        onClose();
      }
    });
  };
  
  const handleDelete = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setError(null);
    
    startTransition(async () => {
      const result = await deleteBooking(booking.id);
      if (result.error) {
        setError(result.error);
        setConfirmDelete(false);
      } else {
        onClose();
      }
    });
  };
  
  const canDelete = booking.status === "CANCELLED" || booking.status === "COMPLETED";
  
  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/40 z-40 transition-opacity"
        onClick={onClose}
      />
      
      {/* Panel */}
      <aside className="fixed top-0 right-0 bottom-0 w-full md:w-[480px] bg-white z-50 
                        shadow-2xl flex flex-col animate-slide-in-right">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-900">
            Detalji rezervacije
          </h2>
          <button 
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-700 p-1 rounded-md hover:bg-neutral-100"
            aria-label="Zatvori"
          >
            <X size={22} />
          </button>
        </div>
        
        {/* Body — scrollable */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          
          {/* Status na vrhu */}
          <div className="mb-6">
            <div className="text-xs uppercase tracking-wider text-neutral-500 mb-2">
              Trenutni status
            </div>
            <StatusBadge status={booking.status} />
          </div>
          
          {/* Klijent */}
          <Section title="Klijent">
            <DetailRow icon={User} label="Ime">
              {booking.firstName} {booking.lastName}
            </DetailRow>
            <DetailRow icon={Phone} label="Telefon">
              <a href={`tel:${booking.phone}`} className="text-neutral-900 underline underline-offset-2 hover:text-neutral-600">
                {booking.phone}
              </a>
            </DetailRow>
            <DetailRow icon={Mail} label="Email">
              <a href={`mailto:${booking.email}`} className="text-neutral-900 underline underline-offset-2 hover:text-neutral-600 break-all">
                {booking.email}
              </a>
            </DetailRow>
            {booking.users && (
              <DetailRow icon={User} label="Tip">
                <span className="text-emerald-700 text-xs font-medium bg-emerald-50 px-2 py-0.5 rounded">
                  Registrovani klijent
                </span>
              </DetailRow>
            )}
            {!booking.users && (
              <DetailRow icon={User} label="Tip">
                <span className="text-neutral-600 text-xs font-medium bg-neutral-100 px-2 py-0.5 rounded">
                  Gost rezervacija
                </span>
              </DetailRow>
            )}
          </Section>
          
          {/* Termin */}
          <Section title="Termin">
            <DetailRow icon={Calendar} label="Datum">
              <span className="font-medium">{formatDate(booking.date)}</span>
              <span className="text-neutral-500 text-xs ml-2">
                ({formatDateShort(booking.date)})
              </span>
            </DetailRow>
            <DetailRow icon={Clock} label="Vreme">
              <span className="font-medium">{booking.startTime} – {booking.endTime}</span>
              <span className="text-neutral-500 text-xs ml-2">
                ({booking.services.durationMinutes} min)
              </span>
            </DetailRow>
          </Section>
          
          {/* Usluga */}
          <Section title="Usluga">
            <DetailRow icon={Scissors} label="Naziv">
              {booking.services.name}
            </DetailRow>
            <DetailRow icon={FileText} label="Cena">
              <span className="font-medium">{formatPrice(booking.services.price)}</span>
            </DetailRow>
          </Section>
          
          {/* Napomena */}
          {booking.note && (
            <Section title="Napomena klijenta">
              <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3 text-sm text-neutral-700">
                {booking.note}
              </div>
            </Section>
          )}
          
          {/* Error */}
          {error && (
            <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg 
                            text-sm text-red-700">
              {error}
            </div>
          )}
        </div>
        
       {/* Footer — akcije */}
<div className="border-t border-neutral-200 px-6 py-4 space-y-4">
  
  {/* WhatsApp akcije */}
  <WhatsAppActions booking={booking} />
  
  {/* Status change */}
  <div>
    <label className="block text-xs uppercase tracking-wider text-neutral-500 mb-2">
      Promeni status
    </label>
            <div className="grid grid-cols-2 gap-2">
              {(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as BookingStatus[]).map((s) => (
                <button
                  key={s}
                  onClick={() => handleStatusChange(s)}
                  disabled={isPending || s === booking.status}
                  className={`
                    px-3 py-2 text-sm font-medium rounded-lg border transition-all
                    ${s === booking.status 
                      ? "bg-neutral-100 text-neutral-400 border-neutral-200 cursor-default"
                      : "bg-white text-neutral-700 border-neutral-300 hover:border-neutral-900 hover:bg-neutral-50"
                    }
                    ${isPending ? "opacity-50 cursor-wait" : ""}
                  `}
                >
                  {STATUS_LABELS[s]}
                </button>
              ))}
            </div>
          </div>
          
          {/* Delete */}
          {canDelete && (
            <button
              onClick={handleDelete}
              disabled={isPending}
              className={`
                w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg
                text-sm font-medium border transition-all
                ${confirmDelete 
                  ? "bg-red-600 text-white border-red-600 hover:bg-red-700"
                  : "bg-white text-red-600 border-red-200 hover:bg-red-50"
                }
                ${isPending ? "opacity-50 cursor-wait" : ""}
              `}
            >
              {isPending ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Trash2 size={16} />
              )}
              {confirmDelete 
                ? "Sigurno? Klikni opet za trajno brisanje" 
                : "Obriši trajno"
              }
            </button>
          )}
          
          {!canDelete && (
            <p className="text-xs text-neutral-500 text-center px-2">
              <MessageSquare size={12} className="inline mr-1" />
              Aktivna rezervacija ne može da se obriše. Prvo je otkaži ili završi.
            </p>
          )}
        </div>
        
      </aside>
    </>
  );
}

// ─────────── Helper komponente ───────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <div className="text-xs uppercase tracking-wider text-neutral-500 mb-3 font-semibold">
        {title}
      </div>
      <div className="space-y-3">
        {children}
      </div>
    </div>
  );
}

function DetailRow({ 
  icon: Icon, 
  label, 
  children 
}: { 
  icon: React.ElementType; 
  label: string; 
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon size={16} className="text-neutral-400 mt-0.5 flex-shrink-0" strokeWidth={1.75} />
      <div className="flex-1 min-w-0">
        <div className="text-xs text-neutral-500 mb-0.5">{label}</div>
        <div className="text-sm text-neutral-900">{children}</div>
      </div>
    </div>
  );
}