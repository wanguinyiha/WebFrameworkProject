const mongoose = require("mongoose");
const { DEPARTMENTS, TICKET_TYPES, STATUSES } = require("../config/options");

// A student's registration for an event - the record created,
// listed and edited from the dashboard.
const registrationSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: [2, "Full name must be at least 2 characters"],
      maxlength: [60, "Full name must be at most 60 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      enum: { values: DEPARTMENTS, message: "{VALUE} is not a supported department" },
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Event is required"],
    },
    ticketType: {
      type: String,
      enum: { values: TICKET_TYPES, message: "{VALUE} is not a supported ticket type" },
      default: "Regular",
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: "{VALUE} is not a supported status" },
      default: "active",
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [300, "Notes must be at most 300 characters"],
      default: "",
    },
  },
  { timestamps: true }
);

registrationSchema.index({ fullName: "text", email: "text" });
registrationSchema.index({ event: 1, status: 1 });

module.exports = mongoose.model("Registration", registrationSchema);
