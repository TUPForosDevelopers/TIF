import { httpRequest } from "./httpClient.js";
import { postFromApi } from "../adapters/postAdapter.js";
import { getUsersById } from "./userService.js";

export const getSavedPosts = async (token) => {
  const saved = await httpRequest("/SavedPost", { token });
  const authors = await getUsersById(saved.map(({ post }) => post.poster));
  return saved.map(({ post, savedAt }) => ({
    ...postFromApi(post),
    Person: authors.get(post.poster),
    savedAt,
  }));
};

export const savePost = (postId, token) =>
  httpRequest(`/SavedPost/${postId}`, { method: "PUT", token });

export const unsavePost = (postId, token) =>
  httpRequest(`/SavedPost/${postId}`, { method: "DELETE", token });