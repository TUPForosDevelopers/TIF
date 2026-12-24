import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext.jsx";
import { getSavedPosts, savePost, unsavePost } from "../Services/savedPostService.js";

const SavedPostsContext = createContext(null);

export function SavedPostsProvider({ children }) {
  const { token } = useAuth();
  const [savedPosts, setSavedPosts] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | loading | ready | failed
  const [pending, setPending] = useState(() => new Set());

  const load = useCallback(async () => {
    if (!token) {
      setSavedPosts([]);
      setStatus("idle");
      return;
    }
    setStatus((current) => (current === "ready" ? current : "loading"));
    try {
      setSavedPosts(await getSavedPosts(token));
      setStatus("ready");
    } catch {
      setStatus("failed");
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const savedIds = useMemo(() => new Set(savedPosts.map((post) => post.id)), [savedPosts]);

  const toggle = useCallback(async (postId) => {
    if (!token || pending.has(postId)) return;
    const shouldUnsave = savedIds.has(postId);
    setPending((current) => new Set(current).add(postId));
    try {
      await (shouldUnsave ? unsavePost(postId, token) : savePost(postId, token));
      await load();
    } finally {
      setPending((current) => {
        const next = new Set(current);
        next.delete(postId);
        return next;
      });
    }
  }, [token, pending, savedIds, load]);

  const value = useMemo(() => ({
    savedPosts,
    status,
    reload: load,
    toggle,
    isSaved: (postId) => savedIds.has(postId),
    isPending: (postId) => pending.has(postId),
  }), [savedPosts, status, load, toggle, savedIds, pending]);

  return <SavedPostsContext.Provider value={value}>{children}</SavedPostsContext.Provider>;
}

export const useSavedPosts = () => {
  const context = useContext(SavedPostsContext);
  if (!context) throw new Error("useSavedPosts debe usarse dentro de SavedPostsProvider");
  return context;
};