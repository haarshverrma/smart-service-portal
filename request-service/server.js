const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const jwt = require("jsonwebtoken");

const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect("mongodb://127.0.0.1:27017/requestDB")
  .then(() => console.log("MongoDB Connected (Request Service)"))
  .catch(err => console.log("Mongo Error:", err));

const RequestSchema = new mongoose.Schema({
  title: String,
  category: String,
  description: String,
  priority: String,
  status: { type: String, default: "Open" },
  requesterName: String,
  requesterEmail: String
});

const Request = mongoose.model("Request", RequestSchema);

// Auth middleware
function authMiddleware(req, res, next) {
  const token = req.headers.authorization;
  if (!token) return res.status(403).json({ msg: "No token" });

  try {
    jwt.verify(token, "secretkey");
    next();
  } catch {
    res.status(403).json({ msg: "Invalid token" });
  }
}

// Create Request
app.post("/requests", authMiddleware, async (req, res) => {
  const request = await Request.create(req.body);
  res.json(request);
});

// Get Requests with filters
app.get("/requests", authMiddleware, async (req, res) => {
  const { category, status, priority } = req.query;
  const filter = {};

  if (category) filter.category = category;
  if (status) filter.status = status;
  if (priority) filter.priority = priority;

  const requests = await Request.find(filter);
  res.json(requests);
});

app.patch("/requests/:id", authMiddleware, async (req, res) => {
  const request = await Request.findById(req.params.id);

  if (!request) {
    return res.status(404).json({ msg: "Request not found" });
  }

  const currentStatus = request.status;
  const newStatus = req.body.status;

  const validTransitions = {
    "Open": ["In Progress"],
    "In Progress": ["Resolved"],
    "Resolved": []
  };

  if (!validTransitions[currentStatus].includes(newStatus)) {
    return res.status(400).json({
      msg: `Invalid status transition from ${currentStatus} to ${newStatus}`
    });
  }

  request.status = newStatus;
  await request.save();

  res.json(request);
});

app.listen(5002, () => {
  console.log("✅ Request Service running on port 5002");
});
