const mysql = require("mysql2");
const fs = require("fs");
const path = require("path");

// Update credentials to match your local MySQL setup
const DB_HOST = process.env.DB_HOST || "localhost";
const DB_USER = process.env.DB_USER || "root";
const DB_PASS = process.env.DB_PASS || "";
const DB_NAME = process.env.DB_NAME || "SCMS";

// Helper: if database missing, run SQL script to create it
function ensureDatabase(callback) {
  const initConn = mysql.createConnection({
    host: DB_HOST,
    user: DB_USER,
    password: DB_PASS,
    multipleStatements: true,
  });

  const sqlPath = path.resolve(__dirname, "..", "database", "scms.sql");
  let sql = "";
  try {
    sql = fs.readFileSync(sqlPath, "utf8");
  } catch (e) {
    // If SQL file is missing, still callback so app can continue
    console.warn("scms.sql not found:", sqlPath);
    initConn.end();
    return callback();
  }

  initConn.query(sql, (err) => {
    initConn.end();
    if (err) {
      console.error("Error creating database:", err.message);
    }
    callback(err);
  });
}

// Create pool after ensuring DB exists
const poolOptions = {
  host: DB_HOST,
  user: DB_USER,
  password: DB_PASS,
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
};

// Export a promise-based pool. Ensure DB exists first.
let pool;
ensureDatabase((err) => {
  pool = mysql.createPool(poolOptions);
  if (err) console.warn("Database creation had errors; pool created anyway.");
});

module.exports = {
  query: (...args) => {
    if (!pool) throw new Error("Database pool not initialized yet");
    return pool.promise().query(...args);
  },
  getPool: () => pool,
};
