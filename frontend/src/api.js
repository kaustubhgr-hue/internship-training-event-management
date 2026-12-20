const API = import.meta.env.DEV ? "http://localhost:4000/api" : "/api";

export const getUser = () => JSON.parse(localStorage.getItem("user"));

export async function api(path, method = "GET", body) {
  const res = await fetch(API + path, {
    method,
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + getUser()?.token },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}
