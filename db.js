const { Pool } = require("pg");

if (!process.env.DATABASE_URL) {
  console.error("Set the DATABASE_URL environment variable (your Neon connection string).");
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 15000
});

/* Neon closes idle connections; log instead of crashing. */
pool.on("error", (err) => {
  console.error("Database pool error:", err.message);
});

async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            SERIAL PRIMARY KEY,
      name          TEXT NOT NULL,
      username      TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      date_of_birth TEXT NOT NULL,
      grade         TEXT NOT NULL,
      role          TEXT NOT NULL DEFAULT 'student',
      created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  /* Usernames are unique regardless of upper/lower case. */
  await pool.query(
    "CREATE UNIQUE INDEX IF NOT EXISTS users_username_lower_idx ON users (LOWER(username))"
  );
}

module.exports = { pool, init };