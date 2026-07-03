"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Ad } from "@/lib/types";

export default function AdsCarousel({ ads }: { ads: Ad[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const scrollTo = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.children[index] as HTMLElement | undefined;
    if (slide) {
      track.scrollTo({ left: slide.offsetLeft, behavior: "smooth" });
    }
  }, []);

  // تحديث المؤشر النشط عند التمرير
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const children = Array.from(track.children) as HTMLElement[];
        const center = track.scrollLeft + track.clientWidth / 2;
        let closest = 0;
        let min = Infinity;
        children.forEach((c, i) => {
          const cCenter = c.offsetLeft + c.clientWidth / 2;
          const dist = Math.abs(cCenter - center);
          if (dist < min) {
            min = dist;
            closest = i;
          }
        });
        setActive(closest);
      });
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      track.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // تشغيل تلقائي
  useEffect(() => {
    if (ads.length <= 1) return;
    const id = setInterval(() => {
      setActive((prev) => {
        const next = (prev + 1) % ads.length;
        scrollTo(next);
        return next;
      });
    }, 4500);
    return () => clearInterval(id);
  }, [ads.length, scrollTo]);

  if (ads.length === 0) return null;

  return (
    <div className="select-none">
      <div
        ref={trackRef}
        className="hide-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth px-1 pb-1"
        style={{ scrollbarWidth: "none" }}
      >
        {ads.map((ad) => (
          <Link
            key={ad.id}
            href={ad.link || "/products"}
            className="group relative aspect-[2/1] w-[88%] flex-none snap-center overflow-hidden rounded-3xl border border-gold/20 shadow-luxe sm:aspect-[5/2] sm:w-[70%] lg:w-[60%]"
          >
            {ad.image ? (
              <Image
                src={ad.image}
                alt={ad.title}
                fill
                sizes="(max-width: 768px) 88vw, 60vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-l from-navy-900 to-navy-700" />
            )}

            {/* نص فوق الصورة (اختياري) */}
            {(ad.badge || ad.subtitle) && (
              <>
                <div className="absolute inset-0 bg-gradient-to-l from-navy-950/85 via-navy-950/40 to-transparent" />
                <div className="absolute inset-y-0 right-0 flex max-w-[62%] flex-col justify-center p-5 sm:p-7">
                  {ad.badge && (
                    <span className="badge mb-2 w-fit bg-gold text-white">
                      {ad.badge}
                    </span>
                  )}
                  <h3 className="text-xl font-bold leading-tight text-white sm:text-2xl">
                    {ad.title}
                  </h3>
                  {ad.subtitle && (
                    <p className="mt-1 text-sm text-navy-100/90">
                      {ad.subtitle}
                    </p>
                  )}
                </div>
              </>
            )}
          </Link>
        ))}
      </div>

      {/* نقاط التنقل */}
      {ads.length > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2">
          {ads.map((ad, i) => (
            <button
              key={ad.id}
              type="button"
              aria-label={`إعلان ${i + 1}`}
              onClick={() => {
                setActive(i);
                scrollTo(i);
              }}
              className={`h-2 rounded-full transition-all ${
                active === i ? "w-6 bg-gold" : "w-2 bg-navy-950/20"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
