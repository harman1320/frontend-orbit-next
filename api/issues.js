import client, { withAuth } from "./client";

/** GET /issue/all/:repoId */
export const getIssuesByRepository = async (repoId) => {
  const res = await client.get(`/issue/all/${repoId}`, withAuth());
  return res.data;
};

/** GET /issue/:id */
export const getIssueById = async (id) => {
  const res = await client.get(`/issue/${id}`, withAuth());
  return res.data;
};

/** POST /issue/create/:repoId  ->  { issue } */
export const createIssue = async (repoId, { title, description }) => {
  const res = await client.post(
    `/issue/create/${repoId}`,
    { title, description },
    withAuth(),
  );
  return res.data;
};

/** PUT /issue/update/:id */
export const updateIssue = async (id, { title, description, status }) => {
  const res = await client.put(
    `/issue/update/${id}`,
    { title, description, status },
    withAuth(),
  );
  return res.data;
};

/** DELETE /issue/delete/:id */
export const deleteIssue = async (id) => {
  const res = await client.delete(`/issue/delete/${id}`, withAuth());
  return res.data;
};
