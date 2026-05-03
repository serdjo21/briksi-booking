"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Image as ImageIcon } from "lucide-react";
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

export function SortableServiceRow({ service, onEdit, onToggle, isPending }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: service.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 0,
    opacity: isDragging ? 0.5 : 1,
  };
  
  return (
    <tr 
      ref={setNodeRef} 
      style={style}
      className={`
        border-b border-neutral-100 hover:bg-neutral-50/50
        ${isDragging ? "shadow-lg bg-white" : ""}
      `}
    >
      {/* Drag handle */}
      <td className="px-2 py-3 w-10">
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-neutral-400 hover:text-neutral-700 p-1"
          aria-label="Prevuci za promenu redosleda"
        >
          <GripVertical size={16} />
        </button>
      </td>
      
      {/* Slika */}
      <td className="px-3 py-3 w-16">
        {service.imageUrl ? (
          <Image
            src={service.imageUrl}
            alt={service.name}
            width={48}
            height={48}
            className="w-12 h-12 object-cover rounded-md"
          />
        ) : (
          <div className="w-12 h-12 rounded-md bg-neutral-100 flex items-center justify-center">
            <ImageIcon size={18} className="text-neutral-400" />
          </div>
        )}
      </td>
      
      {/* Naziv + kategorija */}
      <td className="px-3 py-3">
        <div className="text-sm font-medium text-neutral-900">{service.name}</div>
        <div className="text-xs text-neutral-500 mt-0.5">{service.category}</div>
      </td>
      
      {/* Trajanje */}
      <td className="px-3 py-3 text-sm text-neutral-700">
        {formatDuration(service.durationMinutes)}
      </td>
      
      {/* Cijena */}
      <td className="px-3 py-3 text-sm font-medium text-neutral-900 text-right">
        {formatPrice(service.price)}
      </td>
      
      {/* Status */}
      <td className="px-3 py-3">
        <ServiceStatusBadge active={service.active} />
      </td>
      
      {/* Akcije */}
      <td className="px-3 py-3 text-right">
        <div className="flex items-center justify-end gap-1">
          {/* Toggle */}
          <button
            onClick={() => onToggle(service.id, !service.active)}
            disabled={isPending}
            className={`
              relative inline-flex h-5 w-9 items-center rounded-full transition-colors
              ${service.active ? "bg-emerald-500" : "bg-neutral-300"}
              ${isPending ? "opacity-50 cursor-wait" : "cursor-pointer"}
            `}
            title={service.active ? "Deaktiviraj" : "Aktiviraj"}
          >
            <span 
              className={`
                inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform
                ${service.active ? "translate-x-5" : "translate-x-1"}
              `}
            />
          </button>
          
          {/* Edit */}
          <button
            onClick={() => onEdit(service.id)}
            className="p-2 text-neutral-400 hover:text-neutral-900 hover:bg-neutral-100 
                       rounded-md transition-colors"
            title="Uredi"
          >
            <Pencil size={14} />
          </button>
        </div>
      </td>
    </tr>
  );
}