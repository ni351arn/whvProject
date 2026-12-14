"use client";

import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, ShieldCheck } from "lucide-react";
import { HeroExperience } from "@/components/3d/HeroExperience";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
    <main className="relative mx-auto min-h-[calc(100vh-6rem)] max-w-6xl px-4 pb-20 pt-6 sm:px-6 lg:flex lg:items-center lg:px-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[38rem] bg-[radial-gradient(circle_at_75%_25%,rgba(96,165,250,0.14),transparent_32%),radial-gradient(circle_at_20%_60%,rgba(196,181,253,0.10),transparent_28%)]" />

      <section className="grid w-full items-center gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12">
        <div className="motion-safe:animate-[fade-slide-in_500ms_ease-out_both]">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/70 px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-soft backdrop-blur-xl">
            <ShieldCheck className="size-3.5 text-primary" />
            Offline-first application tracker
          </div>

          <h1 className="max-w-xl text-balance text-4xl font-semibold tracking-[-0.04em] text-foreground sm:text-5xl lg:text-6xl">
            Manage every opportunity with clarity.
          </h1>

          <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
            ApplyFlow keeps applications, follow-ups, contacts and conversations in
            one focused workspace.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-soft transition-[transform,filter,box-shadow] hover:-translate-y-0.5 hover:brightness-95 hover:shadow-elevated active:translate-y-0"
            >
              Open dashboard
              <ArrowRight className="size-4" />
            </Link>

            <Link
              href="/jobs"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card/70 px-5 text-sm font-semibold text-foreground shadow-soft backdrop-blur-xl transition-[transform,background-color,box-shadow] hover:-translate-y-0.5 hover:bg-accent hover:shadow-elevated active:translate-y-0"
            >
              <BriefcaseBusiness className="size-4" />
              View jobs
            </Link>
          </div>
        </div>

        <div className="relative h-[320px] overflow-hidden rounded-[2rem] border border-border/70 bg-card/40 shadow-elevated backdrop-blur-sm sm:h-[420px] lg:h-[520px] motion-safe:animate-[fade-slide-in_700ms_120ms_ease-out_both]">
          <div className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(to_bottom,transparent_72%,rgba(255,255,255,0.04))]" />
          <HeroExperience />
        </div>
      </section>
    </main>
  );
}
