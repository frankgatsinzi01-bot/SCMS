const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

/* =====================================================
   AUTH - Login
   ===================================================== */
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body || {};
  // Simple validation: both username and password must be provided
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }
  try {
    const [rows] = await db.query(
      "SELECT id, username FROM users WHERE username=? AND password=?",
      [username, password]
    );
    if (rows.length === 0)
      return res.status(401).json({ message: "Invalid credentials" });
    res.json({ message: "Login successful", user: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =====================================================
   SUPPLIER - INSERT only (per spec)
   ===================================================== */
app.get("/api/suppliers", async (_req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM Supplier ORDER BY supplierCode");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/suppliers", async (req, res) => {
  const { supplierCode, supplierName, telephone, address, email } = req.body;
  try {
    await db.query(
      "INSERT INTO Supplier (supplierCode, supplierName, telephone, address, email) VALUES (?,?,?,?,?)",
      [supplierCode, supplierName, telephone, address, email]
    );
    res.json({ message: "Supplier inserted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =====================================================
   SHIPMENT - Full CRUD
   ===================================================== */
app.get("/api/shipments", async (_req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.*, sup.supplierName
       FROM Shipment s
       LEFT JOIN Supplier sup ON s.supplierCode = sup.supplierCode
       ORDER BY shipmentDate DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/shipments", async (req, res) => {
  const { shipmentNumber, shipmentDate, shipmentStatus, destination, supplierCode } = req.body;
  try {
    await db.query(
      "INSERT INTO Shipment (shipmentNumber, shipmentDate, shipmentStatus, destination, supplierCode) VALUES (?,?,?,?,?)",
      [shipmentNumber, shipmentDate, shipmentStatus, destination, supplierCode]
    );
    res.json({ message: "Shipment inserted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/shipments/:id", async (req, res) => {
  const { shipmentDate, shipmentStatus, destination, supplierCode } = req.body;
  try {
    await db.query(
      "UPDATE Shipment SET shipmentDate=?, shipmentStatus=?, destination=?, supplierCode=? WHERE shipmentNumber=?",
      [shipmentDate, shipmentStatus, destination, supplierCode, req.params.id]
    );
    res.json({ message: "Shipment updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/shipments/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM Shipment WHERE shipmentNumber=?", [req.params.id]);
    res.json({ message: "Shipment deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =====================================================
   DELIVERY - Full CRUD
   ===================================================== */
app.get("/api/deliveries", async (_req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM Delivery ORDER BY deliveryDate DESC"
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/deliveries", async (req, res) => {
  const { deliveryCode, deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber } = req.body;
  try {
    await db.query(
      "INSERT INTO Delivery (deliveryCode, deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber) VALUES (?,?,?,?,?)",
      [deliveryCode, deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber]
    );
    res.json({ message: "Delivery inserted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put("/api/deliveries/:id", async (req, res) => {
  const { deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber } = req.body;
  try {
    await db.query(
      "UPDATE Delivery SET deliveryDate=?, quantityDelivered=?, deliveryStatus=?, shipmentNumber=? WHERE deliveryCode=?",
      [deliveryDate, quantityDelivered, deliveryStatus, shipmentNumber, req.params.id]
    );
    res.json({ message: "Delivery updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/deliveries/:id", async (req, res) => {
  try {
    await db.query("DELETE FROM Delivery WHERE deliveryCode=?", [req.params.id]);
    res.json({ message: "Delivery deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* =====================================================
   REPORTS - daily / weekly / monthly
   period = daily | weekly | monthly
   ===================================================== */
function intervalFor(period) {
  if (period === "daily")   return "INTERVAL 1 DAY";
  if (period === "weekly")  return "INTERVAL 7 DAY";
  return "INTERVAL 1 MONTH"; // monthly default
}

app.get("/api/reports/:period", async (req, res) => {
  const period = req.params.period;
  const interval = intervalFor(period);
  try {
    const [suppliers] = await db.query(`SELECT * FROM Supplier`);
    const [shipments] = await db.query(
      `SELECT s.*, sup.supplierName FROM Shipment s
       LEFT JOIN Supplier sup ON s.supplierCode = sup.supplierCode
       WHERE s.shipmentDate >= CURDATE() - ${interval}
       ORDER BY s.shipmentDate DESC`
    );
    const [deliveries] = await db.query(
      `SELECT * FROM Delivery
       WHERE deliveryDate >= CURDATE() - ${interval}
       ORDER BY deliveryDate DESC`
    );
    res.json({ period, suppliers, shipments, deliveries });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = 5000;
function startServer() {
  app.listen(PORT, () => console.log(`SCMS backend running on http://localhost:${PORT}`));
}

// If DB pool is ready, start immediately; otherwise wait briefly for initialization.
if (db.getPool && db.getPool()) {
  startServer();
} else {
  console.log("Waiting for database initialization...");
  const interval = setInterval(() => {
    if (db.getPool && db.getPool()) {
      clearInterval(interval);
      startServer();
    }
  }, 200);
  // Fallback: start after 5s even if DB not ready to avoid blocking forever
  setTimeout(() => {
    if (!db.getPool || !db.getPool()) {
      clearInterval(interval);
      console.warn("DB pool not ready after timeout — starting server anyway.");
      startServer();
    }
  }, 5000);
}
