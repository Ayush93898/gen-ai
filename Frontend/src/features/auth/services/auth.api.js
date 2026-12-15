import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? "http://localhost:3000" : undefined),
  withCredentials: true, // now server interacts with cookies also
  timeout: 55000,
});

export async function register({ username, email, password }) {
  try {
    const response = await api.post("/api/auth/register", {
      username,
      email,
      password,
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
}

export async function login({ email, password }) {
  try {
    const response = await api.post("/api/auth/login", { email, password });

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
}

export async function logout() {
  try {
    const response = await api.post("/api/auth/logout");

    return response.data;
  } catch (error) {
    throw error.response?.data || error;
  }
}

export async function getMe() {
  try {
    const response = await api.get("/api/auth/get-me");

    return response.data;
  } catch (error) {
    if (error.response?.status === 401) {
      return { user: null };
    }

    throw error.response?.data || error;
  }
}
