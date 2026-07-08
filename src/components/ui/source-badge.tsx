import * as React from "react"
import { cn } from "@/lib/utils/cn"

export type SourceType = "AH" | "RNZ" | "SLP" | "Coach" | "DEMO"

interface SourceBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  source: SourceType
  timestamp?: string | null
}

const sourceTooltips: Record<SourceType, string> = {
  AH: "Apple Health (via Health Auto Export)",
  RNZ: "Runalyze (importierte Auswertung)",
  SLP: "Sleep-Tracker (Interimsquelle bis Schlafcoach)",
  Coach: "Eigene Berechnung/KI des VitalityAI-Coaches",
  DEMO: "Platzhalter/erfundene Anzeige-Daten",
}

export function SourceBadge({ source, timestamp, className, ...props }: SourceBadgeProps) {
  let timeStr = "";
  if (timestamp) {
    const d = new Date(timestamp);
    const isToday = new Date().toDateString() === d.toDateString();
    const time = d.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
    const date = d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit" });
    timeStr = isToday ? ` ${time}` : ` ${date} ${time}`;
  }

  const tooltipText = timestamp 
    ? `${sourceTooltips[source]}\nZuletzt synchronisiert: ${new Date(timestamp).toLocaleString("de-DE")}`
    : sourceTooltips[source];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded bg-accent/50 px-1 py-0.5 text-[10px] font-medium text-muted-foreground font-mono ml-1 align-middle whitespace-nowrap",
        source === "DEMO" && "bg-signal-rose/20 text-signal-rose border border-signal-rose/30",
        className
      )}
      title={tooltipText}
      {...props}
    >
      [{source}{timeStr}]
    </span>
  )
}
