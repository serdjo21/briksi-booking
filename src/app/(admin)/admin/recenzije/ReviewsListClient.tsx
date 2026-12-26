"use client";

import { useState, useMemo } from "react";
import { Star } from "lucide-react";
import { ReviewCard } from "@/components/admin/reviews/ReviewCard";
import type { ReviewWithRelations } from "@/data/admin/reviews";

type Tab = "pending" | "approved" | "all";

type Props = {
  initialReviews: ReviewWithRelations[];
};

export function ReviewsListClient({ initialReviews }: Props) {
  const [tab, setTab] = useState<Tab>("pending");
  
  const counts = useMemo(() => ({
    pending: initialReviews.filter(r => !r.approved).length,
    approved: initialReviews.filter(r => r.approved).length,
    all: initialReviews.length,
  }), [initialReviews]);
  
  const filtered = useMemo(() => {
    if (tab === "pending") return initialReviews.filter(r => !r.approved);
    if (tab === "approved") return initialReviews.filter(r => r.approved);
    return initialReviews;
  }, [initialReviews, tab]);
  
  // Average rating
  const approvedReviews = initialReviews.filter(r => r.approved);
  const avgRating = approvedReviews.length > 0
    ? approvedReviews.reduce((sum, r) => sum + r.rating, 0) / approvedReviews.length
    : 0;
  
  return (
    <div>
      
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-neutral-900">Recenzije</h1>
        <p className="text-sm text-neutral-500 mt-1">
          Pregled i odobravanje recenzija od klijenata
        </p>
      </div>
      
      {/* Stats */}
      {approvedReviews.length > 0 && (
        <div className="bg-white border border-neutral-200 rounded-xl p-4 mb-6 flex items-center gap-6">
          <div>
            <div className="flex items-center gap-2">
              <Star size={20} className="fill-amber-400 text-amber-400" strokeWidth={1.5} />
              <span className="text-2xl font-semibold text-neutral-900">
                {avgRating.toFixed(1)}
              </span>
              <span className="text-sm text-neutral-500">/ 5</span>
            </div>
            <div className="text-xs text-neutral-500 mt-0.5">
              prosečna ocjena
            </div>
          </div>
          <div className="h-10 w-px bg-neutral-200" />
          <div>
            <div className="text-2xl font-semibold text-neutral-900">
              {approvedReviews.length}
            </div>
            <div className="text-xs text-neutral-500 mt-0.5">
              {approvedReviews.length === 1 ? "odobrena recenzija" : "odobrenih recenzija"}
            </div>
          </div>
        </div>
      )}
      
      {/* Tabovi */}
      <div className="border-b border-neutral-200 mb-6 -mt-2">
        <div className="flex gap-1">
          <TabButton 
            active={tab === "pending"} 
            onClick={() => setTab("pending")}
            count={counts.pending}
            highlight={counts.pending > 0}
          >
            Za odobrenje
          </TabButton>
          <TabButton 
            active={tab === "approved"} 
            onClick={() => setTab("approved")}
            count={counts.approved}
          >
            Odobrene
          </TabButton>
          <TabButton 
            active={tab === "all"} 
            onClick={() => setTab("all")}
            count={counts.all}
          >
            Sve
          </TabButton>
        </div>
      </div>
      
      {/* Lista */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-neutral-200 p-12 text-center">
          <p className="text-neutral-500 text-sm">
            {tab === "pending" && "Nema recenzija za odobrenje."}
            {tab === "approved" && "Nema odobrenih recenzija."}
            {tab === "all" && "Još nema recenzija."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(review => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}
    </div>
  );
}

// ─────── Helper komponenta ───────

function TabButton({ 
  active, 
  onClick, 
  count, 
  children,
  highlight = false,
}: { 
  active: boolean; 
  onClick: () => void; 
  count: number; 
  children: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors
        ${active 
          ? "border-neutral-900 text-neutral-900" 
          : "border-transparent text-neutral-500 hover:text-neutral-900"
        }
      `}
    >
      <span className="flex items-center gap-2">
        {children}
        {count > 0 && (
          <span className={`
            inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-xs font-semibold
            ${active 
              ? "bg-neutral-900 text-white"
              : highlight
                ? "bg-amber-100 text-amber-700"
                : "bg-neutral-100 text-neutral-600"
            }
          `}>
            {count}
          </span>
        )}
      </span>
    </button>
  );
}