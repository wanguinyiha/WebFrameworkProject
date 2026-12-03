import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";

import DataTable from "./DataTable";
import Pagination from "./Pagination";
import SearchBar from "./SearchBar";
import FilterBar from "./FilterBar";
import RegistrationForm from "./RegistrationForm";
import Modal from "./Modal";
import Spinner from "./Spinner";
import useDebounce from "../hooks/useDebounce";
import useMeta from "../hooks/useMeta";
import { eventsApi, registrationsApi } from "../api";
import { useToast } from "../context/ToastContext";
import "./RegistrationsTab.css";

const EMPTY_FILTERS = { department: "", status: "" };
const PAGE_SIZE = 10;

const formatDate = (value) => new Date(value).toLocaleDateString(undefined, {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

// Registrations tab: search + filter + sort + pagination over the
// records stored in MongoDB, with create / edit / delete controls.
export default function RegistrationsTab({ refreshKey, onChanged }) {
  const toast = useToast();
  const meta = useMeta();

  const [rows, setRows] = useState([]);
  const [pageMeta, setPageMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState({ field: "createdAt", direction: "desc" });
  const [page, setPage] = useState(1);

  const [searchParams] = useSearchParams();
  // Arriving from the public Events page with ?event=<id> opens the
  // registration form with that event already selected.
  const preselectedEvent = searchParams.get("event") || "";

  const [showCreate, setShowCreate] = useState(() => Boolean(preselectedEvent));
  const [editing, setEditing] = useState(null);
  const [confirmingId, setConfirmingId] = useState(null);
  const [initialEvent, setInitialEvent] = useState(preselectedEvent);

  const [events, setEvents] = useState([]);

  const load = useCallback(async () => {
    try {
      const params = { page, limit: PAGE_SIZE, sort: `${sort.direction === "asc" ? "" : "-"}${sort.field}` };
      if (debouncedSearch) params.search = debouncedSearch;
      if (filters.department) params.department = filters.department;
      if (filters.status) params.status = filters.status;

      const data = await registrationsApi.list(params);
      setRows(data.items);
      setPageMeta({ page: data.page, totalPages: data.totalPages, total: data.total });
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, sort, debouncedSearch, filters]);

  // Load the events once (they fill the form dropdowns).
  useEffect(() => {
    eventsApi
      .list({ limit: 50, sort: "date" })
      .then((data) => setEvents(data.items))
      .catch(() => setEvents([]));
  }, []);

  useEffect(() => {
 // oxlint-disable-next-line react/set-state-in-effect -- fetching data on mount or refresh
    load();
  }, [load, refreshKey]);

  // Reload helper used by user actions (create, edit, delete).
  const reload = () => {
    setLoading(true);
 // oxlint-disable-next-line react/set-state-in-effect -- fetching data on mount or refresh
    load();
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
    setLoading(true);
  };

  const handleFilterChange = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
    setLoading(true);
  };

  const handleSortChange = (nextSort) => {
    setSort(nextSort);
    setPage(1);
    setLoading(true);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    setLoading(true);
  };

  const filterConfig = useMemo(
    () => [
      {
        key: "department",
        label: "Department",
        options: meta.departments.map((value) => ({ value, label: value })),
      },
      {
        key: "status",
        label: "Status",
        options: meta.statuses.map((value) => ({ value, label: value })),
      },
    ],
    [meta]
  );

  const handleDelete = async (id) => {
    try {
      const result = await registrationsApi.remove(id);
      toast.success(result.message);
      setConfirmingId(null);
      reload();
      onChanged();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const columns = [
    {
      key: "fullName",
      label: "Name",
      sortable: true,
      render: (row) => (
        <div className="cell-primary">
          <strong>{row.fullName}</strong>
          <span className="cell-sub">{row.email}</span>
        </div>
      ),
    },
    { key: "department", label: "Department", sortable: true },
    {
      key: "event",
      label: "Event",
      render: (row) => (row.event ? row.event.title : "Unassigned"),
    },
    { key: "ticketType", label: "Ticket" },
    {
      key: "status",
      label: "Status",
      sortable: true,
      render: (row) => (
        <span className={`badge ${row.status === "active" ? "badge-success" : "badge-warning"}`}>
          {row.status}
        </span>
      ),
    },
    {
      key: "createdAt",
      label: "Registered",
      sortable: true,
      render: (row) => formatDate(row.createdAt),
    },
  ];

  return (
    <div className="registrations-tab">
      <div className="tab-toolbar">
        <SearchBar
          value={search}
          onChange={handleSearch}
          label="Search registrations"
          placeholder="Search by name or email..."
        />
        <FilterBar
          filters={filterConfig}
          values={filters}
          onChange={handleFilterChange}
          onClear={() => {
            setFilters(EMPTY_FILTERS);
            setPage(1);
          }}
        />
        <button
          className="btn"
          onClick={() => {
            setShowCreate((value) => !value);
            setInitialEvent("");
          }}
        >
          {showCreate ? "Hide form" : "New registration"}
        </button>
      </div>

      {showCreate && (
        <section className="card form-card">
          <h3 className="form-section-title">New registration</h3>
          <RegistrationForm
            events={events}
            initialEvent={initialEvent}
            onSaved={() => {
              setShowCreate(false);
              setInitialEvent("");
              reload();
              onChanged();
            }}
          />
        </section>
      )}

      {loading ? (
        <Spinner label="Loading registrations..." />
      ) : error ? (
        <div className="status-box error">{error}</div>
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={rows}
            sort={sort}
            onSortChange={handleSortChange}
            emptyMessage="No registrations match your search."
            renderActions={(row) => (
              <span className="row-actions">
                <button className="btn btn-secondary btn-sm" onClick={() => setEditing(row)}>
                  Edit
                </button>
                {confirmingId === row._id ? (
                  <>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(row._id)}>
                      Confirm
                    </button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setConfirmingId(null)}>
                      Cancel
                    </button>
                  </>
                ) : (
                  <button className="btn btn-ghost btn-sm" onClick={() => setConfirmingId(row._id)}>
                    Delete
                  </button>
                )}
              </span>
            )}
          />

          <Pagination
            page={pageMeta.page}
            totalPages={pageMeta.totalPages}
            total={pageMeta.total}
            onChange={handlePageChange}
          />
        </>
      )}

      {editing && (
        <Modal
          title="Edit registration"
          subtitle={`Update the record for ${editing.fullName}`}
          onClose={() => setEditing(null)}
        >
          <RegistrationForm
            registration={editing}
            events={events}
            submitLabel="Save changes"
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              reload();
              onChanged();
            }}
          />
        </Modal>
      )}
    </div>
  );
}
