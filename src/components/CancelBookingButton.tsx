"use client";

import { useState, useTransition } from "react";
import { X, AlertTriangle } from "lucide-react";
import { cancelBookingAction } from "@/app/(main)/profil/rezervacije/actions";

export function CancelBookingButton({
  bookingId,
  bookingDate,
  startTime,
}: {
  bookingId: string;
  bookingDate: string;
  startTime: string;
}) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Provera 1h pre termina i na klijentu (UX — sakrij dugme ako ne može)
  const [h, m] = startTime.split(":").map(Number);
  const bookingDateTime = new Date(bookingDate);
  bookingDateTime.setHours(h, m, 0, 0);
  const canCancel = bookingDateTime.getTime() - Date.now() > 60 * 60 * 1000;

  if (!canCancel) {
    return (
      <p className="text-[0.6rem] uppercase tracking-[0.2em] text-ink-dim font-semibold">
        Otkazivanje nije moguće manje od 1h pre termina
      </p>
    );
  }

  function handleCancel() {
    setError(null);
    startTransition(async () => {
      const result = await cancelBookingAction(bookingId);
      if (!result.success) {
        setError(result.error ?? "Greška pri otkazivanju.");
        return;
      }
      setShowConfirm(false);
    });
  }

  return (
    <>
      <button
  onClick={() => setShowConfirm(true)}
  className="text-[0.62rem] uppercase tracking-[0.2em] text-ferrari hover:text-ferrari-dark font-semibold transition-colors"
>
  Otkaži rezervaciju
</button>

      {showConfirm && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center"
          onClick={() => !isPending && setShowConfirm(false)}
        >
          <div
            className="bg-canvas w-full max-w-md rounded-t-2xl sm:rounded-2xl p-6 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => !isPending && setShowConfirm(false)}
              disabled={isPending}
              className="absolute top-4 right-4 text-ink-dim hover:text-ink"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-ferrari/10 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-ferrari" />
              </div>
              <div>
                <h3 className="font-bold text-ink text-lg">
                  Otkazati rezervaciju?
                </h3>
                <p className="text-sm text-ink-muted mt-1">
                  Ova radnja se ne može poništiti. Termin će biti oslobođen za druge klijente.
                </p>
              </div>
            </div>

            {error && (
              <div className="mb-4 bg-ferrari/10 border border-ferrari/30 rounded-lg px-4 py-3">
                <p className="text-sm text-ferrari">{error}</p>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowConfirm(false)}
                disabled={isPending}
                className="flex-1 py-3 border border-line text-ink font-semibold uppercase tracking-[0.15em] text-xs rounded-full hover:bg-surface transition-colors disabled:opacity-60"
              >
                Odustani
              </button>
              <button
                onClick={handleCancel}
                disabled={isPending}
                className="flex-1 py-3 bg-ferrari hover:bg-ferrari-dark text-white font-semibold uppercase tracking-[0.15em] text-xs rounded-full transition-colors disabled:opacity-60"
              >
                {isPending ? "Otkazivanje..." : "Da, otkaži"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}