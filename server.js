const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json()); // Agar bisa menerima JSON dari Android

// Konfigurasi koneksi ke MySQL (Nilai ini nanti diatur oleh Docker)
const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "rahasia123",
  database: process.env.DB_NAME || "ecotrack_db",
  waitForConnections: true,
  connectionLimit: 10,
});

// Endpoint 1: Mengambil daftar makanan
app.get("/api/foods", (req, res) => {
  // Parameterized query untuk mencegah SQL Injection
  const category = req.query.category;
  let sql = "SELECT * FROM food_items";
  let params = [];

  if (category) {
    sql += " WHERE category = ?";
    params.push(category);
  }

  db.query(sql, params, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ status: "success", data: results });
  });
});

// Endpoint 2: Menyimpan log makanan
app.post("/api/logs", (req, res) => {
  const { total_carbon, notes } = req.body;
  const sql = "INSERT INTO user_logs (total_carbon, notes) VALUES (?, ?)";

  db.query(sql, [total_carbon, notes], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({
      status: "success",
      message: "Meal logged successfully",
      log_id: result.insertId,
    });
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});
