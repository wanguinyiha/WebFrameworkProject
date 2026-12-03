const mongoose = require("mongoose");

// Central database connection.
// The connection string comes from .env so the database can be changed
// (for example to MongoDB Atlas) without editing any code.
async function connectDB() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/campus_event_hub";

  mongoose.set("strictQuery", true);
  await mongoose.connect(uri);

  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
}

module.exports = connectDB;
