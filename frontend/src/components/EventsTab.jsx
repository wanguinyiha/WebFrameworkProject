import { useCallback, useEffect, useState } from "react";

import EventCard from "./EventCard";
import SearchBar from "./SearchBar";
import FilterBar from "./FilterBar";
import Pagination from "./Pagination";
import Modal from "./Modal";
import EventForm from "./EventForm";
import Spinner from "./Spinner";
import useDebounce from "../hooks/useDebounce";
import useMeta from "../hooks/useMeta";
import { eventsApi } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import "./EventsTab.css";

const PAGE_SIZE = 6;

// Events tab: manage the events themselves (create, edit, delete)
// with live search, category filtering and pagination.
export default function EventsTab({ refreshKey, onChanged }) {
  const toast = useToast();
  const meta = useMeta();
  const { user } = useAuth();

  const [events, setEvents] = useState([]);
  const [pageMeta, setPageMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 350);
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmingId, setConfirmingId] = useState(null);

  const load = useCallback(async () => {
    try {
      const params = { page, limit: PAGE_SIZE, sort: "date" };
      if (debouncedSearch) params.search = debouncedSearch;
      if (category) params.category = category;

      const data = await eventsApi.list(params);
      setEvents(data.items);
      setPageMeta({ page: data.page, totalPages: data.totalPages, total: data.total });
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, category]);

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

  // Every query change goes back to the first page and shows the
  // loading state while the API responds.
  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
    setLoading(true);
  };

  const handleCategory = (value) => {
    setCategory(value);
    setPage(1);
    setLoading(true);
  };

  const handlePageChange = (nextPage) => {
    setPage(nextPage);
    setLoading(true);
  };

  const handleDelete = async (id) => {
    try {
      const result = await eventsApi.remove(id);
      toast.success(result.message);
      setConfirmingId(null);
      reload();
      onChanged();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="events-tab">
      <div className="tab-toolbar">
        <SearchBar value={search} onChange={handleSearch} label="Search events" placeholder="Search by title or venue..." />

        <FilterBar
          filters={[
            {
              key: "category",
              label: "Category",
              options: meta.categories.map((value) => ({ value, label: value })),
            },
          ]}
          values={{ category }}
          onChange={(_key, value) => handleCategory(value)}
          onClear={() => handleCategory("")}
        />

        <button className="btn" onClick={() => setCreating(true)}>
          New event
        </button>
      </div>

      {loading ? (
        <Spinner label="Loading events..." />
      ) : error ? (
        <div className="status-box error">{error}</div>
      ) : events.length === 0 ? (
        <div className="status-box">No events match your search.</div>
      ) : (
        <>
          <div className="events-grid">
            {events.map((event) => (
              <EventCard
                key={event._id}
                event={event}
                actions={
                  user ? (
                    <span className="row-actions">
                      <button className="btn btn-secondary btn-sm" onClick={() => setEditing(event)}>
                        Edit
                      </button>
                      {confirmingId === event._id ? (
                        <>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(event._id)}>
                            Confirm
                          </button>
                          <button className="btn btn-ghost btn-sm" onClick={() => setConfirmingId(null)}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button className="btn btn-ghost btn-sm" onClick={() => setConfirmingId(event._id)}>
                          Delete
                        </button>
                      )}
                    </span>
                  ) : null
                }
              />
            ))}
          </div>

          <Pagination page={pageMeta.page} totalPages={pageMeta.totalPages} total={pageMeta.total} onChange={handlePageChange} />
        </>
      )}

      {creating && (
        <Modal title="Create event" subtitle="Add a new event to the hub" onClose={() => setCreating(false)}>
          <EventForm
            onSaved={() => {
              setCreating(false);
              reload();
              onChanged();
            }}
            onCancel={() => setCreating(false)}
          />
        </Modal>
      )}

      {editing && (
        <Modal title="Edit event" subtitle={editing.title} onClose={() => setEditing(null)}>
          <EventForm
            event={editing}
            onSaved={() => {
              setEditing(null);
              reload();
              onChanged();
            }}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </div>
  );
}
