"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import type { HomeSlide } from "@/data/admin/home-slides";

type Props = {
  slide: HomeSlide;
  onEdit: (id: string) => void;
  onToggle: (id: string, active: boolean) => void;
  onDelete: (id: string) => void;
  isPending: boolean;
};

export function SortableSlideCard({ slide, onEdit, onToggle, onDelete, isPending }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: slide.id });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 0,
    opacity: isDragging ? 0.5 : 1,
  };
  
  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        group relative bg-white rounded-xl overflow-hidden border transition-all
        ${slide.active ? "border-neutral-200" : "border-neutral-200 opacity-60"}
        ${isDragging ? "shadow-2xl" : "hover:shadow-md"}
      `}
    >
      {/* Slika — landscape ratio za hero slajdove */}
      <div className="relative aspect-[16/9] bg-neutral-100">
        <Image
          src={slide.imageUrl}
          alt={slide.alt}
          fill
          className="object-cover"
        />
        
        <button
          {...attributes}
          {...listeners}
          className="absolute top-2 left-2 bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-md
                     cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
          aria-label="Prevuci"
        >
          <GripVertical size={14} />
        </button>
        
        <div className="absolute top-2 right-2 bg-black/60 text-white text-xs font-medium px-2 py-0.5 rounded-md">
          #{slide.order + 1}
        </div>
        
        {!slide.active && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="bg-neutral-900/80 text-white text-xs font-medium px-3 py-1 rounded-md">
              Sakriveno
            </span>
          </div>
        )}
      </div>
      
      {/* Info i akcije */}
      <div className="p-3">
        <div className="text-xs text-neutral-600 mb-3 line-clamp-2 min-h-[2rem]">
          {slide.alt}
        </div>
        
        <div className="flex items-center gap-2">
          {/* Toggle aktivno */}
          <button
            onClick={() => onToggle(slide.id, !slide.active)}
            disabled={isPending}
            className={`
              relative inline-flex h-5 w-9 items-center rounded-full transition-colors flex-shrink-0
              ${slide.active ? "bg-emerald-500" : "bg-neutral-300"}
              ${isPending ? "opacity-50" : "cursor-pointer"}
            `}
            title={slide.active ? "Sakrij" : "Prikaži"}
          >
            <span 
              className={`
                inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform
                ${slide.active ? "translate-x-5" : "translate-x-1"}
              `}
            />
          </button>
          
          <button
            onClick={() => onEdit(slide.id)}
            disabled={isPending}
            className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 
                       text-xs font-medium text-neutral-700 hover:bg-neutral-100 
                       rounded-md transition-colors disabled:opacity-50"
          >
            <Pencil size={12} />
            Uredi
          </button>
          <button
            onClick={() => onDelete(slide.id)}
            disabled={isPending}
            className="flex items-center justify-center px-2 py-1.5 
                       text-xs font-medium text-red-600 hover:bg-red-50 
                       rounded-md transition-colors disabled:opacity-50"
            aria-label="Obriši"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}