require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
app.use(cors());
app.use(express.json());

// Opens the database connection once and reuses it. If it fails, the next request tries again.
// MONGODB_URI is set by Vercel, MONGO_URI comes from the local .env
let connection = null;
function connectDB() {
  if (!connection) {
    connection = mongoose
      .connect(process.env.MONGODB_URI || process.env.MONGO_URI, { serverSelectionTimeoutMS: 8000 })
      .catch((err) => {
        connection = null;
        console.error("MongoDB connection failed:", err.message);
        throw err;
      });
  }
  return connection;
}

// Every request waits for the database before its route runs
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch {
    return res.status(503).json({ message: "Can't reach the database. Please try again in a moment." });
  }
  next();
});

const User = mongoose.model("User", {
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, default: "user" },
});

const Event = mongoose.model("Event", {
  title: String,
  date: String,
  venue: String,
  registrations: [
    {
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      name: String,
      regNo: String,
      course: String,
      className: String,
    },
  ],
});

const mailer = nodemailer.createTransport({
  service: "gmail",
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

// Returns true if the email was sent. A failed email must not cancel the registration.
async function sendConfirmation(to, name, event) {
  if (!process.env.EMAIL_USER) return false;
  const date = new Date(event.date).toLocaleDateString("en-IN", { dateStyle: "full", timeZone: "UTC" });
  try {
    await mailer.sendMail({
      from: `College Events <${process.env.EMAIL_USER}>`,
      to,
      subject: `You're registered for ${event.title}`,
      text: `Hi ${name},\n\nYou're registered for ${event.title}.\n\nDate: ${date}\nVenue: ${event.venue}\n\nSee you there!\nCollege Events`,
    });
    return true;
  } catch (err) {
    console.error("Email failed:", err.message);
    return false;
  }
}

function auth(req, res, next) {
  try {
    req.user = jwt.verify(req.headers.authorization.split(" ")[1], process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Please log in" });
  }
}

function adminOnly(req, res, next) {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Admins only" });
  next();
}

app.post("/api/signup", async (req, res) => {
  const { name, email, password } = req.body;
  if (await User.findOne({ email })) return res.status(400).json({ message: "Email already registered" });
  const role = email && email === process.env.ADMIN_EMAIL ? "admin" : "user";
  await User.create({ name, email, password: await bcrypt.hash(password, 10), role });
  res.json({ message: "Signup successful" });
});

app.post("/api/login", async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    return res.status(401).json({ message: "Wrong email or password" });
  }
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET);
  res.json({ token, name: user.name, role: user.role });
});

app.get("/api/events", async (req, res) => {
  // Public list, so it leaves out the students' details
  res.json(await Event.find().select("title date venue registrations.user").sort("date"));
});

app.get("/api/admin/events", auth, adminOnly, async (req, res) => {
  res.json(await Event.find().populate("registrations.user", "email").sort("date"));
});

app.post("/api/events", auth, adminOnly, async (req, res) => {
  const { title, date, venue } = req.body;
  res.json(await Event.create({ title, date, venue }));
});

app.delete("/api/events/:id", auth, adminOnly, async (req, res) => {
  await Event.findByIdAndDelete(req.params.id);
  res.json({ message: "Event deleted" });
});

app.post("/api/events/:id/register", auth, async (req, res) => {
  const { name, regNo, course, className } = req.body || {};
  if (!name || !regNo || !course || !className) return res.status(400).json({ message: "Please fill in every field" });

  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ message: "Please log in" });

  // Only matches if this user isn't in the list yet, so nobody can register twice
  const event = await Event.findOneAndUpdate(
    { _id: req.params.id, "registrations.user": { $ne: user._id } },
    { $push: { registrations: { user: user._id, name, regNo, course, className } } }
  );
  if (!event) return res.status(400).json({ message: "You're already registered, or this event was removed" });

  const emailed = await sendConfirmation(user.email, name, event);
  res.json({ email: user.email, emailed });
});

// Send errors as JSON, because the frontend can't read Express's HTML error page
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Something went wrong. Please try again." });
});

// Vercel runs the exported app itself, so only listen on a port locally
if (!process.env.VERCEL) {
  app.listen(process.env.PORT, () => console.log("Server running on port " + process.env.PORT));
}

module.exports = app;
