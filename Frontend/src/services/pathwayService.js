import apiClient from "./apiClient";

export async function getPathwayStages() {
  const { data } = await apiClient.get("/api/pathways/stages");
  return data;
}

export async function startPathway(level) {
  const params = level ? { level } : {};
  const { data } = await apiClient.get("/api/pathways/start", { params });
  return data;
}

export async function getNextPathwayNodes(nodeId) {
  const { data } = await apiClient.get(`/api/pathways/${nodeId}/next`);
  return data;
}
