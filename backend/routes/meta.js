const router = require("express").Router();

const { CATEGORIES, DEPARTMENTS, TICKET_TYPES, STATUSES } = require("../config/options");

// GET /api/meta - returns the selectable options used by the forms,
// so the frontend never hardcodes the lists.
router.get("/", (req, res) => {
  res.json({ categories: CATEGORIES, departments: DEPARTMENTS, ticketTypes: TICKET_TYPES, statuses: STATUSES });
});

module.exports = router;
