const router = require("express").Router();

const Event = require("../models/Event");
const Registration = require("../models/Registration");
const { protect } = require("../middleware/auth");

// GET /api/stats/summary - one aggregation round trip that powers
// the dashboard summary cards, charts and top-events list.
router.get("/summary", protect, async (req, res, next) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [totals, byCategory, byDepartment, byMonth, topEvents, recent] =
      await Promise.all([
        // Summary cards
        Registration.aggregate([
          {
            $facet: {
              registrations: [
                { $group: { _id: null, total: { $sum: 1 }, active: { $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] } } } },
              ],
              people: [{ $group: { _id: null, emails: { $addToSet: "$email" } } }],
              departments: [{ $group: { _id: null, names: { $addToSet: "$department" } } }],
            },
          },
        ]),

        // Bar chart: registrations per event category
        Registration.aggregate([
          { $lookup: { from: "events", localField: "event", foreignField: "_id", as: "ev" } },
          { $unwind: "$ev" },
          { $group: { _id: "$ev.category", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),

        // Pie chart: registrations per department
        Registration.aggregate([
          { $group: { _id: "$department", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),

        // Line chart: registrations over the last 6 months
        Registration.aggregate([
          { $match: { createdAt: { $gte: sixMonthsAgo } } },
          {
            $group: {
              _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ]),

        // Top events table: which events attract the most people
        Registration.aggregate([
          { $group: { _id: "$event", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
          { $limit: 5 },
          { $lookup: { from: "events", localField: "_id", foreignField: "_id", as: "event" } },
          { $unwind: "$event" },
          { $project: { count: 1, "event.title": 1, "event.date": 1, "event.venue": 1, "event.capacity": 1 } },
        ]),

        // Recent activity feed
        Registration.find()
          .sort({ createdAt: -1 })
          .limit(5)
          .populate("event", "title"),
      ]);

    const facet = totals[0] || {};
    const registrationStats = (facet.registrations || [])[0] || { total: 0, active: 0 };
    const peopleAgg = (facet.people || [])[0] || { emails: [] };
    const departmentAgg = (facet.departments || [])[0] || { names: [] };

    const [eventCount, upcomingCount] = await Promise.all([
      Event.countDocuments(),
      Event.countDocuments({ date: { $gte: new Date() } }),
    ]);

    res.json({
      cards: {
        totalRegistrations: registrationStats.total,
        activeRegistrations: registrationStats.active,
        totalEvents: eventCount,
        upcomingEvents: upcomingCount,
        uniquePeople: peopleAgg.emails.length,
        departments: departmentAgg.names.length,
      },
      byCategory: byCategory.map((row) => ({ name: row._id, value: row.count })),
      byDepartment: byDepartment.map((row) => ({ name: row._id, value: row.count })),
      byMonth: byMonth.map((row) => ({ month: row._id, count: row.count })),
      topEvents: topEvents.map((row) => ({
        id: row._id,
        count: row.count,
        title: row.event.title,
        date: row.event.date,
        venue: row.event.venue,
        capacity: row.event.capacity,
      })),
      recent: recent.map((row) => ({
        id: row._id,
        fullName: row.fullName,
        department: row.department,
        status: row.status,
        createdAt: row.createdAt,
        eventTitle: row.event ? row.event.title : "Unknown event",
      })),
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
