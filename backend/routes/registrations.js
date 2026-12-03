const router = require("express").Router();
const { body } = require("express-validator");

const Registration = require("../models/Registration");
const Event = require("../models/Event");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const { parseSort, parsePagination, escapeRegex } = require("../utils/listQuery");

const registrationRules = [
  body("fullName")
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage("Full name must be between 2 and 60 characters"),
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email address")
    .normalizeEmail(),
  body("department").notEmpty().withMessage("Department is required"),
  body("event").notEmpty().withMessage("Please choose an event"),
  body("ticketType").optional().notEmpty().withMessage("Ticket type is required"),
  body("status").optional().isIn(["active", "waitlist"]).withMessage("Status must be active or waitlist"),
  body("notes").optional().isLength({ max: 300 }).withMessage("Notes must be at most 300 characters"),
];

// Counts how many active seats an event has already taken.
async function seatsTaken(eventId, excludeId = null) {
  const match = { event: eventId, status: "active" };
  if (excludeId) match._id = { $ne: excludeId };
  const [result] = await Registration.aggregate([
    { $match: match },
    { $group: { _id: null, total: { $sum: 1 } } },
  ]);
  return result ? result.total : 0;
}

// GET /api/registrations - list with search, filters, sorting and paging
router.get("/", protect, async (req, res, next) => {
  try {
    const { search, department, event, status, sort, page, limit } = req.query;

    const filter = {};
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ fullName: rx }, { email: rx }];
    }
    if (department) filter.department = department;
    if (event) filter.event = event;
    if (status) filter.status = status;

    const sortObj = parseSort(sort, ["fullName", "department", "status", "createdAt"]);
    const { page: current, limit: size, skip } = parsePagination(page, limit);

    const [items, total] = await Promise.all([
      Registration.find(filter)
        .populate("event", "title date venue category")
        .sort(sortObj)
        .skip(skip)
        .limit(size),
      Registration.countDocuments(filter),
    ]);

    res.json({
      items,
      page: current,
      limit: size,
      total,
      totalPages: Math.max(Math.ceil(total / size), 1),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/registrations - submit a new registration
router.post("/", protect, registrationRules, validate, async (req, res, next) => {
  try {
    const { fullName, email, department, event, ticketType, status, notes } = req.body;

    const chosen = await Event.findById(event);
    if (!chosen) {
      return res.status(404).json({ message: "That event no longer exists." });
    }

    // Capacity check - never oversell an event.
    const taken = await seatsTaken(chosen._id);
    if (status !== "waitlist" && taken >= chosen.capacity) {
      return res.status(409).json({
        message: "This event is fully booked. Please join the waitlist.",
        errors: { event: "Event is full - choose the waitlist status." },
      });
    }

    const registration = await Registration.create({
      fullName,
      email,
      department,
      event,
      ticketType: ticketType || "Regular",
      status: status || "active",
      notes: notes || "",
    });

    const populated = await registration.populate("event", "title date venue category");

    res.status(201).json({
      message: "Registration saved successfully.",
      registration: populated,
    });
  } catch (err) {
    next(err);
  }
});

// PUT /api/registrations/:id - edit an existing record and save it back
router.put("/:id", protect, registrationRules, validate, async (req, res, next) => {
  try {
    const existing = await Registration.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ message: "Registration not found." });
    }

    const { fullName, email, department, event, ticketType, status, notes } = req.body;

    const chosen = await Event.findById(event);
    if (!chosen) {
      return res.status(404).json({ message: "That event no longer exists." });
    }

    // Only block the change if this record would become an active seat
    // beyond the capacity of the event.
    const taken = await seatsTaken(chosen._id, existing._id);
    if (status !== "waitlist" && taken >= chosen.capacity) {
      return res.status(409).json({
        message: "This event is fully booked. The attendee cannot be moved to active.",
        errors: { event: "Event is full - choose the waitlist status." },
      });
    }

    existing.fullName = fullName;
    existing.email = email;
    existing.department = department;
    existing.event = event;
    existing.ticketType = ticketType || existing.ticketType;
    existing.status = status || existing.status;
    existing.notes = notes || "";

    await existing.save(); // runs schema validators again
    await existing.populate("event", "title date venue category");

    res.json({ message: "Registration updated successfully.", registration: existing });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/registrations/:id
router.delete("/:id", protect, async (req, res, next) => {
  try {
    const deleted = await Registration.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Registration not found." });
    res.json({ message: "Registration deleted." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
