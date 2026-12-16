import apiClient from "./apiClient";

export async function getBookmarks(type) {
  const params = type ? { type } : {};
  const { data } = await apiClient.get("/api/bookmarks", { params });
  return data;
}

export async function addBookmark(itemType, itemId) {
  const { data } = await apiClient.post("/api/bookmarks", { itemType, itemId });
  return data;
}

export async function removeBookmark(itemType, itemId) {
  await apiClient.delete(`/api/bookmarks/${itemType}/${itemId}`);
}
