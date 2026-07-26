import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { components } from "./types";

export type DashboardData = components["schemas"]["DashboardDataResponse"];
export type ChatRequest = components["schemas"]["ChatRequest"];
export type ChatResponse = components["schemas"]["ChatResponse"];

export interface GlossaryEntry {
  key?: string;
  metric?: string;
  name?: string;
  label?: string;
  // Backend glossary fields (GET /api/v1/glossary): short = concise,
  // long = detailed explanation, source_badge = e.g. "AH".
  short?: string;
  long?: string;
  description?: string;
  explanation?: string;
  typical_range?: string;
  range?: string;
  direction?: string;
  unit?: string;
  source_badge?: string;
  source_url?: string;
  source?: string;
}

export async function fetchGlossary(): Promise<GlossaryEntry[]> {
  const res = await fetch("/api/backend/v1/glossary");
  if (!res.ok) {
    throw new Error(`Failed to fetch glossary: ${res.statusText}`);
  }
  return res.json();
}

export function useGlossary() {
  return useQuery({
    queryKey: ["glossary"],
    queryFn: fetchGlossary,
    staleTime: 1000 * 60 * 60 * 24, // 24 hours (glossary rarely changes)
  });
}

export interface AdaptationNote {
  signal_type: string;
  severity: number;
  window_end_date: string;
  facts: string[];
  suggested_action: string;
  created_at: string;
}

export async function fetchAdaptationNotes(): Promise<AdaptationNote[]> {
  const res = await fetch("/api/backend/v1/adaptation/notes");
  if (!res.ok) {
    throw new Error(`Failed to fetch adaptation notes: ${res.statusText}`);
  }
  return res.json();
}

export function useAdaptationNotes() {
  return useQuery({
    queryKey: ["adaptationNotes"],
    queryFn: fetchAdaptationNotes,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: false,
  });
}

export async function fetchDashboardData(): Promise<DashboardData> {
  const res = await fetch("/api/backend/v1/dashboard/data");
  if (!res.ok) {
    throw new Error(`Failed to fetch dashboard data: ${res.statusText}`);
  }
  return res.json();
}

export function useDashboardData() {
  return useQuery({
    queryKey: ["dashboardData"],
    queryFn: fetchDashboardData,
  });
}

export async function sendChatMessage(message: string): Promise<ChatResponse> {
  const res = await fetch("/api/backend/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, chat_id: "web" }),
  });
  if (!res.ok) {
    throw new Error(`Failed to send message: ${res.statusText}`);
  }
  return res.json();
}

export function useChat() {
  return useMutation({
    mutationFn: sendChatMessage,
  });
}

export type ChatHistoryResponse = components["schemas"]["ChatHistoryResponse"];

export async function fetchChatHistory(): Promise<ChatHistoryResponse> {
  const res = await fetch("/api/backend/chat/history");
  if (!res.ok) {
    throw new Error(`Failed to fetch chat history: ${res.statusText}`);
  }
  return res.json();
}

export function useChatHistory() {
  return useQuery({
    queryKey: ["chatHistory"],
    queryFn: fetchChatHistory,
  });
}

export interface LlmConfig {
  primary_provider: string;
  primary_model_id: string;
  fallback_provider: string | null;
  fallback_model_id: string | null;
  catalog: Record<string, string[]>;
}

export type LlmConfigUpdate = Omit<LlmConfig, "catalog">;

export async function fetchLlmConfig(): Promise<LlmConfig> {
  const res = await fetch("/api/backend/v1/settings/llm");
  if (!res.ok) {
    throw new Error(`Failed to fetch LLM config: ${res.statusText}`);
  }
  return res.json();
}

export function useLlmConfig() {
  return useQuery({
    queryKey: ["llmConfig"],
    queryFn: fetchLlmConfig,
  });
}

export async function updateLlmConfig(data: LlmConfigUpdate): Promise<LlmConfig> {
  const res = await fetch("/api/backend/v1/settings/llm", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    let errorDetail = res.statusText;
    try {
      const errorData = await res.json();
      if (errorData.detail) {
        errorDetail = typeof errorData.detail === "string" ? errorData.detail : JSON.stringify(errorData.detail);
      }
    } catch (e) {
      // Ignore JSON parse error if response is not JSON
    }
    throw new Error(errorDetail);
  }
  return res.json();
}

export function useUpdateLlmConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateLlmConfig,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["llmConfig"] });
    },
  });
}

export interface VersionResponse {
  version: string;
  commit?: string;
  built_at?: string;
}

export async function fetchVersion(): Promise<VersionResponse> {
  const res = await fetch("/api/backend/v1/version");
  if (!res.ok) {
    throw new Error(`Failed to fetch version: ${res.statusText}`);
  }
  return res.json();
}

export function useVersion() {
  return useQuery({
    queryKey: ["version"],
    queryFn: fetchVersion,
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
    retry: false, // Don't spam retries if the endpoint isn't deployed yet
  });
}

export async function submitWorkoutRpe(input: { workout_id: string; rpe: number }): Promise<void> {
  const res = await fetch("/api/backend/v1/feedback/answer", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(`Failed to submit RPE: ${res.statusText}`);
  }
}

export function useSubmitWorkoutRpe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: submitWorkoutRpe,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboardData"] });
    },
  });
}
