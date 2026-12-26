"use client";

import { useState, useTransition } from "react";
import { Trash2, Clock, CalendarRange, Plus, Loader2 } from "lucide-react";
import { blockSlot, blockRange, deleteBlock } from "./actions";
import type { BlockedSlot } from "@/data/admin/blocks";
import { formatDate, formatDateShort, isPast } from "@/lib/admin/bookings-utils";

type Props = {
  initialBlocks: BlockedSlot[];
};

type Mode = "single" | "range";

export function BlockedSlotsClient({ initialBlocks }: Props) {
  const [mode, setMode] = useState<Mode>("single");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Single block form
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("13:00");
  const [endTime, setEndTime] = useState("14:00");
  const [reason, setReason] = useState("");
  
  // Range form
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [rangeReason, setRangeReason] = useState("");
  
  const handleSingleSubmit = () => {
    setError(null);
    setSuccess(null);
    
    if (!date) {
      setError("Izaberi datum");
      return;
    }
    
    startTransition(async () => {
      const result = await blockSlot({ date, startTime, endTime, reason });
      
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess("Vreme je uspešno blokirano");
        setDate("");
        setReason("");
      }
    });
  };
  
  const handleRangeSubmit = () => {
    setError(null);
    setSuccess(null);
    
    if (!startDate || !endDate) {
      setError("Izaberi oba datuma");
      return;
    }
    
    startTransition(async () => {
      const result = await blockRange({ 
        startDate, 
        endDate, 
        reason: rangeReason 
      });
      
      if (result.error) {
        setError(result.error);
      } else {
        setSuccess(`Blokirano ${result.count} dana`);
        setStartDate("");
        setEndDate("");
        setRangeReason("");
      }
    });
  };
  
  const handleDelete = (blockId: string) => {
    if (!confirm("Sigurno hoćeš da obrišeš ovaj blok?")) return;
    
    startTransition(async () => {
      const result = await deleteBlock(blockId);
      if (result.error) {
        setError(result.error);
      }
    });
  };
  
  // Razdvoji aktivne i prošle blokove
  const activeBlocks = initialBlocks.filter(b => !isPast(b.date));
  const pastBlocks = initialBlocks.filter(b => isPast(b.date));
  
  return (
    <div>
      
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-neutral-900">Blokirana vremena</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Blokiraj termine za pauze, odmore ili druge razloge
        </p>
      </div>
      
      {/* Mode toggle */}
      <div className="mb-4 inline-flex bg-neutral-100 p-1 rounded-lg">
        <button
          onClick={() => { setMode("single"); setError(null); setSuccess(null); }}
          className={`
            flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all
            ${mode === "single" 
              ? "bg-white text-neutral-900 shadow-sm" 
              : "text-neutral-600 hover:text-neutral-900"
            }
          `}
        >
          <Clock size={16} />
          Jedno vreme
        </button>
        <button
          onClick={() => { setMode("range"); setError(null); setSuccess(null); }}
          className={`
            flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all
            ${mode === "range" 
              ? "bg-white text-neutral-900 shadow-sm" 
              : "text-neutral-600 hover:text-neutral-900"
            }
          `}
        >
          <CalendarRange size={16} />
          Period
        </button>
      </div>
      
      {/* Single block forma */}
      {mode === "single" && (
        <div className="bg-white border border-neutral-200 rounded-xl p-5 mb-8">
          <h2 className="text-sm font-semibold text-neutral-900 mb-4">
            Blokiraj jedno vreme
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs text-neutral-600 mb-1.5 font-medium">
                Datum
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg
                           text-neutral-900 bg-white
                           focus:outline-none focus:border-neutral-400"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-neutral-600 mb-1.5 font-medium">
                  Od
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg
                             text-neutral-900 bg-white
                             focus:outline-none focus:border-neutral-400"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-600 mb-1.5 font-medium">
                  Do
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg
                             text-neutral-900 bg-white
                             focus:outline-none focus:border-neutral-400"
                />
              </div>
            </div>
          </div>
          
          <div className="mb-4">
            <label className="block text-xs text-neutral-600 mb-1.5 font-medium">
              Razlog <span className="text-neutral-400">(opciono)</span>
            </label>
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="npr. Pauza za ručak"
              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg
                         text-neutral-900 bg-white placeholder:text-neutral-400
                         focus:outline-none focus:border-neutral-400"
            />
          </div>
          
          <button
            onClick={handleSingleSubmit}
            disabled={isPending}
            className="flex items-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-700 
                       disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {isPending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            Blokiraj vreme
          </button>
        </div>
      )}
      
      {/* Range forma */}
      {mode === "range" && (
        <div className="bg-white border border-neutral-200 rounded-xl p-5 mb-8">
          <h2 className="text-sm font-semibold text-neutral-900 mb-4">
            Blokiraj period (cele dane)
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs text-neutral-600 mb-1.5 font-medium">
                Od datuma
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg
                           text-neutral-900 bg-white
                           focus:outline-none focus:border-neutral-400"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-600 mb-1.5 font-medium">
                Do datuma
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg
                           text-neutral-900 bg-white
                           focus:outline-none focus:border-neutral-400"
              />
            </div>
          </div>
          
          <div className="mb-4">
            <label className="block text-xs text-neutral-600 mb-1.5 font-medium">
              Razlog <span className="text-neutral-400">(opciono)</span>
            </label>
            <input
              type="text"
              value={rangeReason}
              onChange={(e) => setRangeReason(e.target.value)}
              placeholder="npr. Godišnji odmor"
              className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg
                         text-neutral-900 bg-white placeholder:text-neutral-400
                         focus:outline-none focus:border-neutral-400"
            />
          </div>
          
          <button
            onClick={handleRangeSubmit}
            disabled={isPending}
            className="flex items-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-700 
                       disabled:opacity-50 text-white text-sm font-medium rounded-lg transition-colors"
          >
            {isPending ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            Blokiraj period
          </button>
        </div>
      )}
      
      {/* Error / Success */}
      {error && (
        <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm text-emerald-700">
          {success}
        </div>
      )}
      
      {/* Aktivni blokovi */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-neutral-900 mb-3">
          Aktivni blokovi ({activeBlocks.length})
        </h2>
        
        {activeBlocks.length === 0 ? (
          <div className="bg-white border border-neutral-200 rounded-xl p-8 text-center">
            <p className="text-sm text-neutral-500">Nema aktivnih blokova</p>
          </div>
        ) : (
          <div className="bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-100">
            {activeBlocks.map((b) => (
              <BlockRow key={b.id} block={b} onDelete={() => handleDelete(b.id)} disabled={isPending} />
            ))}
          </div>
        )}
      </div>
      
      {/* Prošli blokovi */}
      {pastBlocks.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-neutral-500 mb-3">
            Prošli blokovi ({pastBlocks.length})
          </h2>
          <div className="bg-white border border-neutral-200 rounded-xl divide-y divide-neutral-100 opacity-70">
            {pastBlocks.slice(0, 10).map((b) => (
              <BlockRow key={b.id} block={b} onDelete={() => handleDelete(b.id)} disabled={isPending} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─────── Helper komponenta ───────

function BlockRow({ 
  block, 
  onDelete, 
  disabled 
}: { 
  block: BlockedSlot; 
  onDelete: () => void; 
  disabled: boolean;
}) {
  const isFullDay = block.startTime === "00:00" && block.endTime === "23:59";
  
  return (
    <div className="flex items-center justify-between p-4 hover:bg-neutral-50/50">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-sm font-medium text-neutral-900">
            {formatDate(block.date)}
          </span>
          <span className="text-xs text-neutral-400">
            ({formatDateShort(block.date)})
          </span>
        </div>
        <div className="text-sm text-neutral-600">
          {isFullDay 
            ? "Ceo dan blokiran"
            : `${block.startTime} – ${block.endTime}`
          }
          {block.reason && (
            <span className="text-neutral-500"> · {block.reason}</span>
          )}
        </div>
      </div>
      <button
        onClick={onDelete}
        disabled={disabled}
        className="ml-3 p-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 
                   rounded-lg transition-colors disabled:opacity-50"
        title="Obriši blok"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}