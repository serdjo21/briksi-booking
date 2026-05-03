"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Pencil, Trash2 } from "lucide-react";
import Image from "next/image";
import type { GalleryImage } from "@/data/admin/gallery";

type Props = {
  image: GalleryImage;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  isPending: boolean;
};

export function SortableGalleryCard({ image, onEdit, onDelete, isPending }: Props) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: image.id });
  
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
        group relative bg-white rounded-xl overflow-hidden border border-neutral-200
        ${isDragging ? "shadow-2xl" : "hover:shadow-md"}
        transition-shadow
      `}
    >
      {/* Slika */}
      <div className="relative aspect-square bg-neutral-100">
        <Image
          src={image.imageUrl}
          alt={image.alt}
          fill
          className="object-cover"
        />
        
        {/* Drag handle — overlay */}
        <button
          {...attributes}
          {...listeners}
          className="absolute top-2 left-2 bg-black/60 hover:bg-black/80 text-white p-1.5 rounded-md
                     cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
          aria-label="Prevuci za promenu redosleda"
        >
          <GripVertical size={14} />
        </button>
        
        {/* Order badge */}
        <div className="absolute top-2 right-2 bg-black/60 text-white text-xs font-medium px-2 py-0.5 rounded-md">
          #{image.order + 1}
        </div>
      </div>
      
      {/* Info i akcije */}
      <div className="p-3">
        <div className="text-xs text-neutral-600 mb-2 line-clamp-2 min-h-[2rem]">
          {image.alt}
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(image.id)}
            disabled={isPending}
            className="flex-1 flex items-center justify-center gap-1.5 px-2 py-1.5 
                       text-xs font-medium text-neutral-700 hover:bg-neutral-100 
                       rounded-md transition-colors disabled:opacity-50"
          >
            <Pencil size={12} />
            Uredi
          </button>
          <button
            onClick={() => onDelete(image.id)}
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