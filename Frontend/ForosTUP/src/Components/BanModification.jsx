import { useState } from "react";
import { Button, Modal } from "react-bootstrap";
import ValidationMessage from "./ValidationMessage.jsx";
import { useFieldValidation } from "../hooks/useFieldValidation.js";
import { useAuth } from "../context/AuthContext.jsx";
import { banErrorMessage, updateBan } from "../Services/banService.js";
import { showSuccessToast } from "../Services/UtilityServices/successToast.jsx";
import { validateBanDuration } from "../Services/UtilityServices/formValidation.js";

const EditBan = ({ ban, onClose, onUpdated }) => {
  const { token } = useAuth();
  const [form, setForm] = useState({ reason: ban.reason, duration: String(ban.duration) });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validation = useFieldValidation({
    reason: form.reason.trim() ? "" : "El motivo del baneo es obligatorio.",
    duration: validateBanDuration(form.duration),
  }, "editban");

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
      await updateBan(ban.id, form, token);
      showSuccessToast("Baneo modificado correctamente.");
      await onUpdated();
      onClose();
    } catch (updateError) {
      setError(banErrorMessage(updateError, "No pudimos modificar el baneo."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Modal.Header closeButton={!loading}>
        <Modal.Title>Modificar baneo</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <p>Estás modificando el baneo de <strong>{ban.bannedUser?.name ?? "este usuario"}</strong>.</p>
        <ValidationMessage notice>{error}</ValidationMessage>
        <form id="edit-ban-form" className="salvia-form" onSubmit={handleSubmit} noValidate>
          <div className="salvia-form-field">
            <label htmlFor="editban-reason">Motivo</label>
            <input {...validation.field("reason")} name="reason" className="form-control"
              type="text" value={form.reason} onChange={handleChange} />
            <ValidationMessage id="editban-reason-error">{validation.show("reason")}</ValidationMessage>
          </div>
          <div className="salvia-form-field">
            <label htmlFor="editban-duration">Duración (días)</label>
            <input {...validation.field("duration")} name="duration" className="form-control"
              type="number" min="1" value={form.duration} onChange={handleChange} />
            <ValidationMessage id="editban-duration-error">{validation.show("duration")}</ValidationMessage>
            <p className="ban-help">
              La duración se cuenta desde el día en que se aplicó el baneo. Si el nuevo plazo ya
              pasó, el baneo termina hoy.
            </p>
          </div>
        </form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" disabled={loading} onClick={onClose}>Cancelar</Button>
        <Button type="submit" form="edit-ban-form" disabled={loading}>
          {loading ? "Guardando..." : "Guardar cambios"}
        </Button>
      </Modal.Footer>
    </>
  );
};

export default EditBan;