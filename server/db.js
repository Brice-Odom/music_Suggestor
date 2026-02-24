// server/db.js
const { Pool } = require('pg');

const pool = new Pool({
  user: process.env.PGUSER || 'postgres',
  host: process.env.PGHOST || 'localhost',
  database: process.env.PGDATABASE || 'music_suggester',
  password: process.env.PGPASSWORD || 'password',
  port: process.env.PGPORT ? Number(process.env.PGPORT) : 5432,
  // you can add more options here for pool size/timeouts if needed
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
