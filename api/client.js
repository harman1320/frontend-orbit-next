import axios from "axios";

// NOTE: Next.js only inlines NEXT_PUBLIC_* variables into browser code, and
// only when they are referenced with the full literal name below.
export const API_URL = process.env.NEXT_PUBLIC_API_URL;
export const CLOUDFRONT_URL = process.env.NEXT_PUBLIC_CLOUDFRONT_URL;

const isBrowser = typeof window !== "undefined";

/** Safe localStorage read (pages are server-rendered, where localStorage is undefined). */
export const getStoredItem = (key) =>
  isBrowser ? window.localStorage.getItem(key) : null;

export const getToken = () => getStoredItem("token");

const client = axios.create({ baseURL: API_URL });

/** Axios config that adds the Bearer token from localStorage. */
export const withAuth = (config = {}) => ({
  ...config,
  headers: {
    ...(config.headers || {}),
    Authorization: `Bearer ${getToken()}`,
  },
});

export default client;
