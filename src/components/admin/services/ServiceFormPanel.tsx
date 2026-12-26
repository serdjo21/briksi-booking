"use client";

import { useState, useEffect, useTransition } from "react";
import { X, Loader2, Trash2, Save } from "lucide-react";
import { ImageUploadZone } from "./ImageUploadZone";
import { saveService, softDeleteService } from "@/app/(admin)/admin/usluge/actions";
import type { ServiceWithPrice } from "@/data/admin/services";

type Props = {
  service: ServiceWithPrice | null;  // null = nova usluga
  isOpen: boolean;
  categories: string[];               // postojeće kategorije za autocomplete
  maxOrder: number;                   // za default order kod nove
  onClose: () => void;
};

export function ServiceFormPanel({ service, isOpen, categories, maxOrder, onClose }: Props) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  
  // Form state
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [price, setPrice] = useState(1000);
  const [order, setOrder] = useState(0);
  const [active, setActive] = useState(true);
  const [imageData, setImageData] = useState<{ base64: string; contentType: string } | null>(null);
  const [removeImage, setRemoveImage] = useState(false);
  
  const isEdit = service !== null;
  
  // Reset form kad se otvori za drugu uslugu
  useEffect(() => {
    if (service) {
      setName(service.name);
      setCategory(service.category);
      setDescription(service.description);
      setDurationMinutes(service.durationMinutes);
      setPrice(service.price);
      setOrder(service.order);
      setActive(service.active);
    } else {
      setName("");
      setCategory("");
      setDescription("");
      setDurationMinutes(45);
      setPrice(1000);
      setOrder(maxOrder + 1);
      setActive(true);
    }
    setImageData(null);
    setRemoveImage(false);
    setError(null);
    setConfirmDelete(false);
  }, [service, maxOrder, isOpen]);
  
  // ESC zatvara
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);
  
  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);
  
  if (!isOpen) return null;
  
  const handleSubmit = () => {
    setError(null);
    
    startTransition(async () => {
      const result = await saveService({
        id: service?.id,
        name,
        category,
        description,
        durationMinutes,
        price,
        order,
        active,
        imageBase64: imageData?.base64 ?? null,
        imageContentType: imageData?.contentType ?? null,
        removeImage,
      });
      
      if (result.error) {
        setError(result.error);
      } else {
        onClose();
      }
    });
  };
  
  const handleDelete = () => {
    if (!service) return;
    
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    
    setError(null);
    startTransition(async () => {
      const result = await softDeleteService(service.id);
      if (result.error) {
        setError(result.error);
        setConfirmDelete(false);
      } else {
        onClose();
      }
    });
  };
  
  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/40 z-40 transition-opacity"
        onClick={onClose}
      />
      
      {/* Panel */}
      <aside className="fixed top-0 right-0 bottom-0 w-full md:w-[520px] bg-white z-50 
                        shadow-2xl flex flex-col animate-slide-in-right">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-900">
            {isEdit ? "Uredi uslugu" : "Nova usluga"}
          </h2>
          <button 
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-700 p-1 rounded-md hover:bg-neutral-100"
          >
            <X size={22} />
          </button>
        </div>
        
        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          
          {/* Slika */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-neutral-500 mb-2 font-semibold">
              Slika usluge
            </label>
            <ImageUploadZone
              currentImageUrl={service?.imageUrl ?? null}
              onChange={(data) => {
                setImageData(data);
                setRemoveImage(false);
              }}
              onRemove={() => {
                setImageData(null);
                setRemoveImage(true);
              }}
            />
          </div>
          
          {/* Naziv */}
          <div>
            <label className="block text-xs text-neutral-700 mb-1.5 font-medium">
              Naziv <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="npr. Klasično šišanje"
              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg
                         text-neutral-900 bg-white placeholder:text-neutral-400
                         focus:outline-none focus:border-neutral-400"
            />
          </div>
          
          {/* Kategorija sa autocomplete */}
          <div>
            <label className="block text-xs text-neutral-700 mb-1.5 font-medium">
              Kategorija <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              list="service-categories"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              placeholder="npr. Šišanje, Brada, Boja"
              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg
                         text-neutral-900 bg-white placeholder:text-neutral-400
                         focus:outline-none focus:border-neutral-400"
            />
            <datalist id="service-categories">
              {categories.map(cat => <option key={cat} value={cat} />)}
            </datalist>
            {categories.length > 0 && (
              <p className="text-xs text-neutral-500 mt-1">
                Možeš birati postojeću ili kucati novu
              </p>
            )}
          </div>
          
          {/* Opis */}
          <div>
            <label className="block text-xs text-neutral-700 mb-1.5 font-medium">
              Opis <span className="text-red-600">*</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Kratak opis usluge koji vidi klijent..."
              rows={3}
              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg
                         text-neutral-900 bg-white placeholder:text-neutral-400
                         focus:outline-none focus:border-neutral-400 resize-none"
            />
          </div>
          
          {/* Trajanje + Cijena */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-neutral-700 mb-1.5 font-medium">
                Trajanje (min) <span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                min={5}
                max={480}
                step={5}
                className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg
                           text-neutral-900 bg-white
                           focus:outline-none focus:border-neutral-400"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-700 mb-1.5 font-medium">
                Cena (RSD) <span className="text-red-600">*</span>
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                min={0}
                step={50}
                className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg
                           text-neutral-900 bg-white
                           focus:outline-none focus:border-neutral-400"
              />
            </div>
          </div>
          
          {/* Redosled */}
          <div>
            <label className="block text-xs text-neutral-700 mb-1.5 font-medium">
              Redosled prikaza
            </label>
            <input
              type="number"
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              min={0}
              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg
                         text-neutral-900 bg-white
                         focus:outline-none focus:border-neutral-400"
            />
            <p className="text-xs text-neutral-500 mt-1">
              Manji broj = viši na listi
            </p>
          </div>
          
          {/* Active toggle */}
          <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
            <div>
              <div className="text-sm font-medium text-neutral-900">
                Usluga je aktivna
              </div>
              <div className="text-xs text-neutral-600 mt-0.5">
                Aktivne usluge se prikazuju klijentima na sajtu
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActive(!active)}
              className={`
                relative inline-flex h-6 w-11 items-center rounded-full transition-colors flex-shrink-0
                ${active ? "bg-emerald-500" : "bg-neutral-300"}
              `}
            >
              <span 
                className={`
                  inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                  ${active ? "translate-x-6" : "translate-x-1"}
                `}
              />
            </button>
          </div>
          
          {/* Error */}
          {error && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}
        </div>
        
        {/* Footer */}
        <div className="border-t border-neutral-200 px-6 py-4 space-y-3">
          
          {/* Save */}
          <button
            onClick={handleSubmit}
            disabled={isPending}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 
                       bg-neutral-900 hover:bg-neutral-700 disabled:opacity-50 
                       text-white text-sm font-medium rounded-lg transition-colors"
          >
            {isPending ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}
            {isEdit ? "Sačuvaj promene" : "Kreiraj uslugu"}
          </button>
          
          {/* Delete (samo edit mode) */}
          {isEdit && service?.active && (
            <button
              onClick={handleDelete}
              disabled={isPending}
              className={`
                w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg
                text-sm font-medium border transition-all disabled:opacity-50
                ${confirmDelete 
                  ? "bg-red-600 text-white border-red-600 hover:bg-red-700"
                  : "bg-white text-red-600 border-red-200 hover:bg-red-50"
                }
              `}
            >
              <Trash2 size={14} />
              {confirmDelete 
                ? "Sigurno? Klikni opet za deaktivaciju" 
                : "Deaktiviraj uslugu"
              }
            </button>
          )}
          
          {isEdit && !service?.active && (
            <p className="text-xs text-neutral-500 text-center">
              Usluga je već neaktivna. Možeš je vratiti uključivanjem &quot;Aktivna&quot; toggle-a.
            </p>
          )}
        </div>
      </aside>
    </>
  );
}