const mongoose = require("mongoose");

// User account created through signup.
// The password is stored as a bcrypt hash and is never returned by the API.
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [60, "Name must be at most 60 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false, // never sent to the client unless explicitly requested
    },
    role: {
      type: String,
      enum: ["student", "organizer"],
      default: "student",
    },
  },
  { timestamps: true }
);

// Remove the hash whenever a user document is converted to JSON.
userSchema.set("toJSON", {
  transform: (_document, returned) => {
    delete returned.passwordHash;
    return returned;
  },
});

module.exports = mongoose.model("User", userSchema);
