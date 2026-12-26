"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface AnimatedSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

export function AnimatedSection({
  children,
  className,
  delay = 0,
  immediate = false,
}: AnimatedSectionProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (immediate) {
        gsap.fromTo(
          el,
          { y: 12, opacity: 0.92 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            delay,
            ease: "power2.out",
            clearProps: "transform",
          },
        );
      } else {
        gsap.fromTo(
          el,
          { y: 16, opacity: 0.92 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            delay,
            ease: "power2.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              once: true,
            },
          },
        );
      }
    }, el);

    return () => ctx.revert();
  }, [delay, immediate]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
