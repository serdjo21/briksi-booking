"use client";

import { useTransition } from "react";
import { Check, X, Loader2, RotateCcw, User, Calendar } from "lucide-react";
import { StarRating } from "./StarRating";
import { approveReview, unapproveReview, deleteReview } from "@/app/(admin)/admin/recenzije/actions";
import { formatDate } from "@/lib/admin/bookings-utils";
import type { ReviewWithRelations } from "@/data/admin/reviews";

type Props = {
  review: ReviewWithRelations;
};

export function ReviewCard({ review }: Props) {
  const [isPending, startTransition] = useTransition();
  
  // Ime klijenta — preferiraj registrovanog usera, fallback na booking
  const clientName = review.users 
    ? `${review.users.firstName} ${review.users.lastName}`
    : review.bookings 
      ? `${review.bookings.firstName} ${review.bookings.lastName}`
      : "Anonimni klijent";
  
  const serviceName = review.bookings?.services?.name;
  const serviceDate = review.bookings?.date;
  
  const handleApprove = () => {
    startTransition(async () => {
      await approveReview(review.id);
    });
  };
  
  const handleUnapprove = () => {
    startTransition(async () => {
      await unapproveReview(review.id);
    });
  };
  
  const handleDelete = () => {
    if (!confirm("Sigurno hoćeš da obrišeš ovu recenziju? Ova akcija se ne može poništiti.")) return;
    
    startTransition(async () => {
      await deleteReview(review.id);
    });
  };
  
  return (
    <div className={`
      bg-white border rounded-xl p-5 transition-all
      ${review.approved 
        ? "border-emerald-200" 
        : "border-amber-300 shadow-sm"
      }
    `}>
      
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <User size={14} className="text-neutral-400" />
            <span className="text-sm font-semibold text-neutral-900">
              {clientName}
            </span>
            {!review.users && (
              <span className="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded">
                gost
              </span>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            <StarRating rating={review.rating} />
            <span className="text-xs text-neutral-500">
              {new Date(review.createdAt).toLocaleDateString("sr-RS", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </span>
          </div>
          
          {serviceName && serviceDate && (
            <div className="flex items-center gap-1.5 mt-1.5 text-xs text-neutral-500">
              <Calendar size={11} />
              {serviceName} · {formatDate(serviceDate)}
            </div>
          )}
        </div>
        
        {/* Status badge */}
        <span className={`
          inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border flex-shrink-0
          ${review.approved 
            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
            : "bg-amber-50 text-amber-700 border-amber-200"
          }
        `}>
          <span className={`w-1.5 h-1.5 rounded-full ${review.approved ? "bg-emerald-500" : "bg-amber-500"}`} />
          {review.approved ? "Odobreno" : "Za odobrenje"}
        </span>
      </div>
      
      {/* Tekst recenzije */}
      <div className="mb-4 text-sm text-neutral-700 leading-relaxed">
        &ldquo;{review.text}&rdquo;
      </div>
      
      {/* Akcije */}
      <div className="flex items-center gap-2 pt-3 border-t border-neutral-100">
        {!review.approved ? (
          <>
            <button
              onClick={handleApprove}
              disabled={isPending}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700
                         disabled:opacity-50 text-white text-xs font-medium rounded-md transition-colors"
            >
              {isPending ? <Loader2 size={12} className="animate-spin" /> : <Check size={12} />}
              Odobri
            </button>
            <button
              onClick={handleDelete}
              disabled={isPending}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-red-50
                         border border-red-200 text-red-600 disabled:opacity-50 
                         text-xs font-medium rounded-md transition-colors"
            >
              <X size={12} />
              Odbij i obriši
            </button>
          </>
        ) : (
          <>
            <button
              onClick={handleUnapprove}
              disabled={isPending}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-neutral-50
                         border border-neutral-200 text-neutral-700 disabled:opacity-50 
                         text-xs font-medium rounded-md transition-colors"
            >
              {isPending ? <Loader2 size={12} className="animate-spin" /> : <RotateCcw size={12} />}
              Povuci odobrenje
            </button>
            <button
              onClick={handleDelete}
              disabled={isPending}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-red-50
                         border border-red-200 text-red-600 disabled:opacity-50 
                         text-xs font-medium rounded-md transition-colors"
            >
              <X size={12} />
              Obriši
            </button>
          </>
        )}
      </div>
    </div>
  );
}