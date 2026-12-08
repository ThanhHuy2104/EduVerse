import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000/api",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

let refreshPromise = null;

const refreshAccessToken = () => {
  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${api.defaults.baseURL}/auth/refresh`, null, {
        withCredentials: true,
      })
      .then(({ data }) => {
        const token = data.accessToken;
        sessionStorage.setItem("accessToken", token);
        window.dispatchEvent(
          new CustomEvent("auth:refreshed", { detail: { accessToken: token } }),
        );
        return token;
      })
      .catch((error) => {
        const status = error.response?.status;

        // Invalid or expired refresh cookie: end the local session.
        if (status === 400 || status === 401 || status === 403) {
          sessionStorage.removeItem("accessToken");
          sessionStorage.removeItem("user");
          window.dispatchEvent(new Event("auth:expired"));
        }

        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;
    const url = config?.url || "";
    const isAuthAction =
      url.includes("/auth/signin") ||
      url.includes("/auth/signup") ||
      url.includes("/auth/refresh") ||
      url.includes("/auth/logout");
    const hasAccessToken = Boolean(sessionStorage.getItem("accessToken"));

    if (
      error.response?.status !== 401 ||
      !config ||
      isAuthAction ||
      !hasAccessToken ||
      config._retry
    ) {
      return Promise.reject(error);
    }

    config._retry = true;

    try {
      const token = await refreshAccessToken();
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
      return api(config);
    } catch {
      return Promise.reject(error);
    }
  },
);

export default api;
