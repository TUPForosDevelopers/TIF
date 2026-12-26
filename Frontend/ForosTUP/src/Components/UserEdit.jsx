import { startTransition, useEffect, useRef, useState, logout } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button, Modal, Spinner } from "react-bootstrap";
import ValidationMessage from "./ValidationMessage.jsx";
import { useFieldValidation } from "../hooks/useFieldValidation.js";
import { useAuth } from "../context/AuthContext.jsx";
import { deleteUser, getCurrentUser, updateUser } from "../Services/userService.js";
import { showSuccessToast } from "../Services/UtilityServices/successToast.jsx";
import {
  submissionError,
  validateEmail,
  validatePassword,
} from "../Services/UtilityServices/formValidation.js";

const profileFields = [
  { name: "name", label: "Nombre", type: "text", autoComplete: "name" },
  { name: "email", label: "Correo electrónico", type: "email", autoComplete: "email" },
];

const passwordFields = [
  { name: "currentPassword", label: "Contraseña actual", type: "password", autoComplete: "current-password", full: true },
  { name: "password", label: "Nueva contraseña", type: "password", autoComplete: "new-password" },
  { name: "confirmPassword", label: "Confirmar nueva contraseña", type: "password", autoComplete: "new-password" },
];

// Mensajes conocidos del back, traducidos y asignados al campo que corresponde.
const KNOWN_ERRORS = {
  "Current password is incorrect.": ["currentPassword", "La contraseña actual no es correcta."],
  "The new password must be different from the current one.": ["password", "La nueva contraseña debe ser distinta de la actual."],
  "An account for this email address already exists.": ["email", "Este correo ya está registrado."],
};

const DELETE_ERRORS = {
  "Current password is required to delete the account.": "Ingresá tu contraseña para confirmar.",
  "Current password is incorrect.": "La contraseña no es correcta.",
};

const EMPTY_FORM = { name: "", email: "", currentPassword: "", password: "", confirmPassword: "" };

export default function UserEdit() {
  const { token, login, logout } = useAuth();
  const navigate = useNavigate();
  const originalProfile = useRef(null);

  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState("loading"); // loading | ready | failed
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [showDelete, setShowDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const closeDelete = () => {
    if (deleting) return;
    setShowDelete(false);
    setDeletePassword("");
    setDeleteError("");
  };

  const handleDeleteAccount = async (event) => {
    event.preventDefault();
    if (deleting) return;
    if (!deletePassword) {
      setDeleteError("Ingresá tu contraseña para confirmar.");
      return;
    }

    setDeleting(true);
    setDeleteError("");
    try {
      await deleteUser(deletePassword, token);
      showSuccessToast("Tu cuenta fue eliminada.");
      startTransition(() => {
        navigate("/register", { replace: true });
        logout();
      });
    } catch (deleteErr) {
      setDeleteError(
        (deleteErr.status === 400 && DELETE_ERRORS[deleteErr.message]) ||
        submissionError(deleteErr, "No pudimos eliminar tu cuenta. Intentá de nuevo.")
      );
      setDeleting(false);
    }
  };

  const changingPassword = form.password !== "";

  const validation = useFieldValidation({
    name: form.name.trim() ? "" : "Ingresá tu nombre.",
    email: validateEmail(form.email),
    currentPassword: changingPassword && !form.currentPassword
      ? "Ingresá tu contraseña actual para cambiarla." : "",
    password: changingPassword ? validatePassword(form.password) : "",
    confirmPassword: changingPassword && form.password !== form.confirmPassword
      ? "Las contraseñas no coinciden." : "",
  }, "useredit");

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    (async () => {
      try {
        const profile = await getCurrentUser(token);
        if (cancelled) return;
        originalProfile.current = profile;
        setForm({ ...EMPTY_FORM, name: profile.name, email: profile.email });
        setStatus("ready");
      } catch (loadError) {
        if (cancelled) return;
        setError(loadError.message || "No pudimos cargar tu perfil.");
        setStatus("failed");
      }
    })();

    return () => { cancelled = true; };
  }, [token]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const original = originalProfile.current;
    if (saving || !original) return;
    setError("");
    if (!validation.submit(event.currentTarget)) return;

    const name = form.name.trim();
    const email = form.email.trim();
    const changes = {
      name: name !== original.name ? name : undefined,
      email: email.toLowerCase() !== original.email.toLowerCase() ? email : undefined,
      password: form.password || undefined,
      currentPassword: form.password ? form.currentPassword : undefined,
    };

    if (!changes.name && !changes.email && !changes.password) {
      setError("No hiciste ningún cambio.");
      return;
    }

    setSaving(true);
    try {
      await updateUser(changes, token);
      login(await getCurrentUser(token), token);
      showSuccessToast("Perfil actualizado correctamente.");
      navigate("/main", { replace: true });
    } catch (updateError) {
      const known = updateError.status === 400 ? KNOWN_ERRORS[updateError.message] : undefined;
      if (known) {
        const [field, message] = known;
        validation.report(field, message);
        document.getElementById(`useredit-${field}`)?.focus();
      } else {
        setError(submissionError(updateError, "No pudimos guardar los cambios. Intentá de nuevo."));
      }
    } finally {
      setSaving(false);
    }
  };

  const renderField = ({ name, label, type, autoComplete, full }) => (
    <div key={name} className={full ? "salvia-full-field" : undefined}>
      <label htmlFor={`useredit-${name}`}>{label}</label>
      <input {...validation.field(name)} name={name} className="form-control" type={type}
        autoComplete={autoComplete} value={form[name]}
        onChange={(event) => {
          const { value } = event.target;
          setForm((current) => ({ ...current, [name]: value }));
          setError("");
        }} />
      <ValidationMessage id={`useredit-${name}-error`}>{validation.show(name)}</ValidationMessage>
    </div>
  );

  return (
    <main className="salvia-auth">
      <section className="salvia-panel salvia-auth-card salvia-register-card" aria-labelledby="useredit-title">
        <h1 id="useredit-title">Editar perfil</h1>
        <ValidationMessage notice>{error}</ValidationMessage>

        {status === "loading" && (
          <p className="salvia-empty" role="status"><Spinner size="sm" /> Cargando tu perfil…</p>
        )}

        {status === "failed" && (
          <p className="salvia-auth-footer"><Link to="/main">Volver al inicio</Link></p>
        )}

        {status === "ready" && (
          <form className="salvia-form" onSubmit={handleSubmit} noValidate>
            <div className="salvia-register-fields">
              {profileFields.map(renderField)}
              <div className="salvia-full-field">
                <p className="salvia-lede">
                  Cambiar contraseña (opcional). Dejá estos campos vacíos para mantener la actual.
                </p>
              </div>
              {passwordFields.map(renderField)}
            </div>
            <button className="btn salvia-primary salvia-auth-submit" disabled={saving}>
              {saving ? "Guardando…" : "Guardar cambios"}
            </button>
            <p className="salvia-auth-footer"><Link to="/main">Cancelar</Link></p>
            <div className="danger-zone">
              <h2>Eliminar cuenta</h2>
              <p>
                Tu cuenta se desactivará y no vas a poder volver a entrar con ella.
                Tus publicaciones y comentarios no se eliminan.
              </p>
              <button type="button" className="btn btn-outline-danger danger-zone-button"
                onClick={() => setShowDelete(true)}>
                Eliminar mi cuenta
              </button>
            </div>

          </form>
        )}
      </section>

      <Modal dialogClassName="salvia-dialog" show={showDelete} onHide={closeDelete} centered>
        <Modal.Header closeButton={!deleting}>
          <Modal.Title>¿Eliminar tu cuenta?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <ValidationMessage notice>{deleteError}</ValidationMessage>
          <p>
            Tu cuenta se desactivará y <strong>ya no vas a poder entrar al foro con ella</strong>.
            Tus publicaciones y comentarios no se eliminan.
          </p>
          <form id="delete-account-form" className="salvia-form" onSubmit={handleDeleteAccount} noValidate>
            <div className="salvia-form-field">
              <label htmlFor="delete-password">Ingresá tu contraseña para confirmar</label>
              <input id="delete-password" className="form-control" type="password"
                autoComplete="current-password" autoFocus value={deletePassword}
                onChange={(event) => { setDeletePassword(event.target.value); setDeleteError(""); }} />
            </div>
          </form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" disabled={deleting} onClick={closeDelete}>Cancelar</Button>
          <Button type="submit" form="delete-account-form" variant="danger"
            disabled={deleting || !deletePassword}>
            {deleting ? "Eliminando..." : "Eliminar mi cuenta"}
          </Button>
        </Modal.Footer>
      </Modal>

    </main>
  );
}