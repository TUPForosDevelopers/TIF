import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Modal, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext.jsx";
import { banErrorMessage, getBans, revokeBan } from "../Services/banService.js";
import { showSuccessToast } from "../Services/UtilityServices/successToast.jsx";
import EditBan from "./BanModification.jsx";
import "./Bans.css";

const DAY_MS = 86400000;
const STATUS_LABELS = { activo: "Activo", vencido: "Vencido", revocado: "Revocado" };
const FILTERS = [
  ["todos", "Todos"],
  ["activo", "Activos"],
  ["vencido", "Vencidos"],
  ["revocado", "Revocados"],
];

const formatDate = (value) => new Date(value).toLocaleDateString("es-AR");
const plural = (n, one, many) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

const Bans = () => {
  const { token } = useAuth();

  const [bans, setBans] = useState([]);
  const [loadedAt, setLoadedAt] = useState(Date.now);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("todos");
  const [editing, setEditing] = useState(null);
  const [banToRevoke, setBanToRevoke] = useState(null);
  const [revoking, setRevoking] = useState(false);

  const loadBans = useCallback(async () => {
    try {
      setError("");
      setBans(await getBans(token));
      setLoadedAt(Date.now());
    } catch (loadError) {
      setError(loadError.message || "No pudimos cargar los baneos.");
      setBans([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) loadBans();
  }, [token, loadBans]);

  const visible = useMemo(
    () =>
      bans
        .filter((ban) => filter === "todos" || ban.status === filter)
        .sort((a, b) => new Date(b.startDate) - new Date(a.startDate)),
    [bans, filter]
  );

  const timeLeft = (ban) => {
    if (ban.status !== "activo") return "";
    const days = Math.ceil((new Date(ban.endDate) - loadedAt) / DAY_MS);
    return days <= 0 ? "vence hoy" : `${plural(days, "día restante", "días restantes")}`;
  };

  const confirmRevoke = async () => {
    try {
      setRevoking(true);
      await revokeBan(banToRevoke.id, token);
      setBanToRevoke(null);
      await loadBans();
      showSuccessToast("Usuario desbaneado correctamente");
    } catch (revokeError) {
      toast.error(banErrorMessage(revokeError, "No se pudo desbanear al usuario."));
    } finally {
      setRevoking(false);
    }
  };

  return (
    <main className="salvia-container salvia-directory">
      <h1 className="salvia-title">Baneos</h1>
      <p className="salvia-lede">Revisá y administrá los baneos aplicados en la comunidad.</p>

      <div className="salvia-toolbar">
        <select className="form-select" style={{ maxWidth: "14rem" }} aria-label="Filtrar por estado"
          value={filter} onChange={(event) => setFilter(event.target.value)}>
          {FILTERS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        {!loading && !error && (
          <span className="salvia-lede">{plural(visible.length, "baneo", "baneos")}</span>
        )}
      </div>

      {loading ? (
        <p className="salvia-empty" role="status"><Spinner size="sm" /> Cargando baneos…</p>
      ) : error ? (
        <div className="salvia-empty">
          <p>{error}</p>
          <button className="btn salvia-secondary" onClick={() => { setLoading(true); loadBans(); }}>
            Reintentar
          </button>
        </div>
      ) : visible.length ? (
        <ul className="ban-list">
          {visible.map((ban) => (
            <li key={ban.id} className="salvia-panel ban-card">
              <div className="ban-card-header">
                <h2>{ban.bannedUser?.name ?? "Usuario no encontrado"}</h2>
                <span className={`ban-status ban-status-${ban.status}`}>
                  {STATUS_LABELS[ban.status] ?? ban.status}
                </span>
              </div>
              <p className="ban-reason">{ban.reason}</p>
              <p className="ban-meta">
                <span>Aplicado por {ban.adminUser?.name ?? "un administrador que ya no está"}</span>
                <span>Desde el {formatDate(ban.startDate)}</span>
                <span>
                  {plural(ban.duration, "día", "días")}
                  {timeLeft(ban) && ` · ${timeLeft(ban)}`}
                </span>
              </p>
              {ban.status === "activo" && (
                <div className="ban-actions">
                  <button className="btn salvia-primary" onClick={() => setEditing(ban)}>Modificar</button>
                  <button className="btn salvia-secondary" onClick={() => setBanToRevoke(ban)}>Desbanear</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="salvia-empty">
          {bans.length ? "No hay baneos con ese estado." : "No hay baneos registrados."}
        </p>
      )}

      <Modal dialogClassName="salvia-dialog" show={!!editing} onHide={() => setEditing(null)} centered>
        {editing && (
          <EditBan ban={editing} onClose={() => setEditing(null)} onUpdated={loadBans} />
        )}
      </Modal>

      <Modal dialogClassName="salvia-dialog" show={!!banToRevoke}
        onHide={() => !revoking && setBanToRevoke(null)} centered>
        <Modal.Header closeButton={!revoking}>
          <Modal.Title>Desbanear usuario</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>
            ¿Querés levantar el baneo de <strong>{banToRevoke?.bannedUser?.name ?? "este usuario"}</strong>?
            Un baneo revocado no se puede reactivar: si hace falta, habría que crear uno nuevo.
          </p>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" disabled={revoking} onClick={() => setBanToRevoke(null)}>Cancelar</Button>
          <Button disabled={revoking} onClick={confirmRevoke}>{revoking ? "Guardando..." : "Desbanear"}</Button>
        </Modal.Footer>
      </Modal>
    </main>
  );
};

export default Bans;