import { normalizeSearch } from "./postUtils.js";

export const EMPTY_BAN_FILTERS = {
  user: "",
  admin: "",
  id: "",
  from: "",
  to: "",
  status: "todos",
};

export const hasActiveBanFilters = (filters) =>
  Object.keys(EMPTY_BAN_FILTERS).some((key) => filters[key] !== EMPTY_BAN_FILTERS[key]);

// Busca ignorando mayúsculas y tildes; un texto vacío no filtra.
const contains = (text, query) =>
  !query.trim() || normalizeSearch(text ?? "").includes(normalizeSearch(query));

export const filterBans = (bans, filters) =>
  bans.filter((ban) => {
    if (filters.status !== "todos" && ban.status !== filters.status) return false;
    if (!contains(ban.bannedUser?.name, filters.user)) return false;
    if (!contains(ban.adminUser?.name, filters.admin)) return false;

    const idQuery = filters.id.trim().toLowerCase();
    if (idQuery && !ban.id.toLowerCase().includes(idQuery)) return false;

    // Se compara solo el día (AAAA-MM-DD), sin zonas horarias de por medio.
    const startDay = ban.startDate.slice(0, 10);
    if (filters.from && startDay < filters.from) return false;
    if (filters.to && startDay > filters.to) return false;

    return true;
  });

  export const BAN_SORTS = [
  { value: "start-desc", label: "Inicio: más reciente primero" },
  { value: "start-asc", label: "Inicio: más antiguo primero" },
  { value: "end-asc", label: "Fin: más próximo primero" },
  { value: "end-desc", label: "Fin: más lejano primero" },
  { value: "user-asc", label: "Usuario: A-Z" },
];

const byDate = (field, direction) => (a, b) =>
  (new Date(a[field]) - new Date(b[field])) * direction;

const COMPARATORS = {
  "start-desc": byDate("startDate", -1),
  "start-asc": byDate("startDate", 1),
  "end-asc": byDate("endDate", 1),
  "end-desc": byDate("endDate", -1),
  "user-asc": (a, b) =>
    (a.bannedUser?.name ?? "").localeCompare(b.bannedUser?.name ?? "", "es"),
};

export const sortBans = (bans, sort) =>
  [...bans].sort(COMPARATORS[sort] ?? COMPARATORS["start-desc"]);