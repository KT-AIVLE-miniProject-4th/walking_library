// 성별 값은 백엔드와 같은 문자열 사용 (팀 합의: MALE / FEMALE / NONE)
// ''(선택 안 함)는 화면용 값: 저장할 때는 보내지 않음
export const GENDERS = [
  { value: '', label: '선택 안 함' },
  { value: 'MALE', label: '남성' },
  { value: 'FEMALE', label: '여성' },
  { value: 'NONE', label: '밝히지 않음' },
];
