"use client";
import { useLayoutEffect, useRef } from "react";
import { arrive } from "./work-motion";
export function Banner({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => arrive(ref.current!), []);
  return (
    <div ref={ref} className="banner">
      {children}
    </div>
  );
}
