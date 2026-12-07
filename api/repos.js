import axios from "axios";
import client, { withAuth, CLOUDFRONT_URL } from "./client";

/** GET /repo/all  (public – used for "Suggested repositories") */
export const getAllRepositories = async () => {
  const res = await client.get("/repo/all");
  return res.data;
};

/** GET /repo/user/:userId  ->  { repositories } */
export const getUserRepositories = async (userId) => {
  const res = await client.get(`/repo/user/${userId}`, withAuth());
  return res.data;
};

/** GET /repo/:id */
export const getRepositoryById = async (id) => {
  const res = await client.get(`/repo/${id}`, withAuth());
  return res.data;
};

/** GET /repo/search?query=...  ->  { repositories } */
export const searchRepositories = async (query, signal) => {
  const res = await client.get("/repo/search", withAuth({ params: { query }, signal }));
  return res.data;
};

/** POST /repo/create  ->  { repositoryId } */
export const createRepository = async (payload) => {
  const res = await client.post("/repo/create", payload, withAuth());
  return res.data;
};

/** PUT /repo/update/:id  ->  { updatedRepo } */
export const updateRepository = async (id, payload) => {
  const res = await client.put(`/repo/update/${id}`, payload, withAuth());
  return res.data;
};

/** PATCH /repo/toggle/:id  ->  { repository } */
export const toggleRepositoryVisibility = async (id) => {
  const res = await client.patch(`/repo/toggle/${id}`, {}, withAuth());
  return res.data;
};

/** Fetch a repository file's raw content from CloudFront (not the Node API). */
export const getRepositoryFile = async (filepath) => {
  const res = await axios.get(`${CLOUDFRONT_URL}/${filepath}`);
  return res.data;
};
