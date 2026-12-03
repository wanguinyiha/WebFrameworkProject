import { useEffect, useState } from "react";
import { metaApi } from "../api";

// Fallback options used until GET /api/meta responds.
const FALLBACK = {
  categories: ["Academic", "Sports", "Cultural", "Career", "Technology", "Community"],
  departments: ["Computer Science", "Business Administration", "International Relations", "Psychology", "Engineering", "Health Sciences", "Other"],
  ticketTypes: ["Regular", "VIP", "Student", "Group"],
  statuses: ["active", "waitlist"],
};

let cachedOptions = null;

// Loads the selectable options from the backend once and caches them,
// so no list is ever hardcoded in two places.
export default function useMeta() {
  const [options, setOptions] = useState(cachedOptions || FALLBACK);

  useEffect(() => {
    if (cachedOptions) return;
    let active = true;
    metaApi
      .options()
      .then((data) => {
        cachedOptions = data;
        if (active) setOptions(data);
      })
      .catch(() => {
        // keep the fallback lists
      });
    return () => {
      active = false;
    };
  }, []);

  return options;
}
