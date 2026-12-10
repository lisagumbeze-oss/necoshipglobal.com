"use client";

import { useRouter } from "next/navigation";
import { useState, type CSSProperties } from "react";
import { Search } from "lucide-react";
import { Button, Card, Input } from "@/components/design-system/ui";

export function HeroTrackWidget() {
  const router = useRouter();
  const [heroTrack, setHeroTrack] = useState("");

  const goTrack = () => {
    const v = heroTrack.trim();
    if (!v) {
      router.push("/tracking" as never);
      return;
    }
    router.push(`/tracking?q=${encodeURIComponent(v)}` as never);
  };

  return (
    <div
      className="ns-hero-enter mt-10 max-w-xl"
      style={{ "--ns-delay": "180ms" } as CSSProperties}
    >
      <Card className="border border-white/15 bg-white/95 p-4 text-brand-navy shadow-overlay backdrop-blur">
        <p className="text-sm font-semibold">Track a shipment</p>
        <p className="ns-meta mt-1">Enter a tracking number to open the tracking workspace.</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden
            />
            <Input
              className="pl-9"
              value={heroTrack}
              onChange={(e) => setHeroTrack(e.target.value)}
              placeholder="Enter tracking number"
              aria-label="Enter tracking number"
              onKeyDown={(e) => e.key === "Enter" && goTrack()}
            />
          </div>
          <Button type="button" className="sm:min-w-[7.5rem]" onClick={goTrack}>
            Track
          </Button>
        </div>
      </Card>
    </div>
  );
}
