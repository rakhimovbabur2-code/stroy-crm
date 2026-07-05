import { mockApi } from './mockApi';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const api = {
  get: (url, config) => USE_MOCK ? mockApi.get(url, config) : realGet(url, config),
  post: (url, data, config) => USE_MOCK ? mockApi.post(url, data, config) : realPost(url, data, config),
  put: (url, data, config) => USE_MOCK ? mockApi.put(url, data, config) : realPut(url, data, config),
  delete: (url, config) => USE_MOCK ? mockApi.delete(url, config) : realDelete(url, config),
};

export default api;
