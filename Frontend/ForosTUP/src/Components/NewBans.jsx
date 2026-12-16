import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import ValidationMessage from "./ValidationMessage.jsx";
import { useFieldValidation } from "../hooks/useFieldValidation.js";
import { useAuth } from "../context/AuthContext.jsx";
import { banErrorMessage, createBan } from "../Services/banService.js";
import { showSuccessToast } from "../Services/UtilityServices/successToast.jsx";
import { validateBanDuration } from "../Services/UtilityServices/formValidation.js";

const NewBan = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { token } = useAuth();

  const userId = searchParams.get("userId") || "";
  const userName = searchParams.get("userName") || "Usuario seleccionado";

  const [form, setForm] = useState({ reason: "", duration: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validation = useFieldValidation({
    reason: form.reason.trim() ? "" : "El motivo del baneo es obligatorio.",
    duration: validateBanDuration(form.duration),
  }, "newban");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    setError("");
    if (!validation.submit(event.currentTarget)) return;

    setLoading(true);
    try {
      await createBan({ userId, ...form }, token);
      showSuccessToast("Usuario baneado correctamente");
      navigate(-1);
    } catch (banError) {
      setError(banErrorMessage(banError, "No pudimos aplicar el baneo. Intentá de nuevo."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="salvia-auth">
      <section className="salvia-panel salvia-auth-card" aria-labelledby="newban-title">
        <h1 id="newban-title">Nuevo baneo</h1>

        {!userId ? (
          <>
            <p className="salvia-lede">No se seleccionó ningún usuario para banear.</p>
            <p className="salvia-auth-footer"><Link to="/main">Volver al inicio</Link></p>
          </>
        ) : (
          <>
            <p className="salvia-lede">
              Vas a banear a <strong>{userName}</strong>. El baneo quedará registrado a tu nombre.
            </p>
            <ValidationMessage notice>{error}</ValidationMessage>
            <form className="salvia-form" onSubmit={handleSubmit} noValidate>
              <div className="salvia-form-field">
                <label htmlFor="newban-reason">Motivo <span aria-hidden="true">*</span></label>
                <input {...validation.field("reason")} name="reason" className="form-control" type="text"
                  placeholder="Ej: comportamiento ofensivo" value={form.reason} onChange={handleChange} />
                <ValidationMessage id="newban-reason-error">{validation.show("reason")}</ValidationMessage>
              </div>
              <div className="salvia-form-field">
                <label htmlFor="newban-duration">Duración (días) <span aria-hidden="true">*</span></label>
                <input {...validation.field("duration")} name="duration" className="form-control" type="number"
                  min="1" placeholder="Cantidad de días" value={form.duration} onChange={handleChange} />
                <ValidationMessage id="newban-duration-error">{validation.show("duration")}</ValidationMessage>
              </div>
              <button className="btn salvia-primary salvia-auth-submit" disabled={loading}>
                {loading ? "Baneando…" : "Aplicar baneo"}
              </button>
            </form>
            <p className="salvia-auth-footer">
              <button type="button" className="btn btn-link p-0" onClick={() => navigate(-1)}>Cancelar</button>
            </p>
          </>
        )}
      </section>
    </main>
  );
};

export default NewBan;