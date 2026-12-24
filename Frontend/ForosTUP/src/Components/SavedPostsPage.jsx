import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import { useSavedPosts } from "../context/SavedPostsContext.jsx";
import {
  formatDate,
  getInitial,
  getPostPreview,
  normalizeSearch,
} from "../Services/UtilityServices/postUtils.js";
import "./SavedPostsPage.css";

export default function SavedPostsPage() {
  const { savedPosts, status, reload, toggle, isPending } = useSavedPosts();
  const [search, setSearch] = useState("");
  const query = normalizeSearch(search);

  const items = useMemo(
    () =>
      savedPosts
        .map((post) => ({ post, ...getPostPreview(post) }))
        .filter(({ post, heading, excerpt }) =>
          normalizeSearch(`${heading} ${excerpt} ${post.Person?.name || ""}`).includes(query)
        ),
    [savedPosts, query]
  );

  const handleRemove = async (postId) => {
    try {
      await toggle(postId);
    } catch (error) {
      toast.error(error.message || "No pudimos quitar la publicación de guardados.");
    }
  };

  const loading = status !== "ready" && status !== "failed";

  return (
    <main className="salvia-container salvia-directory">
      <h1 className="salvia-title">Guardados</h1>
      <p className="salvia-lede">Las publicaciones que guardaste para volver a leerlas.</p>

      <div className="salvia-toolbar">
        <label className="salvia-search">
          <span className="salvia-search-icon" aria-hidden="true" />
          <input className="form-control" type="search" aria-label="Buscar en guardados"
            placeholder="Buscar en tus guardados…" value={search}
            onChange={(event) => setSearch(event.target.value)} />
        </label>
      </div>

      {loading ? (
        <p className="salvia-empty" role="status"><Spinner size="sm" /> Cargando guardados…</p>
      ) : status === "failed" ? (
        <Alert variant="danger">
          No pudimos cargar tus guardados.{" "}
          <button className="btn salvia-secondary" onClick={reload}>Reintentar</button>
        </Alert>
      ) : items.length === 0 ? (
        <div className="salvia-empty">
          <p>{search ? "Ningún guardado coincide con tu búsqueda."
            : "Todavía no guardaste ninguna publicación."}</p>
          {search ? (
            <button className="btn salvia-secondary" onClick={() => setSearch("")}>Limpiar búsqueda</button>
          ) : (
            <Link className="btn salvia-primary" to="/foros">Explorar foros</Link>
          )}
        </div>
      ) : (
        <ul className="salvia-publication-list">
          {items.map(({ post, heading, excerpt }) => {
            const author = post.Person?.name || "Usuario";
            return (
              <li key={post.id} className="saved-item">
                <Link to={`/post/${post.id}`}>
                  <h3>{heading}</h3>
                  {excerpt && <p>{excerpt}</p>}
                  <div className="salvia-byline">
                    <span className="salvia-avatar" aria-hidden="true">{getInitial(author)}</span>
                    {author}<span aria-hidden="true">·</span>{formatDate(post.postDate)}
                  </div>
                </Link>
                <button className="btn salvia-secondary" disabled={isPending(post.id)}
                  onClick={() => handleRemove(post.id)}>
                  Quitar
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}