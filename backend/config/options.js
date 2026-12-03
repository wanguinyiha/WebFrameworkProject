// Single source of truth for every selectable option used by the API.
// The frontend loads these from GET /api/meta so both sides always agree.

const CATEGORIES = [
  "Academic",
  "Sports",
  "Cultural",
  "Career",
  "Technology",
  "Community",
];

const DEPARTMENTS = [
  "Computer Science",
  "Business Administration",
  "International Relations",
  "Psychology",
  "Engineering",
  "Health Sciences",
  "Other",
];

const TICKET_TYPES = ["Regular", "VIP", "Student", "Group"];

const STATUSES = ["active", "waitlist"];

module.exports = { CATEGORIES, DEPARTMENTS, TICKET_TYPES, STATUSES };
