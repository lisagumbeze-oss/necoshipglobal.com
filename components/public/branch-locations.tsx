import { Globe } from "lucide-react";

export const GLOBAL_BRANCHES = [
  { country: "United Kingdom", continent: "Primary · Europe & UK", hub: "London Air, Road & Short-Sea Hub" },
  { country: "Germany", continent: "Primary · Europe", hub: "Frankfurt Cargo City Süd" },
  { country: "Netherlands", continent: "Primary · Europe", hub: "Rotterdam Ocean & European Distribution Gateway" },
  { country: "France", continent: "Primary · Europe", hub: "Paris Cross-Channel & Air Freight Desk" },
  { country: "USA", continent: "International · North America", hub: "Los Angeles & Chicago Gateways" },
  { country: "UAE", continent: "International · Middle East", hub: "Dubai Logistics City" },
  { country: "Singapore", continent: "International · Asia-Pacific", hub: "Changi Regional Hub" },
  { country: "Australia", continent: "International · Oceania", hub: "Sydney & Melbourne Terminals" }
] as const;

export function BranchLocations({ variant = "grid" }: { variant?: "compact" | "grid" }) {
  if (variant === "compact") {
    return (
      <div className="flex items-start gap-3">
        <div className="rounded-input bg-brand-yellow/25 p-2 text-brand-navy dark:text-brand-yellow">
          <Globe size={18} aria-hidden />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
            Global branches
          </p>
          <p className="mt-1 text-sm text-brand-navy dark:text-slate-100">
            {GLOBAL_BRANCHES.map((b) => b.country).join(" · ")}
          </p>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Operating primarily across Europe &amp; the UK, with international partner gateways worldwide
          </p>
        </div>
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" data-stagger="">
      {GLOBAL_BRANCHES.map((branch) => (
        <li
          key={branch.country}
          className="surface-card ns-card-hover space-y-1 p-4"
        >
          <p className="font-display text-base font-bold text-brand-navy dark:text-white">
            {branch.country}
          </p>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-brand-yellow">
            {branch.continent}
          </p>
          <p className="pt-1 text-xs text-slate-600 dark:text-slate-300">{branch.hub}</p>
        </li>
      ))}
    </ul>
  );
}
