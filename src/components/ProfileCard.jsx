import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { logout } from '../api/auth.js';
import { GENDERS } from '../constants/genders.js';
import { formatDate } from '../utils/formatDate.js';
import Avatar from './Avatar.jsx';
import './ProfileCard.css';

// 성별 값 → 프로필 뱃지 글자. 선택 안 함('')·밝히지 않음(NONE)이면 빈 문자열 → 뱃지 숨김
const genderLabel = (value) =>
  value === 'NONE' ? '' : (GENDERS.find((g) => g.value === value && value !== '')?.label ?? '');

// 마이페이지 맨 위 프로필 카드 ("○○님의 서재"가 페이지 제목 역할)
// onEdit: "내 정보 수정" 버튼을 누르면 부르는 함수 (모달 열기는 마이페이지가 함)
// 로그아웃(확인 단계 포함)은 카드 안에서 처리
function ProfileCard({ onEdit }) {
  const { me, setMe } = useAuth();
  const navigate = useNavigate();
  const [confirmingLogout, setConfirmingLogout] = useState(false); // "로그아웃할까요?" 단계
  const [loggingOut, setLoggingOut] = useState(false); // 로그아웃 요청 중
  const [error, setError] = useState('');

  // 로그아웃: 세션 삭제 후 첫 화면으로
  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setMe(null);
      navigate('/');
    } catch (err) {
      setError(err.message);
      setConfirmingLogout(false);
      setLoggingOut(false);
    }
  };

  // 로그아웃 버튼 클릭: 바로 실행하지 않고 확인 단계로
  const askLogout = () => {
    setError('');
    setConfirmingLogout(true);
  };

  const name = me.username || '회원';
  const joinedAt = formatDate(me.createdAt); // 백엔드가 가입일을 주지 않으면 빈 문자열 → 숨김
  const gender = genderLabel(me.gender);

  return (
    <section className="profile-card" aria-label="내 프로필">
      {/* 프로필 사진 (없으면 필명 첫 글자) */}
      <Avatar src={me.profileImageUrl} name={name} size="lg" className="profile-card-avatar" />

      <div className="profile-card-info">
        {/* 제목 오른쪽에 출생연도·성별 뱃지 */}
        <div className="profile-card-name-row">
          <h1 className="profile-card-name">{name}님의 서재</h1>
          {(me.birthyear || gender) && (
            <ul className="profile-card-badges">
              {me.birthyear && <li className="badge">{me.birthyear}년생</li>}
              {gender && <li className="badge">{gender}</li>}
            </ul>
          )}
        </div>
        {/* 이메일 · 가입일 한 줄 */}
        <p className="profile-card-meta">
          <span className="profile-card-email">{me.email}</span>
          {joinedAt && <span className="profile-card-joined">가입 {joinedAt}</span>}
        </p>
      </div>

      {/* 카드 오른쪽: "내 정보 수정 | 로그아웃"
          로그아웃을 누르면 같은 자리가 "로그아웃할까요? 예 | 아니요"로 바뀜 */}
      <div className="profile-card-actions">
        {confirmingLogout ? (
          <span className="profile-card-confirm" role="status">
            <span className="profile-card-confirm-text">로그아웃할까요?</span>
            <button type="button" className="btn profile-card-text-btn" onClick={handleLogout} disabled={loggingOut}>
              {loggingOut ? '로그아웃 중...' : '예'}
            </button>
            <span className="profile-card-divider" aria-hidden="true">
              |
            </span>
            <button
              type="button"
              className="btn profile-card-text-btn"
              onClick={() => setConfirmingLogout(false)}
              disabled={loggingOut}
            >
              아니요
            </button>
          </span>
        ) : (
          <>
            {error && <span className="profile-card-message">{error}</span>}
            <button type="button" className="btn profile-card-text-btn" onClick={onEdit} aria-haspopup="dialog">
              내 정보 수정
            </button>
            <span className="profile-card-divider" aria-hidden="true">
              |
            </span>
            <button type="button" className="btn profile-card-text-btn" onClick={askLogout}>
              로그아웃
            </button>
          </>
        )}
      </div>
    </section>
  );
}

export default ProfileCard;
