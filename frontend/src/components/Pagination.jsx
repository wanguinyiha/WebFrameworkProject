import "./Pagination.css";

// Prev / page numbers / Next controls driven by the API pagination.
export default function Pagination({ page, totalPages, total, onChange }) {
  if (!total || totalPages <= 1) {
    return total ? <p className="pagination-summary">{total} record(s)</p> : null;
  }

  const pages = [];
  const start = Math.max(1, page - 2);
  const end = Math.min(totalPages, page + 2);
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <div className="pagination">
      <span className="pagination-summary">
        {total} record(s) · page {page} of {totalPages}
      </span>

      <div className="pagination-buttons">
        <button className="btn btn-secondary btn-sm" onClick={() => onChange(page - 1)} disabled={page <= 1}>
          Prev
        </button>

        {start > 1 && <span className="pagination-ellipsis">…</span>}
        {pages.map((number) => (
          <button
            key={number}
            className={`pagination-page ${number === page ? "is-active" : ""}`}
            onClick={() => onChange(number)}
          >
            {number}
          </button>
        ))}
        {end < totalPages && <span className="pagination-ellipsis">…</span>}

        <button className="btn btn-secondary btn-sm" onClick={() => onChange(page + 1)} disabled={page >= totalPages}>
          Next
        </button>
      </div>
    </div>
  );
}
