import axios from "axios";

const API_URL = "http://localhost:4000/api";

// axios instance
const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
});

// 👉 Attach token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
