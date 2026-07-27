"use client";

import * as React from "react";
import { useSubmitWorkoutRpe } from "@/lib/api/client";
import { cn } from "@/lib/utils/cn";

interface RpeRatingProps {
  workoutId: string;
  rpe: number | null | undefined;
  rpeSource: string | null | undefined;
}

export function RpeRating({ workoutId, rpe, rpeSource }: RpeRatingProps) {
  const { mutate: submitRpe, isPending, isError } = useSubmitWorkoutRpe();
  const [isEditing, setIsEditing] = React.useState(false);

  if (typeof rpe === "number" && !isEditing) {
    return (
      <div 
        className="flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
        onClick={() => setIsEditing(true)}
      >
        <span className="text-xs text-foreground font-medium">RPE {rpe}</span>
        {rpeSource === "hevy" && (
          <span className="text-xs text-muted-foreground">(Hevy)</span>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-wrap items-center gap-1">
        {/* Without this label the row is just ten bare numbers — nothing says
            what they mean. */}
        <span className="text-xs text-muted-foreground mr-1">
          {isEditing ? "RPE ändern:" : "Wie anstrengend? (RPE)"}
        </span>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((val) => (
          <button
            key={val}
            onClick={() => {
              submitRpe({ workout_id: workoutId, rpe: val }, {
                onSuccess: () => setIsEditing(false)
              });
            }}
            disabled={isPending}
            className={cn(
              "flex items-center justify-center h-6 w-6 rounded-md text-xs border border-border/50 bg-muted/30 text-muted-foreground hover:bg-muted transition-colors disabled:opacity-50 disabled:cursor-not-allowed",
              (typeof rpe === "number" && rpe === val) && "bg-muted text-foreground font-medium border-border"
            )}
          >
            {val}
          </button>
        ))}
      </div>
      {isError && (
        <span className="text-xs text-signal-rose">Konnte nicht gespeichert werden</span>
      )}
    </div>
  );
}
