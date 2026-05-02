"use client";

import { MessageCircle } from "lucide-react";
import { 
  generateWhatsAppLink, 
  MESSAGE_LABELS,
  type WhatsAppMessageType 
} from "@/lib/whatsapp";
import type { BookingWithRelations } from "@/data/admin/bookings";

type Props = {
  booking: BookingWithRelations;
};

const MESSAGE_TYPES: WhatsAppMessageType[] = ["confirm", "reminder", "cancel", "running_late"];

export function WhatsAppActions({ booking }: Props) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-wider text-neutral-500 mb-2">
        Pošalji WhatsApp poruku
      </label>
      
      <div className="grid grid-cols-2 gap-2">
        {MESSAGE_TYPES.map((type) => {
          const link = generateWhatsAppLink(type, booking);
          
          return (
            <a
              key={type}
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 px-3 py-2 
                         bg-emerald-50 hover:bg-emerald-100 active:bg-emerald-200
                         border border-emerald-200 hover:border-emerald-300
                         rounded-lg text-sm font-medium text-emerald-700 
                         transition-all"
            >
              <MessageCircle size={14} strokeWidth={2.25} />
              {MESSAGE_LABELS[type]}
            </a>
          );
        })}
      </div>
    </div>
  );
}