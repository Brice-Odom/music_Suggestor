import axios from 'axios';
import { API_BASE } from './config';

export async function fetchRecommendations(artist) {
  const { data } = await axios.get(`${API_BASE}/recommend`, { params: { artist } });
  return data.recommendations || [];
}

export async function fetchState() {
  const { data } = await axios.get(`${API_BASE}/state`, {
    headers: { 'Cache-Control': 'no-cache' }
  });
  return {
    blacklist: data.blacklist || [],
    listened: data.listened || [],
    saved: data.saved || []
  };
}

export async function postSave(artist, seed = null) {
  await axios.post(`${API_BASE}/action/save`, { artist, seed });
}

export async function deleteSave(artist) {
  await axios.delete(`${API_BASE}/action/save`, { params: { artist } });
}

export async function postBlacklist(artist) {
  await axios.post(`${API_BASE}/action/blacklist`, { artist });
}

export async function deleteBlacklist(artist) {
  await axios.delete(`${API_BASE}/action/blacklist`, { params: { artist } });
}

export async function postListened(artist) {
  await axios.post(`${API_BASE}/action/listened`, { artist });
}

export async function deleteListened(artist) {
  await axios.delete(`${API_BASE}/action/listened`, { params: { artist } });
}
