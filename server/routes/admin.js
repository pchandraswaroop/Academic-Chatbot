const express = require("express");
const bcrypt = require("bcryptjs");
const { KnowledgeBase, ChatLogs, User } = require("../models");
const { protect, admin } = require("../middleware/authMiddleware");

const router = express.Router();

// Get all KB entries for admin
router.get("/kb", protect, admin, async (req, res) => {
  try {
    const kbEntries = await KnowledgeBase.find();
    res.json(kbEntries);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Add new Knowledge Base entry
router.post("/add", protect, admin, async (req, res) => {
  try {
    const { question, answer, keywords, category } = req.body;
    const newEntry = await KnowledgeBase.create({
      question,
      answer,
      keywords,
      category,
    });
    res.status(201).json(newEntry);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Update a Knowledge Base entry
router.put("/update/:id", protect, admin, async (req, res) => {
  try {
    const { question, answer, keywords, category } = req.body;
    const updatedEntry = await KnowledgeBase.findByIdAndUpdate(
      req.params.id,
      { question, answer, keywords, category },
      { new: true },
    );
    res.json(updatedEntry);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Delete a Knowledge Base entry
router.delete("/delete/:id", protect, admin, async (req, res) => {
  try {
    await KnowledgeBase.findByIdAndDelete(req.params.id);
    res.json({ message: "Entry removed" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get all chat logs for admin dashboard
router.get("/logs", protect, admin, async (req, res) => {
  try {
    const logs = await ChatLogs.find()
      .populate("userId", "username")
      .sort({ timestamp: -1 });
    // Transform logs to remove nested objects and send flat representation
    const flatLogs = logs.map((log) => ({
      _id: log._id,
      username: log.userId ? log.userId.username : "Unknown",
      query: log.query,
      response: log.response,
      timestamp: log.timestamp,
    }));
    res.json(flatLogs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all student users for admin dashboard
router.get("/students", protect, admin, async (req, res) => {
  try {
    const students = await User.find({ role: "student" })
      .select("_id username role")
      .sort({ username: 1 });
    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

// Register a new student account
router.post("/students", protect, admin, async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "Username and password are required" });
    }

    const existingUser = await User.findOne({ username: username.trim() });
    if (existingUser) {
      return res.status(400).json({ message: "Username already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const student = await User.create({
      username: username.trim(),
      passwordHash,
      role: "student",
    });

    res.status(201).json({
      _id: student._id,
      username: student.username,
      role: student.role,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
