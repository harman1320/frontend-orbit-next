import client from "./client";

/** POST /login  ->  { token, id, name } */
export const loginUser = async ({ email, password }) => {
  const res = await client.post("/login", { email, password });
  return res.data;
};

/** POST /signup  ->  { token, id, name } */
export const signupUser = async ({ username, email, password }) => {
  const res = await client.post("/signup", { username, email, password });
  return res.data;
};
