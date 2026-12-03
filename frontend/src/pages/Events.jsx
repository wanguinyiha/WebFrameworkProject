import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";

import EventCard from "../components/EventCard";
import SearchBar from "../components/SearchBar";
import FilterBar from "../components/FilterBar";
import Pagination from "../components/Pagination";
import Spinner from "../components/Spinner";
import useDebounce from "../hooks/useDebounce";
import useMeta from "../hooks/useMeta";
import { eventsApi } from "../api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import "./Events.css";

const PAGE_SIZE = 6;

// Public catalogue of events: live search, category filter and paging.
export default function Events() {
  const navigate = useNavigate();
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
  }, [load]);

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

  const handleRegister = (event) => {
    if (!user) {
      toast.info("Please log in to register for events.");
      navigate("/login", { state: { from: "/dashboard?tab=registrations" } });
      return;
    }
    navigate(`/dashboard?tab=registrations&event=${event._id}`);
  };

  return (
    <div className="page">
      <h1 className="page-title">Upcoming events</h1>
      <p className="page-subtitle">
        Browse campus events, check the remaining seats and register in one click.
      </p>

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
              <EventCard key={event._id} event={event} onRegister={handleRegister} />
            ))}
          </div>

          <Pagination page={pageMeta.page} totalPages={pageMeta.totalPages} total={pageMeta.total} onChange={handlePageChange} />
        </>
      )}
    </div>
  );
}
