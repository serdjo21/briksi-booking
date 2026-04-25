"use client";

import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight, Check } from "lucide-react";
import { formatBookingDate, formatPrice, toDateString } from "@/lib/format";
import { createBookingAction } from "@/app/(main)/zakazi/actions";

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

  const errorMessages: Record<string, string> = {
    invalid: "Provjeri podatke i pokušaj ponovo.",
    conflict: "Termin je upravo zauzet. Izaberi drugi.",
    server: "Greška na serveru. Pokušaj ponovo.",
  };

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="px-6 pt-12 mb-6">
        <p className="text-[0.62rem] tracking-[0.25em] uppercase text-ferrari mb-2">
          Rezervacija
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-black">
          Zakaži termin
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
                  className={`w-8 h-8 flex items-center justify-center text-xs font-bold transition-colors ${
                    isActive
                      ? "bg-ferrari text-white"
                      : isDone
                      ? "bg-black text-white"
                      : "bg-neutral-200 text-neutral-500"
                  }`}
                >
                  {isDone ? <Check className="w-4 h-4" /> : n}
                </div>
                {n < 3 && (
                  <div
                    className={`flex-1 h-0.5 mx-2 ${
                      isDone ? "bg-black" : "bg-neutral-200"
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
          <p className="text-sm text-ferrari">
            {errorMessages[error] ?? "Greška."}
          </p>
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
          onDateChange={setSelectedDate}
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
        <p className="text-[0.62rem] tracking-[0.25em] uppercase text-neutral-500 font-semibold">
          Korak 1 · Izaberi uslugu
        </p>
      </div>
      {grouped.map(([category, list]) => (
        <div key={category} className="mb-6">
          <p className="px-6 text-[0.62rem] tracking-[0.2em] uppercase text-neutral-400 font-semibold mb-2">
            {category}
          </p>
          <div className="border-t border-neutral-200">
            {list.map((s) => {
              const isActive = selected?.id === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => onSelect(s)}
                  className={`w-full text-left flex items-start justify-between gap-4 px-6 py-4 border-b border-neutral-200 transition-colors ${
                    isActive ? "bg-neutral-50" : "hover:bg-neutral-50"
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-black">{s.name}</p>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      {s.durationMinutes} min
                    </p>
                  </div>
                  <p className="font-bold text-black tabular-nums shrink-0">
                    {formatPrice(s.price)} RSD
                  </p>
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
  onDateChange,
  onSlotSelect,
  onBack,
}: {
  service: Service;
  closedDays: number[];
  selectedDate: Date | null;
  selectedSlot: { start: string; end: string } | null;
  onDateChange: (d: Date) => void;
  onSlotSelect: (s: { start: string; end: string }) => void;
  onBack: () => void;
}) {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(false);

  const days = useMemo(() => {
    const arr: Date[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      arr.push(d);
    }
    return arr;
  }, []);

  const fetchSlots = async (date: Date) => {
    setLoading(true);
    onDateChange(date);
    try {
      const dateStr = toDateString(date);
      const res = await fetch(
        `/api/slots?date=${dateStr}&serviceId=${service.id}`,
        { cache: "no-store" }
      );
      const data = await res.json();
      setSlots(data.slots);
    } catch {
      setSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const allUnavailable = slots.length > 0 && slots.every((s) => !s.available);

  return (
    <div>
      <div className="px-6 mb-4 flex items-center justify-between">
        <div>
          <p className="text-[0.62rem] tracking-[0.25em] uppercase text-neutral-500 font-semibold">
            Korak 2 · Datum i vreme
          </p>
          <p className="text-sm text-neutral-600 mt-1">
            {service.name} · {service.durationMinutes} min
          </p>
        </div>
        <button
          onClick={onBack}
          className="text-xs uppercase tracking-wider text-neutral-500 flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" /> Nazad
        </button>
      </div>

      {/* Day picker — horizontalni scroll */}
      <div className="px-6 overflow-x-auto scrollbar-hide mb-6">
        <div className="flex gap-2 pb-2">
          {days.map((d) => {
            const isClosed = closedDays.includes(d.getDay());
            const isSelected =
              selectedDate?.toDateString() === d.toDateString();
            return (
              <button
                key={d.toISOString()}
                disabled={isClosed}
                onClick={() => fetchSlots(d)}
                className={`flex flex-col items-center justify-center min-w-[60px] py-3 px-2 transition-colors border ${
                  isSelected
                    ? "bg-black text-white border-black"
                    : isClosed
                    ? "bg-neutral-100 text-neutral-300 border-neutral-100 cursor-not-allowed"
                    : "bg-white text-black border-neutral-200"
                }`}
              >
                <span className="text-[0.6rem] uppercase tracking-wider font-semibold">
                  {["ned", "pon", "uto", "sre", "čet", "pet", "sub"][d.getDay()]}
                </span>
                <span className="text-lg font-bold tabular-nums mt-1">
                  {d.getDate()}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Slots */}
      {selectedDate && (
        <div className="px-6">
          <p className="text-[0.62rem] tracking-[0.2em] uppercase text-neutral-400 font-semibold mb-3">
            Termini · {formatBookingDate(selectedDate)}
          </p>
          {loading ? (
            <p className="text-sm text-neutral-500 py-8 text-center">
              Učitavam termine...
            </p>
          ) : slots.length === 0 ? (
            <p className="text-sm text-neutral-500 py-8 text-center">
              Salon je zatvoren ovog dana.
            </p>
          ) : allUnavailable ? (
            <p className="text-sm text-neutral-500 py-8 text-center">
              Svi termini su zauzeti za ovaj dan.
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
                    className={`py-3 text-sm font-semibold tabular-nums border transition-colors ${
                      isUnavailable
                        ? "bg-neutral-50 text-neutral-300 border-neutral-100 line-through cursor-not-allowed"
                        : isSelected
                        ? "bg-black text-white border-black"
                        : "bg-white text-black border-neutral-200 hover:border-black"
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
        <p className="text-[0.62rem] tracking-[0.25em] uppercase text-neutral-500 font-semibold">
          Korak 3 · Potvrda
        </p>
        <button
          onClick={onBack}
          className="text-xs uppercase tracking-wider text-neutral-500 flex items-center gap-1"
        >
          <ChevronLeft className="w-4 h-4" /> Nazad
        </button>
      </div>

      {/* Summary */}
      <div className="px-6 mb-6">
        <div className="bg-black text-white p-5">
          <p className="text-[0.6rem] uppercase tracking-wider text-ferrari font-bold mb-2">
            Tvoja rezervacija
          </p>
          <p className="text-lg font-bold">
            {formatBookingDate(date)} · {slot.start}
          </p>
          <p className="text-sm text-neutral-300 mt-1">
            {service.name} · {service.durationMinutes} min ·{" "}
            {formatPrice(service.price)} RSD
          </p>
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
          label="Email"
          type="email"
          defaultValue={userInfo?.email}
          required
        />
        <Input
          name="phone"
          label="Telefon"
          type="tel"
          defaultValue={userInfo?.phone}
          required
        />

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2">
            Napomena (opciono)
          </label>
          <textarea
            name="note"
            rows={3}
            placeholder="Specifični zahtevi, alergije, itd."
            className="w-full px-4 py-3 border border-neutral-300 focus:border-ferrari focus:outline-none text-black resize-none"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-ferrari hover:bg-ferrari-dark text-white py-4 font-semibold uppercase tracking-wider text-sm transition-colors flex items-center justify-center gap-2"
        >
          Potvrdi rezervaciju <ChevronRight className="w-4 h-4" />
        </button>

        <p className="text-xs text-neutral-500 text-center pt-2">
          Dobićeš potvrdu na email kada Ivan odobri termin.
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
        className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-2"
      >
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        className="w-full px-4 py-3 border border-neutral-300 focus:border-ferrari focus:outline-none text-black"
      />
    </div>
  );
}