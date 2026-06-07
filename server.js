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
  // Sekarang Android wajib mengirimkan 'type' (Food/Transit/Energy)
  const { type, title, total_carbon } = req.body;

  const sql =
    "INSERT INTO user_logs (type, title, total_carbon) VALUES (?, ?, ?)";

  db.query(sql, [type, title, total_carbon], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ status: "success", message: "Data berhasil disimpan!" });
  });
});

// Endpoint GET /api/summary
// ENDPOINT SUMMARY YANG SUDAH DIREVISI TOTAL
app.get("/api/summary", (req, res) => {
  // 1. AMBIL BREAKDOWN: Tarik semua aktivitas individu HARI INI saja
  const queryBreakdown = `
    SELECT type, title, total_carbon 
    FROM user_logs 
    WHERE DATE(created_at) = CURDATE() 
    ORDER BY created_at DESC
  `;

  db.query(queryBreakdown, (err, breakdownResults) => {
    if (err) return res.status(500).json({ error: err.message });

    let karbonDihasilkan = 0.0; // Untuk Food & Transit
    let karbonDihematHariIni = 0.0; // Untuk Energy hari ini

    // Pisahkan tipe datanya dari hasil breakdown
    breakdownResults.forEach((item) => {
      if (item.type === "Energy") {
        karbonDihematHariIni += item.total_carbon;
      } else {
        // Food dan Transit
        karbonDihasilkan += item.total_carbon;
      }
    });

    // RUMUS TODAY'S FOOTPRINT: (Dihasilkan - Dihemat)
    // Jika kita hemat lebih banyak dari yang dihasilkan, jangan sampai minus (set ke 0)
    let todaysFootprint = karbonDihasilkan - karbonDihematHariIni;
    if (todaysFootprint < 0) todaysFootprint = 0;

    // 2. AMBIL TOTAL CARBON SAVED: Hitung total penghematan dari AWAL MULA (Bukan cuma hari ini)
    const queryTotalSaved = `
      SELECT COALESCE(SUM(total_carbon), 0) AS lifetime_saved 
      FROM user_logs 
      WHERE type = 'Energy'
    `;

    db.query(queryTotalSaved, (err, savedResults) => {
      if (err) return res.status(500).json({ error: err.message });

      // Inilah yang membuat angka 15.5 kg hilang dan menjadi benar-benar dinamis!
      let totalCarbonSaved = savedResults[0].lifetime_saved;

      // 3. Kirim Paket Lengkap ke Android
      res.json({
        status: "success",
        data: {
          todays_footprints: todaysFootprint,
          carbon_saved: totalCarbonSaved,
          breakdown: breakdownResults, // List lengkap dengan judul asli
        },
      });
    });
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server berjalan di port ${PORT}`);
});

// 1. ENDPOINT BARU: Tombol Reset (Menghapus data hari ini)
app.delete("/api/reset", (req, res) => {
  const sql = "DELETE FROM user_logs WHERE DATE(created_at) = CURDATE()";
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ status: "success", message: "Data hari ini berhasil direset!" });
  });
});

// 2. UPDATE ENDPOINT: GET /api/summary
app.get("/api/summary", (req, res) => {
  // Ambil semua log hari ini untuk ditampilkan di List Breakdown
  const queryBreakdown = `
    SELECT id, type, title, total_carbon 
    FROM user_logs 
    WHERE DATE(created_at) = CURDATE()
    ORDER BY created_at DESC
  `;

  db.query(queryBreakdown, (err, breakdownResults) => {
    if (err) return res.status(500).json({ error: err.message });

    // Hitung Total Karbon Hari Ini dari array breakdown
    let todaysTotal = 0;
    breakdownResults.forEach((item) => {
      todaysTotal += item.total_carbon;
    });

    // (Opsional) Asumsi Carbon Saved
    // Bisa kamu atur logikanya nanti, sementara kita set dummy
    let totalSaved = 142.0;

    res.json({
      status: "success",
      data: {
        todays_footprints: todaysTotal,
        carbon_saved: totalSaved,
        breakdown: breakdownResults, // <-- Ini yang akan mengisi list di Android
      },
    });
  });
});
