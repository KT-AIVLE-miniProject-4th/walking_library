import { API_URL } from './config.js';

async function send(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, { credentials: 'include', ...options });
  if (res.status === 401) throw new Error('로그인이 필요해요.');
  if (!res.ok) throw new Error(`서버 오류 (${res.status})`);
  // 201(좋아요)·204(취소)는 본문이 없음
  return res.status === 201 || res.status === 204 ? null : res.json();
}

// POST /books/:id/likes — 좋아요 (201)
export const likeBook = (bookId) => send(`/books/${bookId}/likes`, { method: 'POST' });

// DELETE /books/:id/likes — 좋아요 취소 (204)
export const unlikeBook = (bookId) => send(`/books/${bookId}/likes`, { method: 'DELETE' });

// GET /books/:id/likes/count — 좋아요 개수 (로그인 없이 가능)
export const getLikeCount = (bookId) => send(`/books/${bookId}/likes/count`);

// GET /books/:id/likes/me — 내가 좋아요 했는지 (true/false)
export const isLiked = (bookId) => send(`/books/${bookId}/likes/me`);