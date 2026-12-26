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

  return (
    <div className={`relative w-full ${slides.length ? "" : "h-80"}`}>
      {/* Slider container */}
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              className="relative flex-[0_0_100%] aspect-[4/5]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.imageUrl}
                alt={slide.alt}
                className="w-full h-full object-cover"
                loading={i === 0 ? "eager" : "lazy"}
              />
              {/* Gradient overlay od dna nagore */}
              <div className="absolute inset-0 bg-gradient-to-t from-canvas via-canvas/60 to-transparent" />
            </div>
          ))}
        </div>
      </div>

      {/* Naslov preko slike — isti potpis kao na briksi.rs */}
      <div className="absolute inset-x-0 bottom-0 px-6 pb-12 z-10 text-center">
        <p className="font-display text-7xl font-normal leading-none text-white">
          BRIKSI
        </p>
        <p className="text-[0.6rem] tracking-[0.4em] uppercase text-white/70 font-medium mt-4">
          Barbershop · Zemun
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
              className={`h-1 transition-all ${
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