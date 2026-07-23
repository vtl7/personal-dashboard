"use client";

import React, { useState, useEffect } from "react";
import { useLlmConfig, useUpdateLlmConfig } from "@/lib/api/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, CheckCircle, Cpu } from "lucide-react";

export function LlmSettingsCard() {
  const { data: config, isPending, isError, error: fetchError } = useLlmConfig();
  const updateConfig = useUpdateLlmConfig();

  const [primaryOption, setPrimaryOption] = useState<string>("");
  const [fallbackOption, setFallbackOption] = useState<string>("none");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (config) {
      if (config.primary_provider && config.primary_model_id) {
        setPrimaryOption(`${config.primary_provider}:::${config.primary_model_id}`);
      }
      if (config.fallback_provider && config.fallback_model_id) {
        setFallbackOption(`${config.fallback_provider}:::${config.fallback_model_id}`);
      } else {
        setFallbackOption("none");
      }
    }
  }, [config]);

  if (isPending) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Cpu className="h-4 w-4" /> LLM Modelle
          </CardTitle>
          <Skeleton className="h-4 w-1/2 mt-2" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Cpu className="h-4 w-4" /> LLM Modelle
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="p-4 bg-destructive/10 text-destructive rounded-lg flex items-center gap-2">
            <AlertCircle className="h-5 w-5" />
            <p>Fehler beim Laden der Einstellungen: {fetchError?.message}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const catalog = config?.catalog || {};
  const hasModels = Object.values(catalog).some(models => models.length > 0);

  const options = Object.entries(catalog).flatMap(([provider, models]) =>
    models.map((model) => ({
      value: `${provider}:::${model}`,
      label: `${provider} - ${model}`,
    }))
  );

  const handleSave = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    let primary_provider = "";
    let primary_model_id = "";
    if (primaryOption) {
      const parts = primaryOption.split(":::");
      primary_provider = parts[0];
      primary_model_id = parts[1];
    } else {
      setErrorMsg("Hauptmodell muss ausgewählt sein.");
      return;
    }

    let fallback_provider: string | null = null;
    let fallback_model_id: string | null = null;
    if (fallbackOption && fallbackOption !== "none") {
      const parts = fallbackOption.split(":::");
      fallback_provider = parts[0];
      fallback_model_id = parts[1];
    }

    try {
      await updateConfig.mutateAsync({
        primary_provider,
        primary_model_id,
        fallback_provider,
        fallback_model_id,
      });
      setSuccessMsg("Einstellungen erfolgreich gespeichert.");
      setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err: any) {
      setErrorMsg(err.message || "Ein unbekannter Fehler ist aufgetreten.");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cpu className="h-4 w-4" /> LLM Modelle
        </CardTitle>
        <CardDescription>Wähle das Hauptmodell und ein optionales Fallback-Modell aus den im Backend konfigurierten Providern.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!hasModels ? (
          <div className="p-4 bg-amber-500/10 border border-amber-500/30 text-amber-200 rounded-lg flex items-start gap-2 text-sm">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <p>Keine Modelle im Katalog verfügbar. Bitte prüfe die API-Schlüssel im Backend (z.B. OPENAI_API_KEY).</p>
          </div>
        ) : (
          <>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">
                Hauptmodell
              </label>
              <Select value={primaryOption} onValueChange={setPrimaryOption}>
                <SelectTrigger>
                  <SelectValue placeholder="Wähle ein Hauptmodell" />
                </SelectTrigger>
                <SelectContent>
                  {options.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">
                Fallback-Modell
              </label>
              <Select value={fallbackOption} onValueChange={setFallbackOption}>
                <SelectTrigger>
                  <SelectValue placeholder="Kein Fallback" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Kein Fallback</SelectItem>
                  {options.map((opt) => (
                    <SelectItem key={`fallback-${opt.value}`} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        {errorMsg && (
          <div className="p-3 bg-destructive/10 text-destructive rounded-lg flex items-center gap-2 text-sm mt-4">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <p>{errorMsg}</p>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-primary/15 border border-primary/30 rounded-lg flex items-center gap-2 text-sm mt-4">
            <CheckCircle className="h-4 w-4 text-primary shrink-0" />
            <p>{successMsg}</p>
          </div>
        )}
      </CardContent>

      <CardFooter className="border-t border-border p-5 pt-5">
        <Button 
          onClick={handleSave} 
          disabled={!hasModels || updateConfig.isPending}
          className="w-full sm:w-auto"
        >
          {updateConfig.isPending ? "Speichern..." : "Speichern"}
        </Button>
      </CardFooter>
    </Card>
  );
}
