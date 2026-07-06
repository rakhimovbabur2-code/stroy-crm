import { mockApi } from './mockApi';

const BASE_URL = import.meta.env.VITE_API_URL || '';
// Mock-режим включён если: VITE_USE_MOCK не задан, или задан не 'false', или BASE_URL пустой
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false' || !BASE_URL;

async function request(method, url, data, config = {}) {
  if (!BASE_URL) {
    console.error('VITE_API_URL is not set — falling back to mock');
    throw { response: { status: 500, data: { error: 'API URL не настроен.' } } };
  }
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type': 'application/json', ...config.headers };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${url}`, {
    method,
    headers,
    body: data !== undefined ? JSON.stringify(data) : undefined,
    credentials: 'include',
  });

  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw { response: { status: res.status, data: json } };
  return { data: json };
}

const api = {
  get:    (url, config)       => USE_MOCK ? mockApi.get(url, config)         : request('GET',    url, undefined, config),
  post:   (url, data, config) => USE_MOCK ? mockApi.post(url, data, config)   : request('POST',   url, data,      config),
  put:    (url, data, config) => USE_MOCK ? mockApi.put(url, data, config)    : request('PUT',    url, data,      config),
  delete: (url, config)       => USE_MOCK ? mockApi.delete(url, config)       : request('DELETE', url, undefined, config),
};

export default api;
