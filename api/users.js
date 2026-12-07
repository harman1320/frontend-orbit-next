import client, { withAuth } from "./client";

/** GET /userProfile/:id */
export const getUserProfile = async (id) => {
  const res = await client.get(`/userProfile/${id}`, withAuth());
  return res.data;
};

/** PUT /updateProfile/:id */
export const updateUserProfile = async (id, { email, password }) => {
  const res = await client.put(
    `/updateProfile/${id}`,
    { email, password },
    withAuth(),
  );
  return res.data;
};

/** DELETE /deleteProfile/:id  (password is sent in the request body) */
export const deleteUserProfile = async (id, password) => {
  const res = await client.delete(
    `/deleteProfile/${id}`,
    withAuth({ data: { password } }),
  );
  return res.data;
};
