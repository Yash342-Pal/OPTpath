import apiClient from "./apiClient";

export async function getCareers(params = {}) {
  const { data } = await apiClient.get("/api/careers", { params });
  return data;
}

export async function getCareerById(id) {
  const { data } = await apiClient.get(`/api/careers/${id}`);
  return data;
}

export async function compareCareers(ids) {
  const idsParam = Array.isArray(ids) ? ids.join(",") : ids;
  const { data } = await apiClient.get("/api/careers/compare", {
    params: { ids: idsParam },
  });
  return data;
}

export async function getCareerFit(id) {
  const { data } = await apiClient.get(`/api/careers/${id}/fit`);
  return data;
}
