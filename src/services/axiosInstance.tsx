import axios from "axios";

let API_BASE = "http://localhost:5109";
// strip trailing slashes / whitespace
API_BASE = API_BASE.replace(/\/+$|\s+/g, "");
const baseURL = API_BASE.endsWith("/api") ? API_BASE : API_BASE + "/api";

const axiosInstance = axios.create({
  baseURL,
  headers: { "Content-Type": "application/json" },
});

// Request interceptor: attach token
axiosInstance.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("rms_token");
  console.log("Axios request interceptor - token:", token ? "present" : "missing");
  if (token) {
    config.headers = config.headers || {};
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  console.log("Axios request interceptor - URL:", config.url);
  return config;
}, (error) => Promise.reject(error));

// Response interceptor: log and handle 401
axiosInstance.interceptors.response.use(
  (response) => {
    console.log("Axios response interceptor - success:", response.status, response.config.url);
    return response;
  },
  (error) => {
    console.log("Axios response interceptor - error:", error?.response?.status, error?.config?.url);
    if (error?.response?.status === 401) {
      console.log("Axios response interceptor - 401 error, clearing session");
      sessionStorage.removeItem("rms_token");
      sessionStorage.removeItem("rms_user");
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
