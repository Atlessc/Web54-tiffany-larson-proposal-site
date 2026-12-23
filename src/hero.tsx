"use client";
import { useRef, useLayoutEffect } from "react";
import { mountHero } from "./hero-swap";
import Image from "next/image";
import { Brush, SignedName, Spark } from "./hero-art";
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => mountHero(ref.current!), []);
  return (
    <section ref={ref} className="hero">
      <div className="stage">
        <div className="sheet" aria-hidden />
        <div className="rule" aria-hidden />
        <div className="stock" aria-hidden>
          <div className="tape" />
        </div>
        <Brush kind="night" />
        <Brush kind="rear" />
        <div className="photo">
          <div className="cutout">
            <Image
              src="/images/portrait/tiffany.svg"
              alt="Tiffany Larson resting her hand across her face"
              unoptimized
              fill
              preload
            />
            <div className="screen" aria-hidden />
          </div>
        </div>
        <Brush kind="front" />
        <SignedName />
        <Spark />
        <Spark solo />
      </div>
      <Brush kind="arrow" />
    </section>
  );
}
