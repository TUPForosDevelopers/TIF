const STATUS_OPTIONS = [
    ["todos", "Todos"],
    ["activo", "Activos"],
    ["vencido", "Vencidos"],
    ["revocado", "Revocados"],
];

export default function BanFilters({ filters, onChange, onClear, active, dateRangeInvalid }) {
    const update = (name) => (event) => onChange({ ...filters, [name]: event.target.value });

    return (
        <form className="salvia-panel ban-filters" role="search" aria-label="Buscar baneos"
            onSubmit={(event) => event.preventDefault()}>
            <div className="ban-filters-header">
                <h2>Filtros</h2>
                <button type="button" className="btn salvia-secondary" onClick={onClear} disabled={!active}>
                    Limpiar filtros
                </button>
            </div>
            <div className="ban-filters-grid">
                <div className="salvia-form-field">
                    <label htmlFor="banfilter-user">Usuario baneado</label>
                    <input id="banfilter-user" className="form-control" type="search"
                        placeholder="Nombre" value={filters.user} onChange={update("user")} />
                </div>
                <div className="salvia-form-field">
                    <label htmlFor="banfilter-admin">Administrador</label>
                    <input id="banfilter-admin" className="form-control" type="search"
                        placeholder="Nombre" value={filters.admin} onChange={update("admin")} />
                </div>
                <div className="salvia-form-field">
                    <label htmlFor="banfilter-id">ID del baneo</label>
                    <input id="banfilter-id" className="form-control ban-id" type="search"
                        placeholder="Ej: 3f2a9c1b" value={filters.id} onChange={update("id")} />
                </div>
                <div className="salvia-form-field">
                    <label htmlFor="banfilter-status">Estado</label>
                    <select id="banfilter-status" className="form-select"
                        value={filters.status} onChange={update("status")}>
                        {STATUS_OPTIONS.map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                        ))}
                    </select>
                </div>
                <div className="salvia-form-field">
                    <label htmlFor="banfilter-from">Inicio desde</label>
                    <input id="banfilter-from" className="form-control" type="date"
                        max={filters.to || undefined} value={filters.from} onChange={update("from")} />
                </div>
                <div className="salvia-form-field">
                    <label htmlFor="banfilter-to">Inicio hasta</label>
                    <input id="banfilter-to" className="form-control" type="date"
                        min={filters.from || undefined} value={filters.to} onChange={update("to")} />
                </div>
            </div>

            {dateRangeInvalid && (
                <p className="ban-help" role="alert">La fecha «Desde» es posterior a «Hasta».</p>
            )}

        </form>
    );
}