"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollGapProps {
  index: string;
  chapterTitle: string;
  quote: string;
  imageSrc: string;
}

export default function ScrollGap({
  index,
  chapterTitle,
  quote,
  imageSrc,
}: ScrollGapProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const quoteRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (bgRef.current && sectionRef.current) {
        gsap.fromTo(
          bgRef.current,
          { scale: 1.14, yPercent: -8 },
          {
            scale: 1.0,
            yPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      }

      if (quoteRef.current && sectionRef.current) {
        gsap.fromTo(
          quoteRef.current,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power2.out",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 68%",
              end: "top 25%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[48vh] sm:min-h-[62vh] lg:min-h-[72vh] my-6 sm:my-10 overflow-hidden flex items-center justify-center px-4 sm:px-6 py-12 sm:py-20 border-y border-purple-500/30"
    >
      {/* Parallax 2D Book Plate Backdrop */}
      <div
        ref={bgRef}
        className="absolute inset-0 pointer-events-none opacity-35"
        style={{
          backgroundImage: `url(${imageSrc})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "saturate(0.72) contrast(1.15) hue-rotate(-10deg)",
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#080511] via-[#130b24]/65 to-[#080511]" />

      {/* Centered Epigraph & Chapter Transition Ribbon */}
      <div
        ref={quoteRef}
        className="relative z-10 max-w-2xl w-full mx-auto text-center bg-[#0e091b]/90 backdrop-blur-md border border-purple-500/40 rounded-2xl px-5 py-6 sm:px-8 sm:py-9 shadow-[0_24px_70px_rgba(0,0,0,0.8)]"
      >
        <div className="inline-flex items-center gap-2 font-mono-dossier text-[10px] sm:text-[11px] tracking-[0.2em] sm:tracking-[0.28em] text-purple-300 uppercase mb-3">
          <span className="w-1.5 h-1.5 rounded-full bg-fuchsia-500 animate-pulse" />
          <span>{index} • {chapterTitle}</span>
        </div>
        <p className="font-serif-display italic text-xl sm:text-3xl md:text-4xl text-purple-50 leading-snug">
          “{quote}”
        </p>
        <div className="mt-5 flex items-center justify-center gap-3 text-[10px] font-mono-dossier tracking-[0.25em] text-fuchsia-300/80 uppercase">
          <span className="w-8 h-[1px] bg-purple-500/50" />
          <span>Evidence Below</span>
          <span className="w-8 h-[1px] bg-purple-500/50" />
        </div>
      </div>
    </section>
  );
}
