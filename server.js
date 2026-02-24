require('dotenv').config();

const API_KEY = process.env.LASTFM_API_KEY;
if (!API_KEY) {
  console.error('❌ LASTFM_API_KEY is missing in .env');
  process.exit(1);
}

const express = require('express');
const cors = require('cors');
const { mountRoutes } = require('./server/routes');

const app = express();
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;

app.use(cors());
app.use(express.json());
mountRoutes(app);

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log('Endpoints: GET /recommend?artist=NAME, POST/DELETE /action/blacklist|listened|save, GET /state');
});
