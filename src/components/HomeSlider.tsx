"use client";

import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

type Slide = {
  id: string;
  imageUrl: string;
  alt: string;
};

export function HomeSlider({ slides }: { slides: Slide[] }) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: "start" },
    [Autoplay({ delay: 5000, stopOnInteraction: false })]
  );
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  if (!slides.length) return null;

  return (
    <div className="relative w-full">
      {/* Slider container */}
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {slides.map((slide) => (
            <div
              key={slide.id}
              className="relative flex-[0_0_100%] aspect-[3/4]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.imageUrl}
                alt={slide.alt}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              {/* Gradient overlay od dna nagore */}
              <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/60 to-transparent" />
            </div>
          ))}
        </div>
      </div>

      {/* Brand logo gore desno */}
      <div className="absolute top-6 right-6 z-10">
        <p className="text-base font-bold tracking-tight text-white">
          BRIKSI<span className="text-ferrari">.</span>
        </p>
      </div>

      {/* Eyebrow gore levo */}
      <div className="absolute top-6 left-6 z-10">
        <p className="text-[0.55rem] tracking-[0.3em] uppercase text-white/70 font-semibold">
          Premium · Zemun
        </p>
      </div>

      {/* Naslov preko slike na dnu */}
      <div className="absolute bottom-0 left-0 right-0 px-6 pb-12 z-10">
        <h1 className="text-4xl font-bold tracking-tight text-white leading-[1.05] max-w-[280px]">
          Šišanje koje{" "}
          <span className="text-ferrari">pamtiš</span>.
        </h1>
        <p className="text-sm text-white/70 mt-3 max-w-[260px]">
          Klasika i moderna škola brijanja u Zemunu.
        </p>
      </div>

      {/* Dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5 z-10">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => emblaApi?.scrollTo(i)}
              aria-label={`Slajd ${i + 1}`}
              className={`h-1 transition-all rounded-full ${
                i === selectedIndex
                  ? "w-6 bg-white"
                  : "w-1 bg-white/40"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}