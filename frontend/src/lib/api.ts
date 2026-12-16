import axios from "axios";

const baseURL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api").replace(
  /\/+$/,
  "",
);

// Las peticiones se ejecutan en el servidor con un token Bearer; no dependemos de cookies del backend.
export const api = axios.create({
  baseURL,
  timeout: 10_000,
});
