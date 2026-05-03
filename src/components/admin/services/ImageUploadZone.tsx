"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Upload, X, Loader2, Image as ImageIcon } from "lucide-react";
import { compressImage, validateImageFile } from "@/lib/image-compress";

type Props = {
  currentImageUrl: string | null;
  onChange: (data: { base64: string; contentType: string } | null) => void;
  onRemove: () => void;
};

export function ImageUploadZone({ currentImageUrl, onChange, onRemove }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [compressedSize, setCompressedSize] = useState<number | null>(null);
  
  const displayUrl = preview || currentImageUrl;
  
  const handleFile = async (file: File) => {
    setError(null);
    
    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    
    setIsCompressing(true);
    
    try {
      const result = await compressImage(file);
      
      // Preview
      const previewUrl = `data:${result.contentType};base64,${result.base64}`;
      setPreview(previewUrl);
      setCompressedSize(result.sizeKB);
      
      // Notify parent
      onChange({ base64: result.base64, contentType: result.contentType });
    } catch (err) {
      console.error(err);
      setError("Greška pri obradi slike");
    } finally {
      setIsCompressing(false);
    }
  };
  
  const handleRemove = () => {
    setPreview(null);
    setCompressedSize(null);
    onRemove();
    if (inputRef.current) inputRef.current.value = "";
  };
  
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) await handleFile(file);
  };
  
  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
        className="hidden"
      />
      
      {/* Preview ili upload zone */}
      {displayUrl ? (
        <div className="relative group">
          <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-neutral-100 border border-neutral-200">
            <Image
              src={displayUrl}
              alt="Preview"
              fill
              className="object-cover"
              unoptimized={preview !== null}  // base64 ne ide kroz Next image optimizer
            />
          </div>
          
          <div className="flex items-center justify-between mt-2">
            <div className="text-xs text-neutral-500">
              {compressedSize ? `Kompresovano: ${compressedSize} KB` : "Trenutna slika"}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="text-xs text-neutral-700 hover:text-neutral-900 font-medium"
              >
                Zameni
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="text-xs text-red-600 hover:text-red-700 font-medium"
              >
                Ukloni
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          disabled={isCompressing}
          className="w-full py-12 px-4 border-2 border-dashed border-neutral-300 hover:border-neutral-400
                     rounded-lg flex flex-col items-center gap-2 transition-colors
                     bg-neutral-50/50 hover:bg-neutral-50 disabled:opacity-50"
        >
          {isCompressing ? (
            <>
              <Loader2 size={24} className="text-neutral-400 animate-spin" />
              <span className="text-sm text-neutral-600">Obrađujem sliku...</span>
            </>
          ) : (
            <>
              <Upload size={24} className="text-neutral-400" />
              <span className="text-sm text-neutral-700 font-medium">
                Klikni ili prevuci sliku
              </span>
              <span className="text-xs text-neutral-500">
                Max 10 MB · JPG, PNG, WEBP
              </span>
            </>
          )}
        </button>
      )}
      
      {error && (
        <div className="mt-2 px-3 py-2 bg-red-50 border border-red-200 rounded-md text-xs text-red-700">
          {error}
        </div>
      )}
    </div>
  );
}