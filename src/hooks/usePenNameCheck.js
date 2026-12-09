import { useEffect, useState } from 'react';
import { checkUsername } from '../api/members.js';

// 필명 규칙 (백엔드와 같은 값: 앞뒤 공백 제거 후 2~20자, 회원 전체에서 중복 불가)
export const PEN_NAME_MIN = 2;
export const PEN_NAME_MAX = 20;

// 필명 형식 검사 → 문제가 있으면 안내 문구, 없으면 ''
export function validatePenName(value) {
  const name = value.trim();
  if (!name) return '필명을 입력해 주세요.';
  if (name.length < PEN_NAME_MIN || name.length > PEN_NAME_MAX) {
    return `필명은 ${PEN_NAME_MIN}~${PEN_NAME_MAX}자로 입력해 주세요.`;
  }
  return '';
}

// 입력 중인 필명이 쓸 수 있는지 서버에 물어봄 (입력을 멈추고 0.4초 뒤)
// currentName: 내 지금 필명 (그대로면 검사하지 않음)
// 반환 status: 'idle' | 'checking' | 'available' | 'taken' | 'invalid' | 'unknown'(서버 확인 실패)
export function usePenNameCheck(value, currentName = '') {
  const [result, setResult] = useState({ name: '', status: 'idle' });
  const name = value.trim();
  const formatError = name ? validatePenName(name) : '';
  const needsCheck = Boolean(name) && !formatError && name !== (currentName || '').trim();

  useEffect(() => {
    if (!needsCheck) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      checkUsername(name)
        .then((data) => {
          if (!cancelled) setResult({ name, status: data?.available ? 'available' : 'taken' });
        })
        // 확인 API가 아직 없거나 실패해도 막지 않음 → 저장할 때 서버가 최종 확인(409)
        .catch(() => {
          if (!cancelled) setResult({ name, status: 'unknown' });
        });
    }, 400);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [name, needsCheck]);

  if (!name) return { status: 'idle', message: '' };
  if (formatError) return { status: 'invalid', message: formatError };
  if (!needsCheck) return { status: 'available', message: '' }; // 지금 내 필명 그대로
  if (result.name !== name) return { status: 'checking', message: '확인 중...' };
  if (result.status === 'available') return { status: 'available', message: '사용할 수 있는 필명이에요.' };
  if (result.status === 'taken') return { status: 'taken', message: '이미 사용 중인 필명이에요.' };
  return { status: 'unknown', message: '' };
}
