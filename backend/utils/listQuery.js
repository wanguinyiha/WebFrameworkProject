// Helpers shared by the list endpoints (events, registrations).

// Converts "?sort=-createdAt" into { createdAt: -1 }.
// A leading "-" means descending; unknown fields are ignored for safety.
function parseSort(sortString, allowedFields) {
  if (!sortString) return { createdAt: -1 };

  const descending = sortString.startsWith("-");
  const field = descending ? sortString.slice(1) : sortString;

  if (!allowedFields.includes(field)) {
    return { createdAt: -1 };
  }

  return { [field]: descending ? -1 : 1 };
}

// Reads ?page=2&limit=10 and returns safe skip/limit values.
function parsePagination(page, limit, maxLimit = 50) {
  const safePage = Math.max(parseInt(page, 10) || 1, 1);
  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 10, 1), maxLimit);
  return { page: safePage, limit: safeLimit, skip: (safePage - 1) * safeLimit };
}

// Makes user input safe before it is placed inside a RegExp.
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = { parseSort, parsePagination, escapeRegex };
