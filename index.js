const express = require("express");
const cors = require("cors");
require("dotenv").config();
const pool = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

// ================= IMPORT ROUTES =================
const userRoutes = require("./routes/users");
app.use("/api/users", userRoutes);

// Import crawl
const crawlJobs = require("./crawler");
const cron = require("node-cron");

// ================= CRAWL JOB =================
// Cron job: chạy crawl mỗi 6 tiếng
cron.schedule("0 */6 * * *", () => {
  console.log("⏰ Auto crawl running...");
  crawlJobs();
});

// Route crawl thủ công
app.get("/crawl", (req, res) => {
  crawlJobs();
  res.send("🚀 Crawl started, check server logs!");
});

// ================= TEST ROUTE =================
app.get("/", (req, res) => {
  res.send("Job Portal Backend Running 🚀");
});

// ================= JOBS API =================

// Lấy danh sách công việc
app.get("/jobs", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM jobs");
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Thêm job mới
app.post("/jobs", async (req, res) => {
  try {
    const { title, company, location, salary } = req.body;
    const result = await pool.query(
      "INSERT INTO jobs (title, company, location, salary) VALUES ($1, $2, $3, $4) RETURNING *",
      [title, company, location, salary]
    );
    console.log("Inserted row:", result.rows[0]);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Lấy job theo id
app.get("/jobs/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM jobs WHERE id = $1", [id]);
    if (result.rows.length === 0) return res.status(404).send("Job not found");
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Cập nhật job
app.put("/jobs/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, company, location, salary } = req.body;
    const result = await pool.query(
      "UPDATE jobs SET title = $1, company = $2, location = $3, salary = $4 WHERE id = $5 RETURNING *",
      [title, company, location, salary, id]
    );
    if (result.rows.length === 0) return res.status(404).send("Job not found");
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// Xoá job
app.delete("/jobs/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM jobs WHERE id = $1 RETURNING *", [id]);
    if (result.rows.length === 0) return res.status(404).send("Job not found");
    res.json({ message: "Job deleted successfully" });
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// ================= START SERVER =================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
