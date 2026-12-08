import { API_URL } from './config.js';
import { toError } from './error.js';

// credentials: 'include' → 로그인 세션 쿠키(JSESSIONID)를 백엔드로 같이 보냄
async function request(path) {
  const res = await fetch(`${API_URL}${path}`, { credentials: 'include' });
  if (!res.ok) throw await toError(res); // 서버 메시지 사용
  return res.json();
}

async function requestWithBody(path, method, body) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw await toError(res); 
  return res.json();
}

// GET /books — 전체 목록 조회
export const getBooks = () => request('/books');

// GET /books?sort=likes — 좋아요 많은 순 (인기 도서)
export const getPopularBooks = () => request('/books?sort=likes');

// GET /books/:id — 단건 조회
export const getBook = (id) => request(`/books/${id}`);

// POST /books — 신규 도서 등록 (201 + 저장된 도서)
export const createBook = (book) => requestWithBody('/books', 'POST', book);

// PATCH /books/:id — 변경된 필드만 부분 업데이트
export const updateBook = (id, patch) => requestWithBody(`/books/${id}`, 'PATCH', patch);

// DELETE /books/:id — 204, 본문 없음 → 상태 코드만 확인
export const deleteBook = async (id) => {
  const res = await fetch(`${API_URL}/books/${id}`, { method: 'DELETE', credentials: 'include' });
  if (!res.ok) throw await toError(res); // 서버 메시지 사용
};
