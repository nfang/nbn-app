import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = axios.create({ baseURL: `${BACKEND_URL}/api` });

let accessTokenGetter = null;

export const setAccessTokenGetter = (getter) => {
  accessTokenGetter = getter;
};

API.interceptors.request.use((config) => {
  return Promise.resolve().then(async () => {
    let token = localStorage.getItem('nn_token');
    if (accessTokenGetter) {
      try {
        const dynamicToken = await accessTokenGetter();
        if (dynamicToken) token = dynamicToken;
      } catch {
      }
    }
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });
});

API.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('nn_token');
      localStorage.removeItem('nn_role');
    }
    return Promise.reject(err);
  }
);

export const trackVisitor = (page) => {
  API.post('/visitors', { page }).catch(() => {});
};

export default API;
