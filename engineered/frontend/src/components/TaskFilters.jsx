import { parseDdMmYyyy } from '../utils/taskHelpers';
import './TaskFilters.css';

export function TaskFilters({
  doneFilter,
  dueDateFilter,
  sortOrder,
  onDoneFilterChange,
  onDueDateFilterChange,
  onSortOrderChange,
}) {
  const trimmedDate = dueDateFilter.trim();
  const isDateInvalid = trimmedDate.length > 0 && !parseDdMmYyyy(trimmedDate);

  return (
    <section className="filters-card" aria-label="Filtriranje i sortiranje zadataka">
      <div className="filters-grid">
        <div className="filter-group">
          <label className="filter-label" htmlFor="filter-done">
            Status
          </label>
          <select
            id="filter-done"
            className="filter-select"
            value={doneFilter}
            onChange={(e) => onDoneFilterChange(e.target.value)}
          >
            <option value="all">Svi zadaci</option>
            <option value="false">Nezavršeni (done=false)</option>
            <option value="true">Završeni (done=true)</option>
          </select>
        </div>

        <div className="filter-group">
          <label className="filter-label" htmlFor="filter-due-date">
            Filter po roku (DD-MM-GGGG)
          </label>
          <div className="filter-date-row">
            <input
              id="filter-due-date"
              type="text"
              className={`filter-input ${isDateInvalid ? 'filter-input--invalid' : ''}`}
              value={dueDateFilter}
              onChange={(e) => onDueDateFilterChange(e.target.value)}
              placeholder="npr. 15-12-2026"
            />
            {dueDateFilter && (
              <button
                type="button"
                className="filter-clear-btn"
                onClick={() => onDueDateFilterChange('')}
              >
                Očisti
              </button>
            )}
          </div>
          {isDateInvalid && (
            <p className="filter-error">
              Unesite validan datum u formatu DD-MM-GGGG da bi se filter primenio.
            </p>
          )}
        </div>

        <div className="filter-group">
          <label className="filter-label" htmlFor="filter-sort">
            Sortiranje po roku
          </label>
          <select
            id="filter-sort"
            className="filter-select"
            value={sortOrder}
            onChange={(e) => onSortOrderChange(e.target.value)}
          >
            <option value="asc">Rastuće (asc)</option>
            <option value="desc">Opadajuće (desc)</option>
          </select>
        </div>
      </div>
    </section>
  );
}
