"use client";

import { useState, useEffect, useTransition } from "react";
import { ServiceFormPanel } from "@/components/admin/services/ServiceFormPanel";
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
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { SortableServiceRow } from "@/components/admin/services/SortableServiceRow";
import { ServiceMobileCard } from "@/components/admin/services/ServiceMobileCard";
import { toggleServiceActive, reorderServices } from "./actions";
import type { ServiceWithPrice } from "@/data/admin/services";

type Props = {
  initialServices: ServiceWithPrice[];
  categories: string[];
};

export function ServicesListClient({ initialServices, categories }: Props) {
  const [services, setServices] = useState(initialServices);
  const [isPending, startTransition] = useTransition();
  const [isMobile, setIsMobile] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);
  
  // Sync sa initial kad server-side promijeni (npr. nakon revalidate)
  useEffect(() => {
    setServices(initialServices);
  }, [initialServices]);
  
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  
  const handleToggle = (id: string, active: boolean) => {
    setError(null);
    
    // Optimistic update
    setServices(prev => prev.map(s => s.id === id ? { ...s, active } : s));
    
    startTransition(async () => {
      const result = await toggleServiceActive(id, active);
      if (result.error) {
        setError(result.error);
        // Rollback
        setServices(prev => prev.map(s => s.id === id ? { ...s, active: !active } : s));
      }
    });
  };
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) return;
    
    setError(null);
    
    const oldIndex = services.findIndex(s => s.id === active.id);
    const newIndex = services.findIndex(s => s.id === over.id);
    
    const newServices = arrayMove(services, oldIndex, newIndex);
    
    // Optimistic update
    setServices(newServices);
    
    // Push promjenu na server
    const newOrder = newServices.map((s, i) => ({ id: s.id, order: i }));
    
    startTransition(async () => {
      const result = await reorderServices(newOrder);
      if (result.error) {
        setError(result.error);
        // Rollback
        setServices(services);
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

const editingService = editingId 
  ? services.find(s => s.id === editingId) ?? null
  : null;

const maxOrder = services.length > 0 
  ? Math.max(...services.map(s => s.order))
  : 0;
  return (
    <div>
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-neutral-900">Usluge</h1>
          <p className="text-sm text-neutral-500 mt-1">
            {services.length} usluga ukupno
            {services.filter(s => s.active).length !== services.length && (
              <span className="text-neutral-400">
                {" · "}{services.filter(s => s.active).length} aktivnih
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
          Nova usluga
        </button>
      </div>
      
      {/* Error */}
      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}
      
      {/* Empty state */}
      {services.length === 0 && (
        <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center">
          <p className="text-neutral-500 text-sm mb-4">
            Nema unetih usluga.
          </p>
          <button
            onClick={handleNew}
            className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-700
                       text-white text-sm font-medium rounded-lg transition-colors"
          >
            <Plus size={16} />
            Dodaj prvu uslugu
          </button>
        </div>
      )}
      
      {/* Lista */}
      {services.length > 0 && (
        <>
          {/* Desktop tabela sa drag-and-drop */}
          {!isMobile && (
            <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <table className="w-full">
                  <thead className="bg-neutral-50 border-b border-neutral-200">
                    <tr>
                      <th className="w-10"></th>
                      <th className="px-3 py-3 text-left text-xs font-semibold text-neutral-700 uppercase tracking-wider w-16">
                        Slika
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                        Naziv
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                        Trajanje
                      </th>
                      <th className="px-3 py-3 text-right text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                        Cena
                      </th>
                      <th className="px-3 py-3 text-left text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-3 py-3 text-right text-xs font-semibold text-neutral-700 uppercase tracking-wider">
                        Akcije
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <SortableContext
                      items={services.map(s => s.id)}
                      strategy={verticalListSortingStrategy}
                    >
                      {services.map(service => (
                        <SortableServiceRow
                          key={service.id}
                          service={service}
                          onEdit={handleEdit}
                          onToggle={handleToggle}
                          isPending={isPending}
                        />
                      ))}
                    </SortableContext>
                  </tbody>
                </table>
              </DndContext>
            </div>
          )}
          
          {/* Mobile kartice */}
          {isMobile && (
            <div className="bg-white rounded-xl border border-neutral-200 divide-y divide-neutral-100">
              {services.map(service => (
                <ServiceMobileCard
                  key={service.id}
                  service={service}
                  onEdit={handleEdit}
                  onToggle={handleToggle}
                  isPending={isPending}
                />
              ))}
            </div>
          )}
        </>
      )}
      <ServiceFormPanel
  service={editingService}
  isOpen={isFormOpen}
  categories={categories}
  maxOrder={maxOrder}
  onClose={handleCloseForm}
/>
    </div>
    
  );
}