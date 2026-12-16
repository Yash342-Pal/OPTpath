import apiClient from "./apiClient";

export async function askAiAdvisor(payload) {
  const { data } = await apiClient.post("/api/ai/ask", payload);
  return data;
}

export async function generateAiActionPlan(payload) {
  const { data } = await apiClient.post("/api/ai/action-plan", payload);
  return data;
}

export async function runAiMockInterview(payload) {
  const { data } = await apiClient.post("/api/ai/mock-interview", payload);
  return data;
}
