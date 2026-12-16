import apiClient from "./apiClient";

export async function getQuizQuestions() {
  const { data } = await apiClient.get("/api/quiz/questions");
  return data;
}

export async function submitQuizAnswers(payload) {
  const { data } = await apiClient.post("/api/quiz/recommend", payload);
  return data;
}
