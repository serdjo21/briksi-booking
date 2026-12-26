"use client";

import { useState, useEffect, useTransition } from "react";
import { X, Loader2, Save } from "lucide-react";
import { ImageUploadZone } from "@/components/admin/services/ImageUploadZone";
import { saveHomeSlide } from "@/app/(admin)/admin/home-slajdovi/actions";
import type { HomeSlide } from "@/data/admin/home-slides";

type Props = {
  slide: HomeSlide | null;
  isOpen: boolean;
  maxOrder: number;
  onClose: () => void;
};

export function SlideFormPanel({ slide, isOpen, maxOrder, onClose }: Props) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  
  const [alt, setAlt] = useState("");
  const [order, setOrder] = useState(0);
  const [active, setActive] = useState(true);
  const [imageData, setImageData] = useState<{ base64: string; contentType: string } | null>(null);
  
  const isEdit = slide !== null;
  
  useEffect(() => {
    if (slide) {
      setAlt(slide.alt);
      setOrder(slide.order);
      setActive(slide.active);
    } else {
      setAlt("");
      setOrder(maxOrder + 1);
      setActive(true);
    }
    setImageData(null);
    setError(null);
  }, [slide, maxOrder, isOpen]);
  
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onClose]);
  
  useEffect(() => {
    if (isOpen) document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);
  
  if (!isOpen) return null;
  
  const handleSubmit = () => {
    setError(null);
    
    startTransition(async () => {
      const result = await saveHomeSlide({
        id: slide?.id,
        alt,
        order,
        active,
        imageBase64: imageData?.base64 ?? null,
        imageContentType: imageData?.contentType ?? null,
      });
      
      if (result.error) {
        setError(result.error);
      } else {
        onClose();
      }
    });
  };
  
  return (
    <>
      <div 
        className="fixed inset-0 bg-black/40 z-40"
        onClick={onClose}
      />
      
      <aside className="fixed top-0 right-0 bottom-0 w-full md:w-[480px] bg-white z-50 
                        shadow-2xl flex flex-col animate-slide-in-right">
        
        <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-neutral-900">
            {isEdit ? "Uredi slajd" : "Novi slajd"}
          </h2>
          <button 
            onClick={onClose}
            className="text-neutral-400 hover:text-neutral-700 p-1 rounded-md hover:bg-neutral-100"
          >
            <X size={22} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          
          <div>
            <label className="block text-xs uppercase tracking-wider text-neutral-500 mb-2 font-semibold">
              Slika {!isEdit && <span className="text-red-600">*</span>}
            </label>
            <ImageUploadZone
              currentImageUrl={slide?.imageUrl ?? null}
              onChange={(data) => setImageData(data)}
              onRemove={() => setImageData(null)}
            />
            <p className="text-xs text-neutral-500 mt-2">
              Hero slajdovi izgledaju najbolje u landscape formatu (16:9). Min. 1920×1080 za retina ekrane.
            </p>
          </div>
          
          <div>
            <label className="block text-xs text-neutral-700 mb-1.5 font-medium">
              Alt tekst <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              placeholder="npr. Briksi salon enterijer"
              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg
                         text-neutral-900 bg-white placeholder:text-neutral-400
                         focus:outline-none focus:border-neutral-400"
            />
          </div>
          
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
              Manji broj = ranije u slideshow-u
            </p>
          </div>
          
          <div className="flex items-center justify-between p-3 bg-neutral-50 rounded-lg">
            <div>
              <div className="text-sm font-medium text-neutral-900">
                Slajd je aktivan
              </div>
              <div className="text-xs text-neutral-600 mt-0.5">
                Aktivni slajdovi se prikazuju na home stranici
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
          
          {error && (
            <div className="px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}
        </div>
        
        <div className="border-t border-neutral-200 px-6 py-4">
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
            {isEdit ? "Sačuvaj promene" : "Dodaj slajd"}
          </button>
        </div>
      </aside>
    </>
  );
}