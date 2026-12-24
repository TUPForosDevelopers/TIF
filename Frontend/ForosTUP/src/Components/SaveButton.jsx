import { Button } from "react-bootstrap";
import { toast } from "react-toastify";
import { useSavedPosts } from "../context/SavedPostsContext.jsx";

const BookmarkIcon = ({ filled }) => (
  <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true" focusable="false"
    style={{ marginRight: ".35rem" }}>
    <path d="M3 2.5A1.5 1.5 0 0 1 4.5 1h7A1.5 1.5 0 0 1 13 2.5V15l-5-3.2L3 15V2.5Z"
      fill={filled ? "currentColor" : "none"} stroke="currentColor"
      strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);

export default function SaveButton({ postId, requireAuth }) {
  const { isSaved, isPending, toggle, status } = useSavedPosts();
  const saved = isSaved(postId);

  const handleClick = () => requireAuth(async () => {
    try {
      await toggle(postId);
    } catch (error) {
      toast.error(error.message || "No pudimos actualizar tus guardados.");
    }
  });

  return (
    <Button type="button" size="sm" variant="outline-secondary" className="reaction-button"
      aria-pressed={saved} title={saved ? "Quitar de guardados" : "Guardar publicación"}
      disabled={isPending(postId) || status === "loading"} onClick={handleClick}>
      <BookmarkIcon filled={saved} />
      {saved ? "Guardado" : "Guardar"}
    </Button>
  );
}