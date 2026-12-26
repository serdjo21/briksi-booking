"use client";

import { useState, useEffect, useTransition } from "react";
import { Plus, AlertTriangle } from "lucide-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableGalleryCard } from "@/components/admin/gallery/SortableGalleryCard";
import { GalleryFormPanel } from "@/components/admin/gallery/GalleryFormPanel";
import { reorderGalleryImages, deleteGalleryImage } from "./actions";
import type { GalleryImage } from "@/data/admin/gallery";

const RECOMMENDED_LIMIT = 6;

type Props = {
  initialImages: GalleryImage[];
};

export function GalleryListClient({ initialImages }: Props) {
  const [images, setImages] = useState(initialImages);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  useEffect(() => {
    setImages(initialImages);
  }, [initialImages]);
  
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    
    setError(null);
    
    const oldIndex = images.findIndex(s => s.id === active.id);
    const newIndex = images.findIndex(s => s.id === over.id);
    
    const newImages = arrayMove(images, oldIndex, newIndex);
    setImages(newImages);
    
    const newOrder = newImages.map((s, i) => ({ id: s.id, order: i }));
    
    startTransition(async () => {
      const result = await reorderGalleryImages(newOrder);
      if (result.error) {
        setError(result.error);
        setImages(images);
      }
    });
  };
  
  const handleEdit = (id: string) => {
    setEditingId(id);
    setIsFormOpen(true);
  };
  
  const handleNew = () => {
    setEditingId(null);
    setIsFormOpen(true);
  };
  
  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
  };
  
  const handleDelete = (id: string) => {
    if (!confirm("Sigurno hoćeš da obrišeš ovu sliku iz galerije?")) return;
    
    setError(null);
    startTransition(async () => {
      const result = await deleteGalleryImage(id);
      if (result.error) {
        setError(result.error);
      }
    });
  };
  
  const editingImage = editingId 
    ? images.find(s => s.id === editingId) ?? null
    : null;
  
  const maxOrder = images.length > 0 
    ? Math.max(...images.map(s => s.order))
    : 0;
  
  const aboveLimit = images.length >= RECOMMENDED_LIMIT;
  
  return (
    <div>
      
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Galerija</h1>
          <p className="text-sm text-neutral-500 mt-1">
            {images.length} {images.length === 1 ? "slika" : "slika"} u galeriji
          </p>
        </div>
        
        <button
          onClick={handleNew}
          className="flex items-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-700
                     text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus size={16} />
          Dodaj sliku
        </button>
      </div>
      
      {/* Limit warning */}
      {aboveLimit && (
        <div className="mb-4 px-4 py-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2">
          <AlertTriangle size={16} className="text-amber-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-amber-900">
            <strong>Preporuka:</strong> Galerija najbolje izgleda sa 5-6 slika. 
            Imaš {images.length} — razmotri brisanje starih slika prije dodavanja novih.
          </div>
        </div>
      )}
      
      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}
      
      {/* Empty state */}
      {images.length === 0 && (
        <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center">
          <p className="text-neutral-500 text-sm mb-4">
            Galerija je prazna.
          </p>
          <button
            onClick={handleNew}
            className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-700
                       text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Plus size={16} />
            Dodaj prvu sliku
          </button>
        </div>
      )}
      
      {/* Grid */}
      {images.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={images.map(s => s.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map(image => (
                <SortableGalleryCard
                  key={image.id}
                  image={image}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  isPending={isPending}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
      
      <GalleryFormPanel
        image={editingImage}
        isOpen={isFormOpen}
        maxOrder={maxOrder}
        onClose={handleCloseForm}
      />
    </div>
  );
}