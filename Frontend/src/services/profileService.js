import apiClient from "./apiClient";

export async function getProfile() {
  const { data } = await apiClient.get("/api/profile");
  return data;
}

export async function updateProfile(payload) {
  const { data } = await apiClient.put("/api/profile", payload);
  return data;
}

export async function getSummaryReport() {
  const { data } = await apiClient.get("/api/profile/summary-report");
  return data;
}

export async function getOpportunities() {
  const { data } = await apiClient.get("/api/opportunities");
  return data;
}
