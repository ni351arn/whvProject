"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { HeroFallback } from "@/components/3d/HeroFallback";

const HeroScene = dynamic(
  () => import("@/components/3d/HeroScene").then((module) => module.HeroScene),
  {
    ssr: false,
    loading: () => <HeroFallback />,
  },
);

function shouldUseFallback() {
  if (typeof window === "undefined") return true;

  const mobile = window.matchMedia("(max-width: 767px)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const weakCpu = navigator.hardwareConcurrency ? navigator.hardwareConcurrency <= 4 : false;
  const weakMemory = "deviceMemory" in navigator
    ? (navigator as Navigator & { deviceMemory?: number }).deviceMemory !== undefined
      && ((navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8) < 4
    : false;

  return mobile || reducedMotion || weakCpu || weakMemory;
}

export function HeroExperience() {
  const fallback = shouldUseFallback();

  if (fallback) return <HeroFallback />;
  return <HeroScene />;
}
