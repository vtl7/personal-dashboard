"use client";

import * as React from "react";
import { useAdaptationNotes } from "@/lib/api/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function AdaptationCard() {
  const { data: notes, isLoading, isError } = useAdaptationNotes();

  if (isLoading || isError || !notes || notes.length === 0) {
    return null;
  }

  const mapSignalType = (type: string) => {
    switch (type) {
      case "SHARP_READINESS_DROP": return "Kurzfristiger Readiness-Abfall";
      case "SUSTAINED_LOW_READINESS": return "Anhaltend niedrige Readiness";
      case "DEEP_LOW_READINESS": return "Deutlich reduzierte Readiness";
      case "STRAIN_MARKERS": return "Belastungsmarker erhöht";
      case "OVERREACHING": return "Overreaching-Risiko";
      case "POSITIVE_CAPACITY": return "Kapazität vorhanden";
      default: return type;
    }
  };

  const getBorderColor = (severity: number) => {
    switch (severity) {
      case 3: return "border-l-signal-rose";
      case 2: return "border-l-signal-amber";
      case 1: return "border-l-signal-amber";
      case 0: return "border-l-signal-mint";
      default: return "border-l-border";
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3 border-b border-border/50">
        <CardTitle className="flex items-center gap-2 text-base">
          <TrendingDown className="h-4 w-4 text-muted-foreground" />
          Anpassungen
        </CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        {notes.map((note, idx) => (
          <div key={idx} className={cn("pl-3 border-l-4 rounded-r-md bg-background/50 py-2", getBorderColor(note.severity))}>
            <h4 className="text-sm font-semibold text-foreground mb-1">
              {mapSignalType(note.signal_type)}
            </h4>
            {note.facts && note.facts.length > 0 && (
              <ul className="text-xs text-muted-foreground space-y-1 mb-2">
                {note.facts.map((fact, fIdx) => (
                  <li key={fIdx}>· {fact}</li>
                ))}
              </ul>
            )}
            {note.suggested_action && (
              <p className="text-sm text-foreground/90 font-medium">
                <span className="mr-1">→</span> {note.suggested_action}
              </p>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
