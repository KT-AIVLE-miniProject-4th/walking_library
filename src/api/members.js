import { API_URL } from './config.js';
import { toError } from './error.js';

async function send(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, { credentials: 'include', ...options });
  if (!res.ok) throw await toError(res); // 401·404 등 서버 메시지 그대로 사용
  return res.status === 204 ? null : res.json();
}

// PATCH /members/me — 바꿀 필드만 (username=필명, birthyear, gender, profileImageUrl)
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
// GET /members/check-username?username= — 필명 사용 가능 여부 ({ available: true/false })
export const checkUsername = (username) =>
  send(`/members/check-username?username=${encodeURIComponent(username)}`);

// PUT /members/me/profile — 프로필 만들기 완료 (필명 + 프로필 사진) → 회원 정보
export const setupProfile = (profile) =>
  send('/members/me/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(profile),
  });
