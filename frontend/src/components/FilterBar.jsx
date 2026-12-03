import "./FilterBar.css";

// Dropdown filters. `filters` describes the controls to render:
// [{ key, label, options: [{ value, label }] }]
export default function FilterBar({ filters, values, onChange, onClear }) {
  const hasFilters = Object.values(values).some(Boolean);

  return (
    <div className="filter-bar">
      {filters.map((filter) => (
        <div className="filter-control" key={filter.key}>
          <label htmlFor={`filter-${filter.key}`}>{filter.label}</label>
          <select
            id={`filter-${filter.key}`}
            value={values[filter.key] || ""}
            onChange={(event) => onChange(filter.key, event.target.value)}
          >
            <option value="">All</option>
            {filter.options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      ))}

      {hasFilters && (
        <button className="btn btn-ghost btn-sm filter-clear" onClick={onClear}>
          Clear filters
        </button>
      )}
    </div>
  );
}
