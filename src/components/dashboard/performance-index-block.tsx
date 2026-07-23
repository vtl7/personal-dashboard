"use client";

import * as React from "react";
import { components } from "@/lib/api/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SourceBadge, SourceType } from "@/components/ui/source-badge";
import { CollapsibleCard } from "@/components/ui/collapsible-card";
import { Activity, AlertTriangle, Info, Zap } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { MetricInfo } from "@/components/ui/metric-info";

type PerformanceIndexResponse = components["schemas"]["PerformanceIndexResponse"];

interface PerformanceIndexBlockProps {
  data?: PerformanceIndexResponse | null;
}

export function PerformanceIndexBlock({ data }: PerformanceIndexBlockProps) {
  if (!data || data.score === null || data.score === undefined) {
    return (
      <Card className="border-border/50">
        <CardContent className="flex flex-col items-center justify-center py-8 text-muted-foreground">
          <Activity className="h-8 w-8 mb-2 opacity-50" />
          <p className="text-sm">Performance Index</p>
          <p className="text-xs mt-1">— nicht genug Daten</p>
        </CardContent>
      </Card>
    );
  }

  // 0-39 rot, 40-69 gelb, 70-100 grün
  const score = data.score;
  let colorClass = "text-signal-mint";
  let bgClass = "bg-signal-mint";
  let bandClass = "from-signal-mint/20 to-transparent";

  if (score < 40) {
    colorClass = "text-signal-rose";
    bgClass = "bg-signal-rose";
    bandClass = "from-signal-rose/20 to-transparent";
  } else if (score < 70) {
    colorClass = "text-signal-amber";
    bgClass = "bg-signal-amber";
    bandClass = "from-signal-amber/20 to-transparent";
  }

  return (
    <Card className="relative overflow-hidden border-border/50 bg-card">
      {/* Ampelband (Gradient Background) */}
      <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50 pointer-events-none", bandClass)} />
      
      <CardContent className="p-6 relative z-10">
        <div className="flex flex-col items-center justify-center text-center space-y-2 mb-6">
          <div className="flex items-center gap-2 text-muted-foreground font-medium uppercase tracking-wider text-sm mb-2">
            <Zap className={cn("h-5 w-5", colorClass)} />
            Performance Index
            <MetricInfo metricKey="performance_index" />
            {data.used_sources?.map((s) => (
              <SourceBadge key={s} source={s as SourceType} />
            ))}
          </div>
          
          <div className="flex flex-col items-center justify-center">
            <span className={cn("text-6xl font-bold tracking-tighter tabular-nums", colorClass)}>
              {score}
            </span>
            <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Info className="h-3 w-3" /> Konfidenz: {Math.round(data.confidence * 100)}%
              </span>
            </div>
          </div>
        </div>

        {data.high_acute_load && (
          <div className="mb-4 bg-signal-amber/10 border border-signal-amber/20 rounded-lg p-3 flex items-start gap-2 text-sm text-signal-amber">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <p>Hohe akute Belastung (A:C-Ratio &gt; 1,5) — Verletzungsrisiko beachten. Der Erholungs-Score bleibt davon unberührt.</p>
          </div>
        )}

        <CollapsibleCard 
          title="Details der Berechnung" 
          defaultOpen={false} 
          icon={<Activity className="h-4 w-4 text-muted-foreground" />}
        >
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase">Erholung</p>
                <p className="text-lg font-semibold tabular-nums">
                  {data.pillars.recovery != null ? Math.round(data.pillars.recovery * 100) : "—"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase">Schlaf</p>
                <p className="text-lg font-semibold tabular-nums">
                  {data.pillars.sleep != null ? Math.round(data.pillars.sleep * 100) : "—"}
                </p>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-muted-foreground uppercase">Subjektiv</p>
                <p className="text-lg font-semibold tabular-nums">
                  {data.pillars.subjective != null ? Math.round(data.pillars.subjective * 100) : "—"}
                </p>
              </div>
            </div>
            
            {/* Ampelband Visualisierung */}
            <div className="space-y-2 mt-4 border-t border-border/50 pt-4">
              <div className="flex justify-between text-[10px] text-muted-foreground px-1">
                <span>0</span>
                <span>40</span>
                <span>70</span>
                <span>100</span>
              </div>
              <div className="h-2 w-full bg-accent rounded-full overflow-hidden flex relative">
                {/* Farbzonen im Hintergrund */}
                <div className="absolute inset-0 flex">
                  <div className="h-full bg-signal-rose/20" style={{ width: "40%" }} />
                  <div className="h-full bg-signal-amber/20" style={{ width: "30%" }} />
                  <div className="h-full bg-signal-mint/20" style={{ width: "30%" }} />
                </div>
                {/* Echter Wert */}
                <div 
                  className={cn("h-full relative z-10 transition-all duration-1000 ease-out rounded-full", bgClass)}
                  style={{ width: `${score}%` }} 
                />
              </div>
            </div>
          </div>
        </CollapsibleCard>
      </CardContent>
    </Card>
  );
}
