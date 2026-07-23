"use client";

import * as React from "react";
import { Info } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useGlossary } from "@/lib/api/client";
import { cn } from "@/lib/utils/cn";
import { SourceBadge, SourceType } from "@/components/ui/source-badge";

interface MetricInfoProps {
  metricKey: string;
  className?: string;
}

export function MetricInfo({ metricKey, className }: MetricInfoProps) {
  const { data: glossary } = useGlossary();

  if (!glossary) return null;

  const entry = glossary.find(
    (e) => (e.key?.toLowerCase() === metricKey.toLowerCase() || e.metric?.toLowerCase() === metricKey.toLowerCase())
  );

  if (!entry) return null;

  const name = entry.name || entry.label;
  const description = entry.long || entry.short || entry.description || entry.explanation;
  const range = entry.typical_range || entry.range;
  const source = entry.source_badge || entry.source;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn("inline-flex items-center justify-center rounded-full text-muted-foreground/70 hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ml-1 mr-1 align-text-bottom", className)}
          aria-label={`Informationen zu ${name || metricKey}`}
          onClick={(e) => e.stopPropagation()}
        >
          <Info className="h-3.5 w-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-4 space-y-3 z-[60]" side="top" align="center" sideOffset={6} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-semibold text-sm">{name}</h4>
          {source && <SourceBadge source={source as SourceType} />}
        </div>
        
        {description && (
          <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
            {description}
          </p>
        )}
        
        {(range || entry.unit) && (
          <div className="pt-2 border-t border-border/50 flex flex-col gap-1.5 mt-2">
            {range && (
              <div className="flex justify-between text-xs items-center gap-2">
                <span className="text-muted-foreground">Typischer Bereich:</span>
                <span className="font-medium text-foreground text-right">{range}</span>
              </div>
            )}
            {entry.unit && (
              <div className="flex justify-between text-xs items-center gap-2">
                <span className="text-muted-foreground">Einheit:</span>
                <span className="font-medium text-foreground text-right">{entry.unit}</span>
              </div>
            )}
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
