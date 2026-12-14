export function HeroFallback() {
  return (
    <div
      aria-hidden="true"
      className="relative h-full w-full overflow-hidden rounded-3xl"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_40%_35%,rgba(147,197,253,0.28),transparent_26%),radial-gradient(circle_at_70%_65%,rgba(196,181,253,0.24),transparent_28%),linear-gradient(145deg,rgba(255,255,255,0.08),rgba(37,99,235,0.05))]" />
      <div className="absolute left-[18%] top-[22%] size-28 rotate-12 rounded-[38%] border border-white/30 bg-blue-300/20 shadow-elevated backdrop-blur-md motion-safe:animate-[float-soft_5s_ease-in-out_infinite]" />
      <div className="absolute bottom-[20%] right-[18%] size-36 rounded-full border border-violet-200/30 bg-violet-300/15 shadow-elevated backdrop-blur-md motion-safe:animate-[float-soft_6s_ease-in-out_infinite_reverse]" />
      <div className="absolute left-[48%] top-[48%] size-16 rotate-45 rounded-2xl border border-white/30 bg-indigo-300/25 shadow-soft backdrop-blur-md" />
    </div>
  );
}
