import apiClient from "./apiClient";

export async function getHealth() {
  const { data } = await apiClient.get("/api/health");
  return data;
}

export async function getBranches(degree) {
  const params = degree ? { degree } : {};
  const { data } = await apiClient.get("/api/branches", { params });
  return data;
}

export async function getBranchById(id) {
  const { data } = await apiClient.get(`/api/branches/${id}`);
  return data;
}

export async function getBranchByCode(code) {
  const { data } = await apiClient.get(`/api/branches/code/${code}`);
  return data;
}

export async function getExams(params = {}) {
  const { data } = await apiClient.get("/api/exams", { params });
  return data;
}

export async function getEligibleExams() {
  const { data } = await apiClient.get("/api/exams/eligible");
  return data;
}

export async function getExamById(id) {
  const { data } = await apiClient.get(`/api/exams/${id}`);
  return data;
}

export async function getColleges(params = {}) {
  const { data } = await apiClient.get("/api/colleges", { params });
  return data;
}

export async function getCollegeById(id) {
  const { data } = await apiClient.get(`/api/colleges/${id}`);
  return data;
}

export async function getSwitchOptions(fromProfession) {
  const params = fromProfession ? { fromProfession } : {};
  const { data } = await apiClient.get("/api/switch/options", { params });
  return data;
}

export async function getSideIncomeOptions(params = {}) {
  const { data } = await apiClient.get("/api/side-income", { params });
  return data;
}

export async function getRecommendedSideIncome() {
  const { data } = await apiClient.get("/api/side-income/recommended");
  return data;
}
