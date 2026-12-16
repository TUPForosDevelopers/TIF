import { httpRequest } from "./httpClient.js";
import { getUsers } from "./userService.js";

export const getBans = async (token) => {
  const bans = await httpRequest("/Ban", { token }).catch((error) => {
    if (error.status === 404) return [];
    throw error;
  });
  const users = bans.length ? await getUsers().catch(() => []) : [];
  const usersById = new Map(users.map((user) => [user.id, user]));
  return bans.map((ban) => ({
    ...ban,
    status: ban.status.toLowerCase(),
    bannedUser: usersById.get(ban.userId),
    adminUser: usersById.get(ban.adminId),
  }));
};

export const createBan = ({ userId, reason, duration }, token) =>
  httpRequest("/Ban", {
    method: "POST",
    body: { userId, reason: reason.trim(), days: Number(duration) },
    token,
  });

export const updateBan = (id, { reason, duration }, token) =>
  httpRequest("/Ban", {
    method: "PATCH",
    body: { id, newReason: reason.trim(), newDays: Number(duration) },
    token,
  });

export const revokeBan = (id, token) =>
  httpRequest(`/Ban/${id}/revoke`, { method: "PATCH", token });

const BAN_ERRORS = {
  "You cannot ban yourself.": "No podés banearte a vos mismo.",
  "You can only ban users with a lower role than yours.": "Solo podés banear a usuarios con un rol menor al tuyo.",
  "This user already has an active ban.": "Este usuario ya tiene un baneo vigente.",
  "Ban duration must be positive.": "La duración debe ser mayor a 0 días.",
  "Reason is required.": "El motivo del baneo es obligatorio.",
  "Only active bans can be modified.": "Solo se pueden modificar baneos vigentes.",
  "Only active bans can be revoked.": "Solo se pueden desbanear baneos vigentes.",
  "User to ban not found.": "El usuario que querés banear ya no existe.",
  "Requested ban not found": "Ese baneo ya no existe.",
};

export const banErrorMessage = (error, fallback) =>
  BAN_ERRORS[error.message] ?? error.message ?? fallback;