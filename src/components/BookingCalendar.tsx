"use client";

import { useState, useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const MONTHS_SR = [
  "Januar", "Februar", "Mart", "April", "Maj", "Jun",
  "Jul", "Avgust", "Septembar", "Oktobar", "Novembar", "Decembar",
];

const DAY_HEADERS = ["P", "U", "S", "Č", "P", "S", "N"]; // Pon-Ned

type Direction = "left" | "right" | null;

export function BookingCalendar({
  closedDays,
  selectedDate,
  onSelect,
  daysAhead = 60,
}: {
  closedDays: number[];
  selectedDate: Date | null;
  onSelect: (date: Date) => void;
  daysAhead?: number;
}) {
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const maxDate = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() + daysAhead);
    return d;
  }, [today, daysAhead]);

  // Trenutno prikazani mesec (može biti različit od today's mesec ako korisnik navigira)
  const [viewMonth, setViewMonth] = useState(() => {
    return { year: today.getFullYear(), month: today.getMonth() };
  });

  const [animDir, setAnimDir] = useState<Direction>(null);

  // Granice navigacije
  const minMonth = today.getFullYear() * 12 + today.getMonth();
  const maxMonth = maxDate.getFullYear() * 12 + maxDate.getMonth();
  const currentMonthIdx = viewMonth.year * 12 + viewMonth.month;

  const canGoBack = currentMonthIdx > minMonth;
  const canGoForward = currentMonthIdx < maxMonth;

  const goPrev = () => {
    if (!canGoBack) return;
    setAnimDir("right");
    setTimeout(() => {
      const newMonth = viewMonth.month - 1;
      if (newMonth < 0) {
        setViewMonth({ year: viewMonth.year - 1, month: 11 });
      } else {
        setViewMonth({ year: viewMonth.year, month: newMonth });
      }
      setAnimDir(null);
    }, 150);
  };

  const goNext = () => {
    if (!canGoForward) return;
    setAnimDir("left");
    setTimeout(() => {
      const newMonth = viewMonth.month + 1;
      if (newMonth > 11) {
        setViewMonth({ year: viewMonth.year + 1, month: 0 });
      } else {
        setViewMonth({ year: viewMonth.year, month: newMonth });
      }
      setAnimDir(null);
    }, 150);
  };

  // Generiši dane za prikaz — uvek 6 redova (42 ćelije) za stabilan layout
  const cells = useMemo(() => {
    const firstOfMonth = new Date(viewMonth.year, viewMonth.month, 1);
    // getDay vraća 0=ned, 1=pon... pretvaramo u 0=pon, 6=ned
    const firstDayOfWeek = (firstOfMonth.getDay() + 6) % 7;

    // Poslednji dan tekućeg meseca
    const lastOfMonth = new Date(viewMonth.year, viewMonth.month + 1, 0);
    const daysInMonth = lastOfMonth.getDate();

    // Poslednji dan prethodnog meseca
    const prevMonthLastDay = new Date(viewMonth.year, viewMonth.month, 0).getDate();

    const result: { date: Date; inMonth: boolean }[] = [];

    // Prethodni mesec (popuni početak)
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const day = prevMonthLastDay - i;
      const d = new Date(viewMonth.year, viewMonth.month - 1, day);
      result.push({ date: d, inMonth: false });
    }

    // Tekući mesec
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewMonth.year, viewMonth.month, day);
      result.push({ date: d, inMonth: true });
    }

    // Sledeći mesec (popuni kraj do 42)
    let nextDay = 1;
    while (result.length < 42) {
      const d = new Date(viewMonth.year, viewMonth.month + 1, nextDay);
      result.push({ date: d, inMonth: false });
      nextDay++;
    }

    return result;
  }, [viewMonth]);

  const isSameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const isSelectable = (date: Date) => {
    if (date < today) return false;
    if (date > maxDate) return false;
    if (closedDays.includes(date.getDay())) return false;
    return true;
  };

  return (
    <div className="px-6">
      {/* Header sa strelicama */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={goPrev}
          disabled={!canGoBack}
          className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
            canGoBack
              ? "border-line text-ink hover:border-line-bright"
              : "border-line text-ink-dim/40 cursor-not-allowed"
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <p className="text-base font-bold tracking-tight text-ink">
          {MONTHS_SR[viewMonth.month]} {viewMonth.year}
        </p>

        <button
          onClick={goNext}
          disabled={!canGoForward}
          className={`w-9 h-9 rounded-full border flex items-center justify-center transition-colors ${
            canGoForward
              ? "border-line text-ink hover:border-line-bright"
              : "border-line text-ink-dim/40 cursor-not-allowed"
          }`}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-1 mb-2">
        {DAY_HEADERS.map((d, i) => (
          <div
            key={i}
            className="text-center text-[0.6rem] uppercase tracking-[0.2em] text-ink-dim font-semibold py-2"
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid sa slide animacijom */}
      <div className="overflow-hidden">
        <div
          className={`grid grid-cols-7 gap-1 transition-all duration-150 ${
            animDir === "left"
              ? "-translate-x-4 opacity-0"
              : animDir === "right"
              ? "translate-x-4 opacity-0"
              : "translate-x-0 opacity-100"
          }`}
        >
          {cells.map(({ date, inMonth }, i) => {
            const isToday = isSameDay(date, today);
            const isSelected = selectedDate && isSameDay(date, selectedDate);
            const selectable = inMonth && isSelectable(date);

            return (
              <button
                key={i}
                onClick={() => selectable && onSelect(date)}
                disabled={!selectable}
                className={`aspect-square flex items-center justify-center text-sm tabular-nums rounded-full transition-colors ${
                  isSelected
                    ? "bg-ferrari text-white font-bold"
                    : !inMonth
                    ? "text-ink-dim/30 cursor-not-allowed"
                    : !selectable
                    ? "text-ink-dim/40 cursor-not-allowed"
                    : isToday
                    ? "border border-line-bright text-ink hover:bg-surface"
                    : "text-ink hover:bg-surface"
                }`}
              >
                {date.getDate()}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}