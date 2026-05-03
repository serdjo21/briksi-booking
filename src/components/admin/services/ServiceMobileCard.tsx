"use client";

import { Pencil, Image as ImageIcon } from "lucide-react";
import Image from "next/image";
import { ServiceStatusBadge } from "./ServiceStatusBadge";
import { formatPrice, formatDuration } from "@/lib/admin/bookings-utils";
import type { ServiceWithPrice } from "@/data/admin/services";

type Props = {
  service: ServiceWithPrice;
  onEdit: (id: string) => void;
  onToggle: (id: string, active: boolean) => void;
  isPending: boolean;
};

export function ServiceMobileCard({ service, onEdit, onToggle, isPending }: Props) {
  return (
    <div className="p-4 hover:bg-neutral-50/50">
      <div className="flex items-start gap-3">
        
        {/* Slika */}
        {service.imageUrl ? (
          <Image
            src={service.imageUrl}
            alt={service.name}
            width={64}
            height={64}
            className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
          />
        ) : (
          <div className="w-16 h-16 rounded-lg bg-neutral-100 flex items-center justify-center flex-shrink-0">
            <ImageIcon size={20} className="text-neutral-400" />
          </div>
        )}
        
        {/* Sadržaj */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-1">
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-neutral-900 truncate">
                {service.name}
              </div>
              <div className="text-xs text-neutral-500 mt-0.5">
                {service.category}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 mt-2 text-xs text-neutral-600">
            <span>{formatDuration(service.durationMinutes)}</span>
            <span className="font-medium text-neutral-900">
              {formatPrice(service.price)}
            </span>
          </div>
          
          <div className="flex items-center justify-between mt-3">
            <ServiceStatusBadge active={service.active} />
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => onToggle(service.id, !service.active)}
                disabled={isPending}
                className={`
                  relative inline-flex h-5 w-9 items-center rounded-full transition-colors
                  ${service.active ? "bg-emerald-500" : "bg-neutral-300"}
                  ${isPending ? "opacity-50" : ""}
                `}
              >
                <span 
                  className={`
                    inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform
                    ${service.active ? "translate-x-5" : "translate-x-1"}
                  `}
                />
              </button>
              
              <button
                onClick={() => onEdit(service.id)}
                className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 
                           rounded-md transition-colors"
              >
                <Pencil size={14} />
              </button>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  );
}