"use client";

import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";
import { formatBookingDate, formatPrice, toDateString } from "@/lib/format";
import { createBookingAction } from "@/app/(main)/zakazi/actions";
import { BookingCalendar } from "@/components/BookingCalendar";
import { useFormStatus } from "react-dom";

type Service = {
  id: string;
  name: string;
  category: string;
  description: string;
  durationMinutes: number;
  price: string;
};

type UserInfo = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

type Slot = {
  start: string;
  end: string;
  available: boolean;
  reason: "past" | "blocked" | "booked" | null;
};

export function BookingFlow({
  services,
  closedDays,
  userInfo,
  error,
}: {
  services: Service[];
  closedDays: number[];
  userInfo: UserInfo | null;
  error?: string;
}) {
  const [step, setStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<{
    start: string;
    end: string;
  } | null>(null);

  // Podignuto u parent da preživi navigaciju između koraka
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const errorMessages: Record<string, string> = {
    invalid: "Proverite unete podatke i pokušajte ponovo.",
    conflict: "Izabrani termin je u međuvremenu rezervisan. Molimo izaberite drugi.",
    server: "Došlo je do greške na serveru. Molimo pokušajte ponovo.",
  };

  

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="px-6 pt-12 mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-ink leading-[1.05]">
          Zakazivanje termina
        </h1>
      </div>

      {/* Step indicator */}
      <div className="px-6 mb-8">
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((n) => {
            const isActive = step === n;
            const isDone = step > n;
            return (
              <div key={n} className="flex items-center flex-1">
                <div
                  className={`w-8 h-8 flex items-center justify-center text-xs font-bold transition-colors rounded-full ${
                    isActive
                      ? "bg-ferrari text-white"
                      : isDone
                      ? "bg-ink text-canvas"
                      : "bg-surface text-ink-dim border border-line"
                  }`}
                >
                  {isDone ? <Check className="w-4 h-4" /> : n}
                </div>
                {n < 3 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 transition-colors ${
                      isDone ? "bg-ink" : "bg-line"
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {error && (
        <div className="px-6 mb-4">
          <div className="bg-ferrari/10 border border-ferrari/30 rounded-lg px-4 py-3">
            <p className="text-sm text-ferrari">
              {errorMessages[error] ?? "Došlo je do greške."}
            </p>
          </div>
        </div>
      )}

      {/* Step 1 */}
      {step === 1 && (
        <Step1
          services={services}
          selected={selectedService}
          onSelect={(s) => {
            setSelectedService(s);
            setStep(2);
          }}
        />
      )}

      {/* Step 2 */}
      {step === 2 && selectedService && (
        <Step2
          service={selectedService}
          closedDays={closedDays}
          selectedDate={selectedDate}
          selectedSlot={selectedSlot}
          slots={slots}
          slotsLoading={slotsLoading}
          onDateChange={setSelectedDate}
          onSlotsChange={setSlots}
          onSlotsLoadingChange={setSlotsLoading}
          onSlotSelect={(slot) => {
            setSelectedSlot(slot);
            setStep(3);
          }}
          onBack={() => setStep(1)}
        />
      )}

      {/* Step 3 */}
      {step === 3 && selectedService && selectedDate && selectedSlot && (
        <Step3
          service={selectedService}
          date={selectedDate}
          slot={selectedSlot}
          userInfo={userInfo}
          onBack={() => setStep(2)}
        />
      )}
    </div>
  );
}

/* ─────────────── STEP 1 ─────────────── */

function Step1({
  services,
  selected,
  onSelect,
}: {
  services: Service[];
  selected: Service | null;
  onSelect: (s: Service) => void;
}) {
  const grouped = useMemo(() => {
    const map = new Map<string, Service[]>();
    services.forEach((s) => {
      const arr = map.get(s.category) ?? [];
      arr.push(s);
      map.set(s.category, arr);
    });
    return Array.from(map.entries());
  }, [services]);

  return (
    <div>
      <div className="px-6 mb-4">
        <p className="text-[0.6rem] tracking-[0.25em] uppercase text-ink-dim font-semibold">
          Korak 1 · Izbor usluge
        </p>
      </div>
      {grouped.map(([category, list]) => (
        <div key={category} className="mb-6">
          <p className="px-6 text-[0.6rem] tracking-[0.25em] uppercase text-ink-dim font-semibold mb-3">
            {category}
          </p>
          <div className="border-t border-line">
            {list.map((s) => {
              const isActive = selected?.id === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => onSelect(s)}
                  className={`w-full text-left flex items-start justify-between gap-4 px-6 py-4 border-b border-line transition-colors ${
                    isActive
                      ? "bg-surface-elevated"
                      : "hover:bg-surface"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-ink">{s.name}</p>
                    <p className="text-[0.65rem] uppercase tracking-[0.15em] text-ink-dim mt-1 font-semibold">
                      {s.durationMinutes} min
                    </p>
                  </div>
                  <div className="flex items-baseline gap-1.5 shrink-0">
                    <p className="font-bold text-ink tabular-nums">
                      {formatPrice(s.price)}
                    </p>
                    <p className="text-[0.6rem] uppercase tracking-[0.15em] text-ink-dim font-semibold">
                      RSD
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─────────────── STEP 2 ─────────────── */

function Step2({
  service,
  closedDays,
  selectedDate,
  selectedSlot,
  slots,
  slotsLoading,
  onDateChange,
  onSlotsChange,
  onSlotsLoadingChange,
  onSlotSelect,
  onBack,
}: {
  service: Service;
  closedDays: number[];
  selectedDate: Date | null;
  selectedSlot: { start: string; end: string } | null;
  slots: Slot[];
  slotsLoading: boolean;
  onDateChange: (d: Date) => void;
  onSlotsChange: (s: Slot[]) => void;
  onSlotsLoadingChange: (loading: boolean) => void;
  onSlotSelect: (s: { start: string; end: string }) => void;
  onBack: () => void;
}) {
  const fetchSlots = async (date: Date) => {
    onSlotsLoadingChange(true);
    onDateChange(date);
    try {
      const dateStr = toDateString(date);
      const res = await fetch(
        `/api/slots?date=${dateStr}&serviceId=${service.id}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      onSlotsChange(data.slots);
    } catch {
      onSlotsChange([]);
    } finally {
      onSlotsLoadingChange(false);
    }
  };

  const allUnavailable = slots.length > 0 && slots.every((s) => !s.available);

  return (
    <div>
      <div className="px-6 mb-6 flex items-center justify-between">
        <div>
          <p className="text-[0.6rem] tracking-[0.25em] uppercase text-ink-dim font-semibold">
            Korak 2 · Datum i vreme
          </p>
          <p className="text-sm text-ink-muted mt-1">
            {service.name} · {service.durationMinutes} min
          </p>
        </div>
        <button
          onClick={onBack}
          className="text-[0.62rem] uppercase tracking-[0.2em] text-ink-dim font-semibold flex items-center gap-1 hover:text-ink transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Nazad
        </button>
      </div>

      {/* Mesečni kalendar */}
      <BookingCalendar
        closedDays={closedDays}
        selectedDate={selectedDate}
        onSelect={fetchSlots}
        daysAhead={60}
      />

      {/* Slots */}
      {selectedDate && (
        <div className="px-6 mt-8">
          <p className="text-[0.6rem] tracking-[0.25em] uppercase text-ink-dim font-semibold mb-3">
            Dostupni termini · {formatBookingDate(selectedDate)}
          </p>
          {slotsLoading ? (
            <p className="text-sm text-ink-muted py-8 text-center">
              Učitavanje termina...
            </p>
          ) : slots.length === 0 ? (
            <p className="text-sm text-ink-muted py-8 text-center">
              Salon je zatvoren izabranog dana.
            </p>
          ) : allUnavailable ? (
            <p className="text-sm text-ink-muted py-8 text-center">
              Nema slobodnih termina za izabrani datum.
            </p>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {slots.map((slot) => {
                const isSelected = selectedSlot?.start === slot.start;
                const isUnavailable = !slot.available;
                return (
                  <button
                    key={slot.start}
                    disabled={isUnavailable}
                    onClick={() =>
                      onSlotSelect({ start: slot.start, end: slot.end })
                    }
                    className={`py-3 text-sm font-semibold tabular-nums rounded-full border transition-colors ${
                      isUnavailable
                        ? "bg-transparent text-ink-dim/40 border-line line-through cursor-not-allowed"
                        : isSelected
                        ? "bg-ink text-canvas border-ink"
                        : "bg-surface text-ink border-line hover:border-line-bright"
                    }`}
                  >
                    {slot.start}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ─────────────── STEP 3 ─────────────── */

function Step3({
  service,
  date,
  slot,
  userInfo,
  onBack,
}: {
  service: Service;
  date: Date;
  slot: { start: string; end: string };
  userInfo: UserInfo | null;
  onBack: () => void;
}) {
  return (
    <div>
      <div className="px-6 mb-4 flex items-center justify-between">
        <p className="text-[0.6rem] tracking-[0.25em] uppercase text-ink-dim font-semibold">
          Korak 3 · Potvrda
        </p>
        <button
          onClick={onBack}
          className="text-[0.62rem] uppercase tracking-[0.2em] text-ink-dim font-semibold flex items-center gap-1 hover:text-ink transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Nazad
        </button>
      </div>

      {/* Summary */}
      <div className="px-6 mb-6">
        <div className="bg-surface border border-line rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full border border-line-bright/40" />
          <div className="absolute -top-2 -right-2 w-24 h-24 rounded-full border border-ferrari/20" />

          <div className="relative">
            <p className="text-[0.6rem] uppercase tracking-[0.25em] text-ink-dim mb-3">
              Pregled rezervacije
            </p>
            <p className="text-xl font-bold text-ink leading-tight">
              {formatBookingDate(date)} u {slot.start}
            </p>
            <p className="text-sm text-ink-muted mt-2">
              {service.name} · {service.durationMinutes} min ·{" "}
              <span className="text-ink font-semibold">
                {formatPrice(service.price)} RSD
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Form */}
      <form action={createBookingAction} className="px-6 space-y-4">
        <input type="hidden" name="serviceId" value={service.id} />
        <input type="hidden" name="date" value={toDateString(date)} />
        <input type="hidden" name="startTime" value={slot.start} />
        <input type="hidden" name="endTime" value={slot.end} />

        <div className="grid grid-cols-2 gap-3">
          <Input
            name="firstName"
            label="Ime"
            defaultValue={userInfo?.firstName}
            required
          />
          <Input
            name="lastName"
            label="Prezime"
            defaultValue={userInfo?.lastName}
            required
          />
        </div>

        <Input
          name="email"
          label="Email adresa"
          type="email"
          defaultValue={userInfo?.email}
          required
        />
        <Input
          name="phone"
          label="Broj telefona"
          type="tel"
          defaultValue={userInfo?.phone}
          required
        />

        <div>
          <label className="block text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ink-dim mb-2">
            Napomena (opciono)
          </label>
          <textarea
            name="note"
            rows={3}
            placeholder="Posebni zahtevi, alergije i slično."
            className="w-full px-4 py-3 bg-surface-elevated border border-line rounded-xl text-ink placeholder:text-ink-dim focus:border-ferrari focus:outline-none transition-colors resize-none"
          />
        </div>

        <SubmitButton />

        <p className="text-xs text-ink-dim text-center pt-2">
          Potvrda rezervacije biće poslata na Vašu email adresu nakon odobrenja.
        </p>
      </form>
    </div>
  );
}

function Input({
  name,
  label,
  type = "text",
  defaultValue,
  required,
}: {
  name: string;
  label: string;
  type?: string;
  defaultValue?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="block text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-ink-dim mb-2"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        className="w-full px-4 py-3 bg-surface-elevated border border-line rounded-xl text-ink placeholder:text-ink-dim focus:border-ferrari focus:outline-none transition-colors"
      />
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full bg-ferrari hover:bg-ferrari-dark text-white py-4 mt-2 font-semibold uppercase tracking-[0.15em] text-xs transition-colors rounded-full flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-ferrari"
    >
      {pending ? (
        <>
          <span className="inline-block w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
          Zakazivanje...
        </>
      ) : (
        <>
          Potvrdite rezervaciju <ChevronRight className="w-4 h-4" />
        </>
      )}
    </button>
  );
}