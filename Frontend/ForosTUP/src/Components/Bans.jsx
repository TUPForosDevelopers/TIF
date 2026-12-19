import { useCallback, useEffect, useMemo, useState } from "react";
import { Button, Modal, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext.jsx";
import { banErrorMessage, getBans, revokeBan } from "../Services/banService.js";
import { showSuccessToast } from "../Services/UtilityServices/successToast.jsx";
import EditBan from "./BanModification.jsx";
import "./Bans.css";
import BanFilters from "./BanFilters.jsx";

import {
  BAN_SORTS,
  EMPTY_BAN_FILTERS,
  filterBans,
  hasActiveBanFilters,
  sortBans,
} from "../Services/UtilityServices/banFilters.js";

const DAY_MS = 86400000;
const END_LABELS = { activo: "Vence", vencido: "Venció", revocado: "Fin previsto" };
const STATUS_LABELS = { activo: "Activo", vencido: "Vencido", revocado: "Revocado" };

const formatDate = (value) => new Date(value).toLocaleDateString("es-AR");
const plural = (n, one, many) => (n === 1 ? `1 ${one}` : `${n} ${many}`);

const Bans = () => {
  const { token } = useAuth();

  const [sort, setSort] = useState("start-desc");
  const [bans, setBans] = useState([]);
  const [loadedAt, setLoadedAt] = useState(Date.now);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filters, setFilters] = useState(EMPTY_BAN_FILTERS);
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
    () => sortBans(filterBans(bans, filters), sort),
    [bans, filters, sort]
  );
  const filtersActive = hasActiveBanFilters(filters);
  const dateRangeInvalid = Boolean(filters.from && filters.to && filters.from > filters.to);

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

      <BanFilters
        filters={filters}
        onChange={setFilters}
        onClear={() => setFilters(EMPTY_BAN_FILTERS)}
        active={filtersActive}
        dateRangeInvalid={dateRangeInvalid}
      />
      {!loading && !error && (
        <div className="ban-results-bar">
          <p className="salvia-lede" aria-live="polite">
            {plural(visible.length, "baneo", "baneos")}
            {filtersActive && ` de ${bans.length}`}
          </p>
          <label className="ban-sort">
            <span>Ordenar por</span>
            <select className="form-select" value={sort} onChange={(event) => setSort(event.target.value)}>
              {BAN_SORTS.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
        </div>
      )}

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
            <li key={ban.id} className={`salvia-panel ban-card ban-card-${ban.status}`}>
              <div className="ban-card-header">
                <h2>{ban.bannedUser?.name ?? "Usuario no encontrado"}</h2>
                <span className={`ban-status ban-status-${ban.status}`}>
                  {STATUS_LABELS[ban.status] ?? ban.status}
                </span>
              </div>

              <div className="ban-card-body">
                <div>
                  <p className="ban-label">Motivo</p>
                  <p className="ban-reason">{ban.reason}</p>
                </div>
                <dl className="ban-meta">
                  <div><dt>ID</dt><dd className="ban-id" title={ban.id}>{ban.id.slice(0, 8)}</dd></div>
                  <div><dt>Aplicado por</dt><dd>{ban.adminUser?.name ?? "Administrador que ya no está"}</dd></div>
                  <div><dt>Inicio</dt><dd>{formatDate(ban.startDate)}</dd></div>
                  <div><dt>{END_LABELS[ban.status] ?? "Fin"}</dt><dd>{formatDate(ban.endDate)}</dd></div>
                  <div>
                    <dt>Duración</dt>
                    <dd>{plural(ban.duration, "día", "días")}{timeLeft(ban) && ` · ${timeLeft(ban)}`}</dd>
                  </div>
                </dl>
              </div>

              {ban.status === "activo" && (
                <div className="ban-card-footer">
                  <button className="btn salvia-primary" onClick={() => setEditing(ban)}>Modificar</button>
                  <button className="btn salvia-secondary" onClick={() => setBanToRevoke(ban)}>Desbanear</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div className="salvia-empty">
          <p>{bans.length ? "Ningún baneo coincide con los filtros." : "No hay baneos registrados."}</p>
          {bans.length > 0 && filtersActive && (
            <button className="btn salvia-secondary" onClick={() => setFilters(EMPTY_BAN_FILTERS)}>
              Limpiar filtros
            </button>
          )}
        </div>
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