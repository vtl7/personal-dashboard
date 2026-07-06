import * as React from "react"
import { cn } from "@/lib/utils/cn"

export type SourceType = "AH" | "RNZ" | "SLP" | "Coach" | "DEMO"

interface SourceBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  source: SourceType
}

const sourceTooltips: Record<SourceType, string> = {
  AH: "Apple Health (via Health Auto Export)",
  RNZ: "Runalyze (importierte Auswertung)",
  SLP: "Sleep-Tracker (Interimsquelle bis Schlafcoach)",
  Coach: "Eigene Berechnung/KI des VitalityAI-Coaches",
  DEMO: "Platzhalter/erfundene Anzeige-Daten",
}

export function SourceBadge({ source, className, ...props }: SourceBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded bg-accent/50 px-1 py-0.5 text-[10px] font-medium text-muted-foreground font-mono ml-1 align-middle",
        source === "DEMO" && "bg-signal-rose/20 text-signal-rose border border-signal-rose/30",
        className
      )}
      title={sourceTooltips[source]}
      {...props}
    >
      [{source}]
    </span>
  )
}
