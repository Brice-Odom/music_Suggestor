const axios = require('axios');

const API_KEY = process.env.LASTFM_API_KEY;

async function getSimilarArtists(artist) {
  const url = 'http://ws.audioscrobbler.com/2.0/';
  const params = {
    method: 'artist.getsimilar',
    artist,
    api_key: API_KEY,
    format: 'json',
    limit: 20
  };
  const response = await axios.get(url, { params });
  return (response.data.similarartists && response.data.similarartists.artist) || [];
}

module.exports = { getSimilarArtists };
