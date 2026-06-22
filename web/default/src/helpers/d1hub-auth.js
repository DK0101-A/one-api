/** D1Hub unified auth helpers — call /d1hub/auth/* endpoints */

const D1HUB_AUTH = '/d1hub/auth';

export async function d1hubRegister(username, password) {
  const form = new URLSearchParams();
  form.append('username', username);
  form.append('password', password);
  const res = await fetch(`${D1HUB_AUTH}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || '注册失败');
  return data;
}

export async function d1hubLogin(username, password) {
  const form = new URLSearchParams();
  form.append('username', username);
  form.append('password', password);
  const res = await fetch(`${D1HUB_AUTH}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || '登录失败');
  return data;
}

export async function d1hubMe(token) {
  const res = await fetch(`${D1HUB_AUTH}/me`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || '获取用户信息失败');
  return data;
}
