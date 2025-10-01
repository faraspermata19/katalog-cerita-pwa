// src/scripts/data/api.js
import CONFIG from '../config';

async function fetchWithAuth(url, options = {}) {
  const token = localStorage.getItem('loginResult') ? JSON.parse(localStorage.getItem('loginResult')).token : null;
  
  if (token) {
    options.headers = {
      ...options.headers,
      'Authorization': `Bearer ${token}`,
    };
  }
  
  return fetch(url, options);
}

export async function userRegister({ name, email, password }) {
  return fetch(`${CONFIG.API_BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
}

export async function userLogin({ email, password }) {
  return fetch(`${CONFIG.API_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
}

export async function getAllStories() {
  const storiesUrl = `${CONFIG.API_BASE_URL}/stories?location=1`;
  return fetchWithAuth(storiesUrl);
}

export async function addNewStory({ description, photo, lat, lon }) {
  const formData = new FormData();
  formData.append('description', description);
  formData.append('photo', photo);

  if (lat !== undefined && lon !== undefined) {
    formData.append('lat', lat);
    formData.append('lon', lon);
  }

  const storiesUrl = `${CONFIG.API_BASE_URL}/stories`;
  return fetchWithAuth(storiesUrl, {
    method: 'POST',
    body: formData,
  });
}