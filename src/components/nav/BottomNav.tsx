"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BriefcaseIcon,
  HomeIcon,
  SettingsIcon,
} from "lucide-react";

export function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: HomeIcon },
    { label: "Jobs", href: "/jobs", icon: BriefcaseIcon },
    { label: "Settings", href: "/settings", icon: SettingsIcon },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border/80 bg-card/90 px-3 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgb(15_23_42/0.06)] backdrop-blur-xl dark:shadow-[0_-10px_28px_rgb(0_0_0/0.24)]"
    >
      <div className="mx-auto grid max-w-md grid-cols-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`group relative flex min-h-14 flex-col items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-medium transition-[color,background-color,transform] duration-200 active:scale-[0.97] ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent/70 hover:text-accent-foreground"
              }`}
            >
              <Icon
                aria-hidden="true"
                className={`size-5 transition-transform duration-200 ${
                  isActive ? "scale-[1.05]" : "group-hover:-translate-y-0.5"
                }`}
                strokeWidth={isActive ? 2.25 : 2}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
