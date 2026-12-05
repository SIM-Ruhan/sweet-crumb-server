import { authClient } from './auth-client';
import { API } from './config';

let cached = { token: null, at: 0 };
export const resetToken = () => { cached = { token: null, at: 0 }; };

async function token() {
  if (cached.token && Date.now() - cached.at < 10 * 60e3) return cached.token;
  const { data } = await authClient.token();
  cached = { token: data?.token || null, at: Date.now() };
  return cached.token;
}

export async function api(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {};
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body && !isForm) headers['Content-Type'] = 'application/json';
  if (auth) headers.Authorization = `Bearer ${await token()}`;
  const res = await fetch(`${API}${path}`, { method, headers, body: isForm ? body : body && JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}
