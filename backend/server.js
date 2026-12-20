require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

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
  registered: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
});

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
  res.json(await Event.find().populate("registered", "name").sort("date"));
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
  await Event.findByIdAndUpdate(req.params.id, { $addToSet: { registered: req.user.id } });
  res.json({ message: "Registered" });
});

// MONGODB_URI is set by Vercel, MONGO_URI comes from the local .env
mongoose
  .connect(process.env.MONGODB_URI || process.env.MONGO_URI)
  .catch((err) => console.error("MongoDB connection failed:", err.message));

// Vercel runs the exported app itself, so only listen on a port locally
if (!process.env.VERCEL) {
  app.listen(process.env.PORT, () => console.log("Server running on port " + process.env.PORT));
}

module.exports = app;
