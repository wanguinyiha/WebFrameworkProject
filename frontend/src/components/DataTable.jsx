import "./DataTable.css";

// Reusable sortable table.
// columns: [{ key, label, sortable, render }]
// The parent owns the sort state so it can send it to the API.
export default function DataTable({ columns, rows, sort, onSortChange, renderActions, emptyMessage = "No records found." }) {
  const handleSort = (key) => {
    if (!onSortChange) return;
    const direction = sort.field === key && sort.direction === "asc" ? "desc" : "asc";
    onSortChange({ field: key, direction });
  };

  if (!rows || rows.length === 0) {
    return <div className="status-box">{emptyMessage}</div>;
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                className={column.sortable ? "sortable" : undefined}
                onClick={column.sortable ? () => handleSort(column.key) : undefined}
                aria-sort={
                  sort && sort.field === column.key
                    ? sort.direction === "asc"
                      ? "ascending"
                      : "descending"
                    : undefined
                }
              >
                {column.label}
                {sort && sort.field === column.key && (
                  <span className="sort-arrow">{sort.direction === "asc" ? "▲" : "▼"}</span>
                )}
              </th>
            ))}
            {renderActions && <th className="actions-col">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row._id}>
              {columns.map((column) => (
                <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>
              ))}
              {renderActions && <td className="actions-col">{renderActions(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
