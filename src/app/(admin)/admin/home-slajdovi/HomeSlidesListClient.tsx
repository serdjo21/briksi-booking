"use client";

import { useState, useEffect, useTransition } from "react";
import { Plus } from "lucide-react";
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
import { SortableSlideCard } from "@/components/admin/home-slides/SortableSlideCard";
import { SlideFormPanel } from "@/components/admin/home-slides/SlideFormPanel";
import { reorderHomeSlides, deleteHomeSlide, toggleHomeSlideActive } from "./actions";
import type { HomeSlide } from "@/data/admin/home-slides";

type Props = {
  initialSlides: HomeSlide[];
};

export function HomeSlidesListClient({ initialSlides }: Props) {
  const [slides, setSlides] = useState(initialSlides);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  useEffect(() => {
    setSlides(initialSlides);
  }, [initialSlides]);
  
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    
    setError(null);
    
    const oldIndex = slides.findIndex(s => s.id === active.id);
    const newIndex = slides.findIndex(s => s.id === over.id);
    
    const newSlides = arrayMove(slides, oldIndex, newIndex);
    setSlides(newSlides);
    
    const newOrder = newSlides.map((s, i) => ({ id: s.id, order: i }));
    
    startTransition(async () => {
      const result = await reorderHomeSlides(newOrder);
      if (result.error) {
        setError(result.error);
        setSlides(slides);
      }
    });
  };
  
  const handleToggle = (id: string, active: boolean) => {
    setError(null);
    setSlides(prev => prev.map(s => s.id === id ? { ...s, active } : s));
    
    startTransition(async () => {
      const result = await toggleHomeSlideActive(id, active);
      if (result.error) {
        setError(result.error);
        setSlides(prev => prev.map(s => s.id === id ? { ...s, active: !active } : s));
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
    if (!confirm("Sigurno hoćeš da obrišeš ovaj slajd?")) return;
    
    setError(null);
    startTransition(async () => {
      const result = await deleteHomeSlide(id);
      if (result.error) {
        setError(result.error);
      }
    });
  };
  
  const editingSlide = editingId 
    ? slides.find(s => s.id === editingId) ?? null
    : null;
  
  const maxOrder = slides.length > 0 
    ? Math.max(...slides.map(s => s.order))
    : 0;
  
  const activeCount = slides.filter(s => s.active).length;
  
  return (
    <div>
      
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Home slajdovi</h1>
          <p className="text-sm text-neutral-500 mt-1">
            {slides.length} {slides.length === 1 ? "slajd" : "slajdova"}
            {slides.length > 0 && (
              <span className="text-neutral-400">
                {" · "}{activeCount} aktivnih
              </span>
            )}
          </p>
        </div>
        
        <button
          onClick={handleNew}
          className="flex items-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-700
                     text-white text-sm font-medium rounded-lg transition-colors"
        >
          <Plus size={16} />
          Novi slajd
        </button>
      </div>
      
      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}
      
      {slides.length === 0 && (
        <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center">
          <p className="text-neutral-500 text-sm mb-4">
            Nema slajdova na home stranici.
          </p>
          <button
            onClick={handleNew}
            className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-700
                       text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Plus size={16} />
            Dodaj prvi slajd
          </button>
        </div>
      )}
      
      {slides.length > 0 && (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={slides.map(s => s.id)}
            strategy={rectSortingStrategy}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {slides.map(slide => (
                <SortableSlideCard
                  key={slide.id}
                  slide={slide}
                  onEdit={handleEdit}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                  isPending={isPending}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
      
      <SlideFormPanel
        slide={editingSlide}
        isOpen={isFormOpen}
        maxOrder={maxOrder}
        onClose={handleCloseForm}
      />
    </div>
  );
}