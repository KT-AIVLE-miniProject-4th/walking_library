import { API_URL, BACKEND_URL } from './config.js';
import { toError } from './error.js';

// 구글 로그인 시작 주소: 이 주소로 "이동"하면 Spring Security가 구글 로그인 화면으로 보냄
export const GOOGLE_LOGIN_URL = `${BACKEND_URL}/oauth2/authorization/google`;

// GET /api/members/me — 로그인 상태 확인. 로그인 안 했으면(401) null
export async function getMe() {
  const res = await fetch(`${API_URL}/members/me`, { credentials: 'include' });
  if (res.status === 401) return null;
  if (!res.ok) throw await toError(res);
  return res.json();
}

// POST /logout — 세션 삭제 (Spring Security 기본 로그아웃)
export async function logout() {
  const res = await fetch(`${BACKEND_URL}/logout`, { method: 'POST', credentials: 'include' });
  if (!res.ok) throw new Error(`로그아웃 실패 (${res.status})`);
}