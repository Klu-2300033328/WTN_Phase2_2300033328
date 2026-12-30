export const day = (n = 0) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);

const getToken = () => localStorage.getItem('token') || sessionStorage.getItem('token');
export const clearToken = () => {
  localStorage.removeItem('token');
  sessionStorage.removeItem('token');
};
export const setToken = (token, remember) => {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem('token', token);
};

export async function api(path, method = 'GET', body) {
  const token = getToken();
  const res = await fetch('/api' + path, {
    method,
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const error = new Error(data?.message || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}
