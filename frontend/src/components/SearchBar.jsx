import "./SearchBar.css";

// Live search box. The typed value is debounced by the parent, so the
// API is queried once the user stops typing instead of on every keystroke.
export default function SearchBar({ value, onChange, placeholder = "Search...", label = "Search" }) {
  return (
    <div className="search-bar">
      <label className="search-label" htmlFor="search-input">
        {label}
      </label>
      <div className="search-input-wrap">
        <span className="search-icon" aria-hidden="true">
          ⌕
        </span>
        <input
          id="search-input"
          type="search"
          value={value}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </div>
  );
}
