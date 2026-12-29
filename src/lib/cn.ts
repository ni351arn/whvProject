import { twMerge } from "tailwind-merge";

// Joins class names and resolves Tailwind conflicts: the last class wins,
// so a page's className (e.g. "p-4") overrides a component default (e.g. "p-5 pt-0").
export function cn(...classes: Array<string | false | null | undefined>) {
  return twMerge(...classes);
}
