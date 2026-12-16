import apiClient from "./apiClient";

export async function getRoadmapByCareerId(careerId, level = "beginner") {
  const { data } = await apiClient.get(`/api/roadmaps/${careerId}`, {
    params: { level },
  });
  return data;
}

export async function getRoadmapProgress(careerId) {
  const { data } = await apiClient.get(`/api/roadmaps/${careerId}/progress`);
  return data;
}

export async function toggleRoadmapStep(careerId, stepId) {
  const { data } = await apiClient.post(
    `/api/roadmaps/${careerId}/steps/${stepId}/toggle`
  );
  return data;
}
