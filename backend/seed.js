// Generates demo data so the dashboard, charts and tables are not empty.
// Run with:  npm run seed   (from the project root)
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const connectDB = require("./config/db");
const User = require("./models/User");
const Event = require("./models/Event");
const Registration = require("./models/Registration");
const { CATEGORIES, DEPARTMENTS, TICKET_TYPES } = require("./config/options");

const FIRST = ["Amina", "Brian", "Chipo", "Daniel", "Esther", "Fatuma", "Grace", "Hassan", "Ivy", "John", "Kevin", "Linda", "Mercy", "Njoro", "Olivia", "Peter", "Quinn", "Ruth", "Samuel", "Tabitha"];
const LAST = ["Otieno", "Kimani", "Mwangi", "Achieng", "Njoroge", "Wanjiku", "Mensah", "Ochieng", "Kamau", "Barasa"];

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function daysFromNow(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  date.setHours(10, 0, 0, 0);
  return date;
}

async function seed() {
  await connectDB();

  const wipe = process.argv.includes("--fresh");
  if (wipe) {
    await Promise.all([User.deleteMany({}), Event.deleteMany({}), Registration.deleteMany({})]);
    console.log("Cleared existing data (--fresh)");
  }

  // Demo account -------------------------------------------------------
  let user = await User.findOne({ email: "demo@campus.edu" });
  const passwordHash = await bcrypt.hash("password123", 10);
  if (!user) {
    user = await User.create({
      name: "Demo Organizer",
      email: "demo@campus.edu",
      passwordHash,
      role: "organizer",
    });
    console.log("Created demo account: demo@campus.edu / password123");
  } else {
    user.passwordHash = passwordHash;
    user.role = "organizer";
    await user.save();
    console.log("Reset demo account credentials: demo@campus.edu / password123");
  }

  // Events -------------------------------------------------------------
  let events = await Event.find();
  if (events.length === 0) {
    const template = [
      ["Annual Tech Innovation Fair", "Showcase of student-built hardware and software projects.", "Technology"],
      ["Inter-College Football Finals", "The championship match of the season.", "Sports"],
      ["Career Fair & Employer Mixer", "Meet recruiters from 40+ companies.", "Career"],
      ["International Food & Culture Festival", "Taste dishes from 25 countries.", "Cultural"],
      ["Research Methods Workshop", "Hands-on session on academic writing.", "Academic"],
      ["Community Cleanup Drive", "Give back to the neighbourhood.", "Community"],
      ["Data Science Bootcamp", "Intro to pandas, SQL and visualisation.", "Technology"],
      ["Debate Championship", "Inter-faculty debate finals.", "Academic"],
      ["Startup Pitch Night", "Student founders pitch to investors.", "Career"],
      ["Campus Marathon", "5K run around the university grounds.", "Sports"],
      ["Music & Arts Night", "Live bands, poetry and art exhibits.", "Cultural"],
      ["Mental Health Awareness Seminar", "Wellbeing strategies for students.", "Community"],
    ];

    events = await Promise.all(
      template.map(([title, description, category], index) =>
        Event.create({
          title,
          description,
          category,
          date: daysFromNow(index * 12 - 90),
          venue: ["Main Auditorium", "Sports Complex", "Innovation Hub", "Student Centre", "Library Lawn"][index % 5],
          capacity: [200, 500, 150, 300, 80, 120][index % 6],
          createdBy: user._id,
        })
      )
    );
    console.log(`Created ${events.length} events`);
  }

  // Registrations ------------------------------------------------------
  const existing = await Registration.countDocuments();
  if (existing === 0) {
    const docs = [];
    for (let i = 0; i < 90; i++) {
      const event = pick(events);
      docs.push({
        fullName: `${pick(FIRST)} ${pick(LAST)}`,
        email: `student${i + 1}@campus.edu`,
        department: pick(DEPARTMENTS),
        event: event._id,
        ticketType: pick(TICKET_TYPES),
        status: Math.random() > 0.9 ? "waitlist" : "active",
        notes: Math.random() > 0.75 ? "Dietary requirements: vegetarian" : "",
        createdAt: daysFromNow(Math.floor(Math.random() * 180) - 150),
      });
    }
    await Registration.insertMany(docs);
    console.log(`Created ${docs.length} registrations`);
  }

  console.log(`Totals -> events: ${await Event.countDocuments()}, registrations: ${await Registration.countDocuments()}`);
  await mongoose.connection.close();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
