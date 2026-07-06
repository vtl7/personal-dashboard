"use client";

import * as React from "react";
import { useDashboardData } from "@/lib/api/client";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { de } from "@/lib/i18n/date-locale";
import { Activity, Download, CheckCircle2, HeartPulse, Target, TrendingUp, AlertTriangle } from "lucide-react";

export default function DashboardPage() {
  const { data, isLoading, isError, error, refetch } = useDashboardData();

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 space-y-4">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="text-muted-foreground">Lade Dashboard Daten...</p>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <Card className="border-rose-500/50 bg-rose-500/10">
        <CardContent className="flex flex-col items-center justify-center p-8 space-y-4 text-center">
          <AlertTriangle className="h-12 w-12 text-rose-500" />
          <h2 className="text-xl font-bold text-rose-500">Server nicht erreichbar</h2>
          <p className="text-sm text-rose-400">
            {error instanceof Error ? error.message : "Unbekannter Fehler"}
          </p>
          <Button onClick={() => refetch()} variant="outline" className="mt-4 border-rose-500 text-rose-500 hover:bg-rose-500/20">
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
    insights_text,
    analytics,
    health,
    stats,
  } = data;

  return (
    <div className="space-y-6">
      {/* Statuskopf */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Hallo {display_name}</h1>
          <p className="text-muted-foreground">Hier ist dein aktueller Status.</p>
        </div>
        {recommendation && (
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="text-sm py-1 bg-accent/50">
              Training State: <span className="font-semibold ml-1">{recommendation.training_state}</span>
            </Badge>
            <Badge className="text-sm py-1 bg-primary text-primary-foreground">
              {recommendation.fitness_recommendation}
            </Badge>
          </div>
        )}
      </div>

      {/* Insights */}
      {insights_text && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <p className="text-sm leading-relaxed">{insights_text}</p>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Tagesempfehlung */}
        {recommendation && (
          <Card className="col-span-1 md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-emerald-500" />
                Tagesempfehlung
              </CardTitle>
              <CardDescription>{recommendation.summary}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recommendation.primary_option ? (
                <div className="p-4 rounded-lg bg-card border border-border space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-lg">{recommendation.primary_option.title}</h3>
                    <Badge variant="secondary">{recommendation.primary_option.duration_minutes} min</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Intensität: <span className="font-medium text-foreground">{recommendation.primary_option.intensity}</span>
                  </p>
                  {recommendation.primary_option.instructions && recommendation.primary_option.instructions.length > 0 && (
                    <ul className="list-disc list-inside text-sm text-muted-foreground mt-2 space-y-1">
                      {recommendation.primary_option.instructions.map((inst, i) => (
                        <li key={i}>{inst}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Keine primäre Option verfügbar.</p>
              )}

              {recommendation.alternatives && recommendation.alternatives.length > 0 && (
                <div className="mt-4">
                  <h4 className="text-sm font-semibold mb-2">Alternativen</h4>
                  <div className="space-y-2">
                    {recommendation.alternatives.map((alt, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded bg-accent/30 border border-border/50 text-sm">
                        <span>{alt.title} ({alt.duration_minutes} min)</span>
                        <Badge variant="outline">{alt.intensity}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {recommendation.stop_criteria && recommendation.stop_criteria.length > 0 && (
                <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg">
                  <h4 className="text-sm font-semibold text-rose-500 flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-4 w-4" /> Stop Criteria
                  </h4>
                  <ul className="list-disc list-inside text-sm text-rose-400 space-y-1">
                    {recommendation.stop_criteria.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="space-y-6 flex flex-col">
          {/* Health Snapshot */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <HeartPulse className="h-5 w-5 text-rose-400" />
                Health Snapshot
              </CardTitle>
            </CardHeader>
            <CardContent>
              {health ? (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Ruhepuls</p>
                    <p className="text-xl font-semibold">{health.resting_heart_rate ? `${Math.round(health.resting_heart_rate)} bpm` : "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">HRV</p>
                    <p className="text-xl font-semibold">{health.hrv_value ? `${Math.round(health.hrv_value)} ms` : "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Gewicht</p>
                    <p className="text-xl font-semibold">{health.weight_kg ? `${health.weight_kg.toFixed(1)} kg` : "—"}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Datum</p>
                    <p className="text-sm font-medium">{format(new Date(health.metric_date), "dd.MM.", { locale: de })}</p>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Keine Daten.</p>
              )}
            </CardContent>
          </Card>

          {/* Periodenstatistik */}
          {stats && stats.week && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <TrendingUp className="h-5 w-5 text-blue-400" />
                  Diese Woche
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Workouts</p>
                    <p className="text-xl font-semibold">{stats.week.count}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs text-muted-foreground">Dauer</p>
                    <p className="text-xl font-semibold">{Math.round(stats.week.duration / 3600)} h</p>
                  </div>
                  <div className="space-y-1 col-span-2">
                    <p className="text-xs text-muted-foreground">Distanz</p>
                    <p className="text-xl font-semibold">{(stats.week.distance / 1000).toFixed(1)} km</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Geplante Workouts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-primary" />
                Geplante Workouts
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {planned_workouts && planned_workouts.length > 0 ? (
              <div className="space-y-3">
                {planned_workouts.map((pw) => (
                  <div key={pw.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-card">
                    <div>
                      <p className="font-medium text-sm">{pw.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(pw.scheduled_date), "EEEE, dd.MM.", { locale: de })} • {pw.duration_minutes} min • {pw.intensity}
                      </p>
                    </div>
                    <Button variant="ghost" size="icon" asChild title="Als ICS herunterladen">
                      <a href={`/api/backend/v1/dashboard/calendar/${pw.id}.ics`} download>
                        <Download className="h-4 w-4" />
                      </a>
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Keine Workouts geplant.</p>
            )}
          </CardContent>
        </Card>

        {/* Ziele */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-orange-400" />
              Aktuelle Ziele
            </CardTitle>
          </CardHeader>
          <CardContent>
            {dashboard_goals && dashboard_goals.length > 0 ? (
              <div className="space-y-3">
                {dashboard_goals.map((g) => (
                  <div key={g.id} className="flex flex-col space-y-1 p-3 rounded-lg border border-border bg-card">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-sm">{g.name || "Ohne Titel"}</span>
                      <Badge variant={g.status === "on_track" ? "default" : "secondary"}>
                        {g.status}
                      </Badge>
                    </div>
                    {g.target_date && (
                      <p className="text-xs text-muted-foreground">
                        Ziel: {format(new Date(g.target_date), "dd.MM.yyyy")}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Keine aktiven Ziele.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
