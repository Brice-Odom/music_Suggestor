# Music Suggestor

Full‑stack music discovery app that uses the [Last.fm](https://www.last.fm/) API to recommend similar artists and lets you curate two lists:

- **Want to listen** – your personal “wish list” of artists to check out later  
- **Do not suggest** – artists you don’t want to see in recommendations again

The backend stores state in PostgreSQL and uses it to filter and score recommendations so you don’t keep seeing the same artists.

## Stack

- **Backend:** Node.js, Express, PostgreSQL, Last.fm API  
- **Frontend:** React (Vite)  
- **Infra / tooling:** Docker Compose (PostgreSQL), dotenv

## What this project demonstrates

- Building a **REST API** with Express and PostgreSQL (connection pooling, simple schema, queries).
- Integrating a **third‑party API** (Last.fm) and shaping its data into your own domain model.
- Using **server state to influence ranking** (scoring, filtering, “never suggest again”, and “already on wish list” logic).
- A small **React SPA** with:
  - Tabs: **Discover** vs **My lists**
  - Derived state + optimistic-ish updates for lists
  - Simple, responsive card/grid layout

## Project structure

```
music-suggestor-scratch/
├── server.js                 # Entry: loads env, mounts routes, starts server
├── server/
│   ├── db.js                 # PostgreSQL pool
│   ├── schema.sql            # DB tables (blacklist, listened, saved, etc.)
│   ├── util.js               # normalize(artist)
│   ├── lastfm.js             # Last.fm API: getSimilarArtists
│   ├── state.js              # DB state getters (sets + getFullState)
│   ├── scoring.js            # score + filter & rank candidates
│   └── routes.js             # Express route handlers
├── client/
│   └── src/
│       ├── config.js         # API base URL
│       ├── api.js            # All HTTP calls to the backend
│       ├── App.jsx           # Main UI + state (tabs, lists)
│       └── components/
│           └── RecCard.jsx   # Recommendation card component
└── docker-compose.yml        # PostgreSQL via Docker
```

## Setup

### 1. Clone and install

```bash
git clone <your-repo-url>
cd music-suggestor-scratch
npm install
cd client && npm install && cd ..
```

### 2. Environment

Copy the example env and add your Last.fm API key:

```bash
cp .env.example .env
```

Edit `.env` and set:

- **`LASTFM_API_KEY`** (required) — get one at [Last.fm API](https://www.last.fm/api/account/create).  
- Optionally set `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` if you’re not using the defaults in `docker-compose.yml`.  
- For production or a different API host, set `VITE_API_URL` in the client (e.g. in `client/.env`) to your API base URL.

### 3. Database

Start PostgreSQL (via Docker):

```bash
docker-compose up -d
```

Create the schema:

```bash
# Example with psql (default password: password)
set PGPASSWORD=password
psql -h localhost -U postgres -d music_suggester -f server/schema.sql
```

Or run the contents of `server/schema.sql` in any PostgreSQL client against the `music_suggester` database.

### 4. Run the app

**Terminal 1 — API server:**

```bash
npm start
```

**Terminal 2 — React UI:**

```bash
cd client
npm run dev
```

- API: `http://localhost:3000`  
- UI: `http://localhost:5173` — open this in your browser.

## How to use

### Discover tab

1. Enter an artist name and press **Search** (or Enter).  
2. You’ll see similar artists from Last.fm as cards.  
3. On each card you can:
   - **Want to listen** – add the artist to your listen list (and hide it from future suggestions).  
   - **Do not suggest** – blacklist the artist so it won’t be suggested again.

The backend never suggests:
- The original seed artist  
- Artists in **Do not suggest**  
- Artists already on your **Want to listen** list  

### My lists tab

- **Want to listen**  
  - Shows every artist you’ve saved.  
  - Each entry has a **“Remove”** button and an **“Open in Spotify”** link (searches for the artist on Spotify).

- **Do not suggest**  
  - Shows your blacklist.  
  - Each entry has an **“Undo”** button and an **“Open in Spotify”** link.

## Scripts

| Command             | Description                             |
|---------------------|-----------------------------------------|
| `npm start`         | Start the API server (port 3000)       |
| `npm run dev`       | Start the Vite dev server (from `client/`) |
| `npm run dev:client`| Alternative: start dev server from root |

## License

ISC
