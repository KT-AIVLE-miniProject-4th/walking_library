import { API_URL } from './config.js';

async function send(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, { credentials: 'include', ...options });
  if (res.status === 401) throw new Error('로그인이 필요해요.');
  if (!res.ok) throw new Error(`서버 오류 (${res.status})`);
  return res.status === 204 ? null : res.json();
}

// PATCH /members/me — 바꿀 필드만 (username, birthyear, gender)
export const updateMe = (patch) =>
  send('/members/me', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });

// DELETE /members/me — 회원 탈퇴 (204)
export const deleteMe = () => send('/members/me', { method: 'DELETE' });

// GET /members/me/books — 내가 등록한 도서
export const getMyBooks = () => send('/members/me/books');

// GET /members/me/likes — 내가 좋아요한 도서
export const getMyLikes = () => send('/members/me/likes');