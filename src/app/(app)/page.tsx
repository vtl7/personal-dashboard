"use client";

import * as React from "react";
import { useDashboardData } from "@/lib/api/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { de } from "@/lib/i18n/date-locale";
import { Activity, Download, CheckCircle2, HeartPulse, Target, TrendingUp, AlertTriangle, ActivitySquare, Brain, ListOrdered, CalendarDays, RefreshCw } from "lucide-react";
import { SourceBadge } from "@/components/ui/source-badge";
import { cn } from "@/lib/utils/cn";
import { PerformanceIndexBlock } from "@/components/dashboard/performance-index-block";
import { AdaptationCard } from "@/components/dashboard/adaptation-card";
import { MetricInfo } from "@/components/ui/metric-info";
import { RpeRating } from "@/components/dashboard/rpe-rating";

function formatPace(secondsPerKm: number | null | undefined) {
  if (!secondsPerKm) return "—";
  const m = Math.floor(secondsPerKm / 60);
  const s = Math.round(secondsPerKm % 60);
  return `${m}:${s.toString().padStart(2, "0")} /km`;
}

function formatDuration(seconds: number | null | undefined) {
  if (!seconds) return "—";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

function formatDurationH(seconds: number | null | undefined) {
  if (!seconds) return "0 h";
  return `${Math.round(seconds / 3600)} h`;
}

function formatDistance(meters: number | null | undefined) {
  if (!meters) return "—";
  return `${(meters / 1000).toFixed(1)} km`;
}

function formatDistanceInt(meters: number | null | undefined) {
  if (!meters) return "0 km";
  return `${Math.round(meters / 1000)} km`;
}

function VolumeStats({ stat }: { stat: any }) {
  if (!stat) return <div className="flex gap-3 mt-1"><p className="text-lg md:text-base font-semibold">—</p></div>;
  
  const formatHours = (minutes: number) => {
    if (!minutes) return "0h";
    if (minutes < 60) return `${Math.round(minutes)}m`;
    return `${(minutes / 60).toFixed(1).replace('.0', '')}h`;
  };

  if (!stat.category_durations || Object.keys(stat.category_durations).length === 0) {
    return (
      <div className="flex gap-3 flex-wrap mt-1">
        <p className="text-lg md:text-base font-semibold">{Math.round(stat.endurance_distance ?? stat.distance ?? 0)} km<span className="text-xs font-normal text-muted-foreground ml-0.5">🏃</span></p>
        <p className="text-lg md:text-base font-semibold">{formatHours(stat.strength_duration ?? 0)}<span className="text-xs font-normal text-muted-foreground ml-0.5">💪</span></p>
      </div>
    );
  }

  const emojiMap: Record<string, string> = {
    RUNNING: "🏃",
    STRENGTH: "💪",
    SWIMMING: "🏊",
    MOBILITY: "🧘",
    BOXING: "🥊",
    HIIT: "🔥",
    CARDIO_OTHER: "🚴",
    OTHER: "🔄",
  };

  const categories = Object.keys(stat.category_durations).sort((a,b) => stat.category_durations[b] - stat.category_durations[a]);

  return (
    <div className="flex gap-3 flex-wrap mt-1">
      {categories.map(cat => {
        const dur = stat.category_durations[cat]; // minutes
        const dist = stat.category_distances?.[cat]; // km
        const emoji = emojiMap[cat] || "🏃";
        
        if (dist && dist > 0 && cat !== "STRENGTH" && cat !== "MOBILITY" && cat !== "HIIT") {
          return (
            <p key={cat} className="text-lg md:text-base font-semibold" title={`${cat}: ${formatHours(dur)}`}>
              {Math.round(dist)} km<span className="text-xs font-normal text-muted-foreground ml-0.5">{emoji}</span>
            </p>
          );
        } else if (dur > 0) {
          return (
            <p key={cat} className="text-lg md:text-base font-semibold" title={cat}>
              {formatHours(dur)}<span className="text-xs font-normal text-muted-foreground ml-0.5">{emoji}</span>
            </p>
          );
        }
        return null;
      })}
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading, isError, error, refetch } = useDashboardData();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="w-8 h-8 border-4 border-vital-cyan border-t-transparent rounded-full animate-spin"></div>
        <p className="text-muted-foreground font-mono text-base md:text-sm">Lade VitalityAI Dashboard...</p>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <Card className="border-signal-rose/50 bg-signal-rose/10">
        <CardContent className="flex flex-col items-center justify-center p-8 space-y-4 text-center">
          <AlertTriangle className="h-12 w-12 text-signal-rose" />
          <h2 className="text-xl font-bold text-signal-rose">Server nicht erreichbar</h2>
          <p className="text-base md:text-sm text-signal-rose/80">
            {error instanceof Error ? error.message : "Unbekannter Fehler"}
          </p>
          <Button onClick={() => refetch()} variant="outline" className="mt-4 border-signal-rose text-signal-rose hover:bg-signal-rose/20">
            Erneut versuchen
          </Button>
        </CardContent>
      </Card>
    );
  }

  const {
    display_name,
    recommendation,
    planned_workouts,
    dashboard_goals,
    competitions,
    generated_at,
    insights_text,
    analytics,
    health,
    sleep,
    workouts,
    stats,
    predictions,
    performance_index,
    active_llm_model,
  } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Cockpit</h1>
            {generated_at && (
              <div className="flex items-center gap-1.5 mt-1 bg-accent/20 px-2 py-0.5 rounded-md border border-border/40">
                <span className="text-sm md:text-xs text-muted-foreground">
                  Stand: {format(new Date(generated_at), "HH:mm")}
                </span>
                <Button variant="ghost" size="icon" onClick={() => refetch()} className="h-5 w-5 text-muted-foreground hover:text-foreground">
                  <RefreshCw className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>
          <p className="text-muted-foreground text-base md:text-sm mt-1">VitalityAI Analyse für {display_name}</p>
        </div>
        {recommendation && (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="text-sm md:text-xs py-1 bg-accent/30 text-muted-foreground border-border/50">
              Training State: <span className="font-semibold text-foreground ml-1">
                {
                  recommendation.training_state === "BASE_BUILD" ? "Grundlagenaufbau" :
                  recommendation.training_state === "RACE_SPECIFIC" ? "Wettkampf-Vorbereitung" :
                  recommendation.training_state === "TAPER" ? "Tapering" :
                  recommendation.training_state === "RECOVERY" ? "Erholung" :
                  recommendation.training_state === "RETURN_TO_RUN" ? "Wiedereinstieg" :
                  recommendation.training_state === "PAUSED" ? "Pausiert" :
                  recommendation.training_state
                }
              </span>
            </Badge>
            <Badge className="text-sm md:text-xs py-1 bg-vital-cyan text-primary-foreground">
              {
                recommendation.fitness_recommendation === "STANDARD" ? "Normale Belastung" :
                recommendation.fitness_recommendation === "CAUTION" ? "Vorsicht (Reduziert)" :
                recommendation.fitness_recommendation === "PAUSE_RECOMMENDED" ? "Pause empfohlen" :
                recommendation.fitness_recommendation
              }
            </Badge>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Längsspalte Links: Coach, Prognosen, Workouts */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* Block F: Coach heute */}
          {recommendation && (
            <Card className="border-l-4 border-l-vital-violet shadow-sm bg-card overflow-hidden">
              <CardHeader className="bg-vital-violet/5 pb-4 border-b border-border/50">
                <CardTitle className="flex items-center gap-2 text-xl md:text-lg text-vital-violet w-full">
                  <Brain className="h-5 w-5 shrink-0" />
                  <span>Coach Empfehlung</span>
                  <SourceBadge source="Coach" />
                  {active_llm_model && (
                    <Badge variant="outline" className="ml-auto text-[10px] font-mono font-normal text-muted-foreground border-border/50 hidden sm:inline-flex truncate max-w-[200px]" title={active_llm_model}>
                      {active_llm_model}
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription className="text-foreground/80 font-medium">
                  {recommendation.summary || "Keine Zusammenfassung verfügbar"}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                {insights_text && (
                  <div className="text-base md:text-sm leading-relaxed text-muted-foreground bg-background rounded-lg p-4 border border-border/50">
                    {insights_text}
                  </div>
                )}

                {recommendation.primary_option && (
                  <div className="rounded-xl bg-background border border-vital-cyan/30 p-5 space-y-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-vital-cyan/5 rounded-bl-full -mr-4 -mt-4" />
                    <div className="flex items-start justify-between relative">
                      <div>
                        <h3 className="font-semibold text-xl md:text-lg text-foreground flex items-center gap-2">
                          {recommendation.primary_option.title}
                        </h3>
                        <p className="text-base md:text-sm text-muted-foreground mt-1">
                          Intensität: <span className="font-medium text-vital-cyan">{recommendation.primary_option.intensity}</span>
                        </p>
                      </div>
                      <Badge variant="secondary" className="bg-vital-cyan/10 text-vital-cyan border-none text-base md:text-sm px-3">
                        {recommendation.primary_option.duration_minutes} min
                      </Badge>
                    </div>
                    {recommendation.primary_option.instructions && recommendation.primary_option.instructions.length > 0 && (
                      <ul className="list-disc list-inside text-base md:text-sm text-muted-foreground space-y-1 relative">
                        {recommendation.primary_option.instructions.map((inst, i) => (
                          <li key={i}>{inst}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {recommendation.stop_criteria && recommendation.stop_criteria.length > 0 && (
                  <div className="p-4 bg-signal-rose/5 border border-signal-rose/20 rounded-xl">
                    <h4 className="text-base md:text-sm font-semibold text-signal-rose flex items-center gap-2 mb-2">
                      <AlertTriangle className="h-4 w-4" /> Abbruchkriterien
                    </h4>
                    <ul className="list-disc list-inside text-base md:text-sm text-signal-rose/80 space-y-1">
                      {recommendation.stop_criteria.map((c, i) => (
                        <li key={i}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Block E: Ziele & Prognosen */}
            <Card className="flex flex-col">
              <CardHeader className="pb-3 border-b border-border/50">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Target className="h-4 w-4 text-signal-amber" />
                  Prognosen & Ziele
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0 flex-1">
                <div className="p-4 border-b border-border/50 bg-background/50">
                  <h4 className="text-sm md:text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center justify-between">
                    <span>Lauf-Prognosen</span>
                    <SourceBadge source="RNZ" timestamp={analytics?.source_updated_at} />
                  </h4>
                  {predictions && predictions.length > 0 ? (
                    <div className="space-y-3">
                      {predictions.map((p, i) => (
                        <div key={i} className="flex items-center justify-between">
                          <span className="text-base md:text-sm font-medium">{formatDistance(p.distance_meters)}</span>
                          <span className="text-base md:text-sm text-vital-cyan font-mono">{formatDuration(p.predicted_seconds)}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-base md:text-sm text-muted-foreground">— keine Daten</p>
                  )}
                </div>
                <div className="p-4">
                  <h4 className="text-sm md:text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 flex items-center justify-between">
                    <span>Aktive Ziele</span>
                    <SourceBadge source="Coach" />
                  </h4>
                  {dashboard_goals && dashboard_goals.length > 0 ? (
                    <div className="space-y-3">
                      {dashboard_goals.map((g) => (
                        <div key={g.id} className="flex flex-col space-y-1 p-3 rounded-lg bg-background border border-border/50">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-base md:text-sm">{g.name || "Ohne Titel"}</span>
                            <Badge variant={g.status === "on_track" ? "default" : "secondary"} className="text-[10px]">
                              {g.status}
                            </Badge>
                          </div>
                          {g.target_date && (
                            <p className="text-sm md:text-xs text-muted-foreground">
                              Ziel: {format(new Date(g.target_date), "dd.MM.yyyy")}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-base md:text-sm text-muted-foreground">— keine Ziele</p>
                  )}

                  <h4 className="text-sm md:text-xs font-semibold text-muted-foreground uppercase tracking-wider mt-5 mb-3 flex items-center justify-between">
                    <span>Wettkämpfe</span>
                    <SourceBadge source="Coach" />
                  </h4>
                  {competitions && competitions.length > 0 ? (
                    <div className="space-y-3">
                      {competitions.map((c) => (
                        <div key={c.id} className="flex flex-col space-y-1 p-3 rounded-lg bg-background border border-border/50 border-l-2 border-l-signal-rose">
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-base md:text-sm">{c.name || "Ohne Titel"}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            {c.target_date && (
                              <span className="text-sm md:text-xs text-muted-foreground">
                                {format(new Date(c.target_date), "dd.MM.yyyy")}
                              </span>
                            )}
                            {c.distance_meters && (
                              <Badge variant="outline" className="text-[10px] py-0">{formatDistance(c.distance_meters)}</Badge>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-base md:text-sm text-muted-foreground">— keine Wettkämpfe</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Geplante Workouts (Zusatz von User) */}
            <Card className="flex flex-col">
              <CardHeader className="pb-3 border-b border-border/50">
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-signal-mint" />
                    Trainingsplan
                  </span>
                  <SourceBadge source="Coach" />
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 flex-1">
                {planned_workouts && planned_workouts.length > 0 ? (
                  <div className="space-y-3">
                    {planned_workouts.map((pw) => (
                      <div key={pw.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50 bg-background relative overflow-hidden group">
                        <div className="relative z-10">
                          <p className="font-medium text-base md:text-sm">{pw.title}</p>
                          <p className="text-sm md:text-xs text-muted-foreground mt-1">
                            {format(new Date(pw.scheduled_date), "EEEE, dd.MM.", { locale: de })} • {pw.duration_minutes} min • {pw.intensity}
                          </p>
                          {pw.instructions && (
                            <p className="text-sm md:text-xs text-muted-foreground/80 mt-2 italic border-l-2 border-border/50 pl-2">
                              {pw.instructions}
                            </p>
                          )}
                        </div>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground relative z-10" asChild title="Als ICS herunterladen">
                          <a href={`/api/backend/v1/dashboard/calendar/${pw.id}.ics`} download>
                            <Download className="h-4 w-4" />
                          </a>
                        </Button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center space-y-2 opacity-60">
                    <CalendarDays className="h-8 w-8 text-muted-foreground" />
                    <p className="text-base md:text-sm text-muted-foreground">Keine Workouts geplant.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Block C: Letzte Trainings */}
          <Card>
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="flex items-center justify-between text-base">
                <span className="flex items-center gap-2">
                  <ListOrdered className="h-4 w-4 text-foreground/80" />
                  Letzte Trainings
                </span>
                <SourceBadge source="AH" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {workouts && workouts.length > 0 ? (
                <div className="divide-y divide-border/50">
                  {workouts.slice(0, 5).map((w) => (
                    <div key={w.workout_id} className="p-4 hover:bg-muted/30 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col gap-1">
                          <span className="font-medium text-base md:text-sm">{w.workout_type}</span>
                          <span className="text-sm md:text-xs text-muted-foreground">{format(new Date(w.started_at), "dd.MM.yyyy HH:mm")}</span>
                        </div>
                        <div className="flex items-center gap-6 text-right">
                          <div className="flex flex-col gap-1">
                            <span className="text-base md:text-sm font-medium">{formatDistance(w.distance_meters)}</span>
                            <span className="text-sm md:text-xs text-muted-foreground">{formatDuration(w.duration_seconds)}</span>
                          </div>
                          <div className="flex flex-col gap-1 w-20">
                            <span className="text-base md:text-sm font-mono">{formatPace(w.average_pace_seconds_per_km)}</span>
                            <span className="text-sm md:text-xs text-muted-foreground">{w.average_heart_rate ? `${Math.round(w.average_heart_rate)} bpm` : "—"}</span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-2">
                        <RpeRating workoutId={w.workout_id} rpe={w.rpe} rpeSource={w.rpe_source} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center text-base md:text-sm text-muted-foreground">— keine Daten</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Längsspalte Rechts: Tagesform, Fitness, Volumen */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          
          <PerformanceIndexBlock data={performance_index} />
          <AdaptationCard />

          {/* Block A: Tagesform */}
          <Card>
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="flex items-center gap-2 text-base">
                <HeartPulse className="h-4 w-4 text-signal-mint" />
                Tagesform
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <p className="text-sm md:text-xs text-muted-foreground flex items-center gap-1">
                  HRV <MetricInfo metricKey="hrv" /> <SourceBadge source="AH" timestamp={health?.source_updated_at} />
                </p>
                <p className="text-xl font-semibold">{health?.hrv_value ? `${Math.round(health.hrv_value)} ms` : "—"}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm md:text-xs text-muted-foreground flex items-center gap-1">
                  Ruhepuls <MetricInfo metricKey="resting_heart_rate" /> <SourceBadge source="AH" timestamp={health?.source_updated_at} />
                </p>
                <p className="text-xl font-semibold">{health?.resting_heart_rate ? `${Math.round(health.resting_heart_rate)} bpm` : "—"}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm md:text-xs text-muted-foreground flex items-center gap-1">
                  Schlaf <MetricInfo metricKey="sleep_duration" /> <SourceBadge source="SLP" timestamp={sleep?.source_updated_at} />
                </p>
                <p className="text-xl font-semibold">
                  {sleep?.duration_minutes ? formatDuration(sleep.duration_minutes * 60) : "—"}
                </p>
                {sleep && (sleep.sleep_quality != null || sleep.wake_count != null || sleep.muscle_soreness != null || sleep.stress != null || sleep.mood != null) && (
                  <div className="pt-1 text-xs text-muted-foreground flex flex-col gap-0.5">
                    {sleep.sleep_quality != null && (
                      <div className="flex justify-between">
                        <span>Qualität:</span>
                        <span className="font-medium text-foreground">{sleep.sleep_quality}/10</span>
                      </div>
                    )}
                    {sleep.freshness != null && (
                      <div className="flex justify-between">
                        <span>Frische:</span>
                        <span className="font-medium text-foreground">{sleep.freshness}/10</span>
                      </div>
                    )}
                    {sleep.daytime_tiredness != null && (
                      <div className="flex justify-between">
                        <span>Müdigkeit:</span>
                        <span className="font-medium text-foreground">{sleep.daytime_tiredness}/10</span>
                      </div>
                    )}
                    {sleep.muscle_soreness != null && (
                      <div className="flex justify-between">
                        <span>Muskelkater:</span>
                        <span className="font-medium text-foreground">{sleep.muscle_soreness}/10</span>
                      </div>
                    )}
                    {sleep.stress != null && (
                      <div className="flex justify-between">
                        <span>Stress:</span>
                        <span className="font-medium text-foreground">{sleep.stress}/10</span>
                      </div>
                    )}
                    {sleep.mood != null && (
                      <div className="flex justify-between">
                        <span>Stimmung:</span>
                        <span className="font-medium text-foreground">{sleep.mood}/10</span>
                      </div>
                    )}
                    {(sleep.wake_count != null || sleep.wake_total_minutes != null) && (
                      <div className="flex justify-between">
                        <span>Wachphasen:</span>
                        <span className="font-medium text-foreground">
                          {sleep.wake_count ?? 0}x {sleep.wake_total_minutes ? `(${sleep.wake_total_minutes}m)` : ""}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="space-y-1">
                <p className="text-sm md:text-xs text-muted-foreground flex items-center justify-between">
                  <span className="flex items-center gap-1">Gewicht <MetricInfo metricKey="weight" /> <SourceBadge source="AH" timestamp={health?.source_updated_at} /></span>
                </p>
                <p className="text-xl font-semibold">{health?.weight_kg ? `${health.weight_kg.toFixed(1)} kg` : "—"}</p>
                {health?.weight_date && (
                  <p className="text-[10px] text-muted-foreground pt-1">Stand: {new Date(health.weight_date).toLocaleDateString('de-DE')}</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Block B: Fitnesszustand */}
          <Card>
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="flex items-center justify-between text-base">
                <span className="flex items-center gap-2">
                  <ActivitySquare className="h-4 w-4 text-vital-cyan" />
                  Fitnesszustand
                </span>
                <SourceBadge source="RNZ" timestamp={analytics?.source_updated_at} />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-5">
              {analytics ? (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-sm md:text-xs text-muted-foreground flex items-center gap-1">VO2max (effektiv) <MetricInfo metricKey="effective_vo2max" /></p>
                      <p className="text-xl font-semibold text-vital-cyan">{analytics.effective_vo2max?.toFixed(1) || "—"}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm md:text-xs text-muted-foreground flex items-center gap-1">Fitness (CTL) <MetricInfo metricKey="fitness_ctl" /></p>
                      <p className="text-xl font-semibold">{analytics.fitness_ctl ? Math.round(analytics.fitness_ctl) : "—"}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm md:text-xs text-muted-foreground flex items-center gap-1">Ermüdung (ATL) <MetricInfo metricKey="fatigue_atl" /></p>
                      <p className="text-xl font-semibold">{analytics.fatigue_atl ? Math.round(analytics.fatigue_atl) : "—"}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm md:text-xs text-muted-foreground flex items-center gap-1">Form (TSB) <MetricInfo metricKey="performance_tsb" /></p>
                      <p className={cn("text-xl font-semibold", 
                        (analytics.performance_tsb && analytics.performance_tsb > 0) ? "text-signal-mint" : 
                        (analytics.performance_tsb && analytics.performance_tsb < -20) ? "text-signal-rose" : "text-foreground"
                      )}>
                        {analytics.performance_tsb ? Math.round(analytics.performance_tsb) : "—"}
                      </p>
                    </div>
                    <div className="space-y-1 col-span-2 border-t border-border/50 pt-4 mt-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm md:text-xs text-muted-foreground flex items-center gap-1">A:C Ratio <MetricInfo metricKey="acwr" /></p>
                        <p className={cn("text-base md:text-sm font-semibold", 
                          (analytics.acute_chronic_workload_ratio && analytics.acute_chronic_workload_ratio > 1.3) ? "text-signal-rose" : 
                          (analytics.acute_chronic_workload_ratio && analytics.acute_chronic_workload_ratio < 0.8) ? "text-signal-amber" : "text-signal-mint"
                        )}>
                          {analytics.acute_chronic_workload_ratio?.toFixed(2) || "—"}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {analytics.marathon_shape_percent !== null && analytics.marathon_shape_percent !== undefined && (
                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between">
                        <p className="text-sm md:text-xs font-medium">Marathon-Shape</p>
                        <p className="text-sm md:text-xs font-mono">{Math.round(analytics.marathon_shape_percent)}%</p>
                      </div>
                      <div className="h-2 bg-accent rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-vital-violet transition-all duration-1000 ease-out" 
                          style={{ width: `${Math.min(100, Math.max(0, analytics.marathon_shape_percent))}%` }}
                        />
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="text-base md:text-sm text-muted-foreground text-center py-4">— keine Daten</p>
              )}
            </CardContent>
          </Card>

          {/* Block D: Volumen */}
          <Card>
            <CardHeader className="pb-3 border-b border-border/50">
              <CardTitle className="flex items-center justify-between text-base">
                <span className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-foreground/80" />
                  Volumen
                </span>
                <SourceBadge source="Coach" />
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="grid grid-cols-2 divide-x divide-y divide-border/50 border-b border-border/50">
                <div className="p-4 space-y-1">
                  <p className="text-sm md:text-xs text-muted-foreground flex justify-between">Woche <span>{stats?.week?.count || 0}x</span></p>
                  <VolumeStats stat={stats?.week} />
                </div>
                <div className="p-4 space-y-1">
                  <p className="text-sm md:text-xs text-muted-foreground flex justify-between">Monat <span>{stats?.month?.count || 0}x</span></p>
                  <VolumeStats stat={stats?.month} />
                </div>
              </div>
              <div className="grid grid-cols-2 divide-x divide-border/50">
                <div className="p-4 space-y-1 bg-background/50">
                  <p className="text-sm md:text-xs text-muted-foreground flex justify-between">Jahr <span>{stats?.year?.count || 0}x</span></p>
                  <VolumeStats stat={stats?.year} />
                </div>
                <div className="p-4 space-y-1 bg-background/50">
                  <p className="text-sm md:text-xs text-muted-foreground flex justify-between">Gesamt <span>{stats?.total?.count || 0}x</span></p>
                  <VolumeStats stat={stats?.total} />
                </div>
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
