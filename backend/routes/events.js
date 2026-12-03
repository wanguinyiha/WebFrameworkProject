const router = require("express").Router();
const { body } = require("express-validator");

const Event = require("../models/Event");
const Registration = require("../models/Registration");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");
const { parseSort, parsePagination, escapeRegex } = require("../utils/listQuery");

const eventRules = [
  body("title")
    .trim()
    .isLength({ min: 3, max: 80 })
    .withMessage("Title must be between 3 and 80 characters"),
  body("description")
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage("Description must be between 10 and 500 characters"),
  body("category").notEmpty().withMessage("Category is required"),
  body("date")
    .isISO8601()
    .withMessage("Please provide a valid event date"),
  body("venue")
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage("Venue must be between 2 and 80 characters"),
  body("capacity")
    .isInt({ min: 1, max: 5000 })
    .withMessage("Capacity must be a number between 1 and 5000"),
];

// GET /api/events - list events with search, category filter, sorting and paging
router.get("/", async (req, res, next) => {
  try {
    const { search, category, sort, page, limit } = req.query;

    const filter = {};
    if (search) {
      const rx = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ title: rx }, { venue: rx }, { description: rx }];
    }
    if (category) filter.category = category;

    const sortObj = parseSort(sort, ["date", "title", "capacity", "createdAt"]);
    const { page: current, limit: size, skip } = parsePagination(page, limit);

    const [items, total] = await Promise.all([
      Event.find(filter).sort(sortObj).skip(skip).limit(size).lean(),
      Event.countDocuments(filter),
    ]);

    // Attach the number of active seats taken to every event card.
    const counts = await Registration.aggregate([
      { $match: { status: "active", event: { $in: items.map((item) => item._id) } } },
      { $group: { _id: "$event", registered: { $sum: 1 } } },
    ]);
    const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.registered]));
    const itemsWithSeats = items.map((item) => ({
      ...item,
      registered: countMap[String(item._id)] || 0,
      seatsLeft: Math.max(item.capacity - (countMap[String(item._id)] || 0), 0),
    }));

    res.json({
      items: itemsWithSeats,
      page: current,
      limit: size,
      total,
      totalPages: Math.max(Math.ceil(total / size), 1),
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/events/:id - single event
router.get("/:id", async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found." });
    res.json({ event });
  } catch (err) {
    next(err);
  }
});

// POST /api/events - create (organizers only)
router.post("/", protect, eventRules, validate, async (req, res, next) => {
  try {
    const { title, description, category, date, venue, capacity } = req.body;
    const event = await Event.create({
      title,
      description,
      category,
      date,
      venue,
      capacity,
      createdBy: req.user._id,
    });
    res.status(201).json({ message: "Event created successfully.", event });
  } catch (err) {
    next(err);
  }
});

// PUT /api/events/:id - edit an event
router.put("/:id", protect, eventRules, validate, async (req, res, next) => {
  try {
    const { title, description, category, date, venue, capacity } = req.body;
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { title, description, category, date, venue, capacity },
      { new: true, runValidators: true }
    );
    if (!event) return res.status(404).json({ message: "Event not found." });
    res.json({ message: "Event updated successfully.", event });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/events/:id - remove an event and its registrations
router.delete("/:id", protect, async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found." });

    await Registration.deleteMany({ event: event._id });

    res.json({ message: "Event and its registrations were deleted." });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
