import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { components } from "./types";

export type DashboardData = components["schemas"]["DashboardDataResponse"];
export type ChatRequest = components["schemas"]["ChatRequest"];
export type ChatResponse = components["schemas"]["ChatResponse"];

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
