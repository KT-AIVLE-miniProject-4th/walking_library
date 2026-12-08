import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { GOOGLE_LOGIN_URL, logout } from '../api/auth.js';
import { deleteMe, getMyBooks, getMyLikes } from '../api/members.js';
import BookCard from '../components/BookCard.jsx';
import EditProfileModal from '../components/EditProfileModal.jsx';
import { GENDERS } from '../constants/genders.js';
import { formatDate } from '../utils/formatDate.js';
import './MyPage.css';

// 탭 목록 : 내가 쓴 책 /  좋아요한 책 (빈 목록일 때 문구와 이동 버튼 포함)
const TABS = [
  {
    key: 'books',
    label: '내가 쓴 책',
    emptyText: '아직 쓴 책이 없어요.',
    emptyButton: '첫 책 쓰러 가기',
    emptyLink: '/books/new',
  },
  {
    key: 'likes',
    label: '좋아요한 책',
    emptyText: '아직 좋아요한 책이 없어요.',
    emptyButton: '책 구경하러 가기',
    emptyLink: '/#book-list',
  },
];

// 성별 값 →  프로필 뱃지 글자. 선택 안 함('')·밝히지 않음(NONE)이면 빈 문자열 → 뱃지 숨김
const genderLabel = (value) =>
  value === 'NONE' ? '' : (GENDERS.find((g) => g.value === value && value !== '')?.label ?? '');

function MyPage() {
  const { me, setMe, loading } = useAuth();
  const navigate = useNavigate();
  const [myBooks, setMyBooks] = useState([]);
  const [myLikes, setMyLikes] = useState([]);
  const [editing, setEditing] = useState(false); //  "내 정보 수정" 모달 열림 여부
  const [accountConfirm, setAccountConfirm] = useState(null); // 하단 확인 단계: null | 'logout' | 'withdraw'
  const [accountBusy, setAccountBusy] = useState(false); // 로그아웃·탈퇴 요청 중
  const [accountError, setAccountError] = useState({ type: null, text: '' }); // 어느 버튼 옆에 띄울지 type으로 구분
  const [tab, setTab] = useState('books'); // 현재 탭: 'books' | 'likes' 

  // 로그인 정보가 오면 내 책·좋아요한 책 불러오기
  useEffect(() => {
    if (!me) return;
    getMyBooks().then(setMyBooks).catch(() => setMyBooks([]));
    getMyLikes().then(setMyLikes).catch(() => setMyLikes([]));
  }, [me]);

  // 로그아웃: 세션 삭제 후 첫 화면으로 (헤더의 로그아웃과 같은 동작)
  const handleLogout = async () => {
    setAccountBusy(true);
    try {
      await logout();
      setMe(null);
      navigate('/');
    } catch (err) {
      setAccountError({ type: 'logout', text: err.message });
      setAccountConfirm(null);
      setAccountBusy(false);
    }
  };

  const handleWithdraw = async () => {
    setAccountBusy(true);
    try {
      await deleteMe();
      setMe(null);
      navigate('/');
    } catch (err) {
      setAccountError({ type: 'withdraw', text: `탈퇴 실패: ${err.message}` });
      setAccountConfirm(null);
      setAccountBusy(false);
    }
  };

  // 하단 버튼 클릭: 바로 실행하지 않고 확인 단계로
  const askAccount = (type) => {
    setAccountError({ type: null, text: '' });
    setAccountConfirm(type);
  };

  if (loading) return <p className="empty-state">불러오는 중...</p>;

  if (!me) {
    return (
      <div className="empty-state">
        <p>마이페이지는 로그인 후 이용할 수 있어요.</p>
        <button type="button" className="btn btn-primary" onClick={() => (window.location.href = GOOGLE_LOGIN_URL)}>
          구글 로그인
        </button>
      </div>
    );
  }

  const name = me.username || '회원';
  const initial = name.trim().charAt(0).toUpperCase();
  const joinedAt = formatDate(me.createdAt); // 백엔드가 가입일을 주지 않으면 빈 문자열 → 뱃지 숨김
  const gender = genderLabel(me.gender);
  const currentTab = TABS.find((t) => t.key === tab);
  const tabBooks = tab === 'books' ? myBooks : myLikes; // 지금 탭에 보여줄 책

  return (
    <div className="mypage">
      {/* ===== 프로필 카드 ("○○님의 서재"가 페이지 제목 역할) ===== */}
      <section className="mypage-profile" aria-label="내 프로필">
        <div className="mypage-avatar" aria-hidden="true">
          {initial}
        </div>

        <div className="mypage-profile-info">
          {/* 제목 오른쪽에 출생연도·성별 뱃지 */}
          <div className="mypage-name-row">
            <h1 className="mypage-name">{name}님의 서재</h1>
            {(me.birthyear || gender) && (
              <ul className="mypage-badges">
                {me.birthyear && <li className="badge">{me.birthyear}년생</li>}
                {gender && <li className="badge">{gender}</li>}
              </ul>
            )}
          </div>
          {/* 이메일 · 가입일 한 줄 */}
          <p className="mypage-meta">
            <span className="mypage-email">{me.email}</span>
            {joinedAt && <span className="mypage-joined">가입 {joinedAt}</span>}
          </p>
        </div>

        {/* 카드 오른쪽: "내 정보 수정 | 로그아웃"
            로그아웃을 누르면 같은 자리가 "로그아웃할까요? 예 | 아니요"로 바뀜
            (쓴 책·좋아요 숫자는 아래 탭 옆 개수로 대신함) */}
        <div className="mypage-profile-actions">
          {accountConfirm === 'logout' ? (
            <span className="mypage-inline-confirm" role="status">
              <span className="mypage-confirm-text">로그아웃할까요?</span>
              <button type="button" className="btn mypage-text-btn" onClick={handleLogout} disabled={accountBusy}>
                {accountBusy ? '로그아웃 중...' : '예'}
              </button>
              <span className="mypage-divider" aria-hidden="true">
                |
              </span>
              <button
                type="button"
                className="btn mypage-text-btn"
                onClick={() => setAccountConfirm(null)}
                disabled={accountBusy}
              >
                아니요
              </button>
            </span>
          ) : (
            <>
              {accountError.type === 'logout' && <span className="mypage-message">{accountError.text}</span>}
              <button type="button" className="btn mypage-text-btn" onClick={() => setEditing(true)} aria-haspopup="dialog">
                내 정보 수정
              </button>
              <span className="mypage-divider" aria-hidden="true">
                |
              </span>
              <button type="button" className="btn mypage-text-btn" onClick={() => askAccount('logout')}>
                로그아웃
              </button>
            </>
          )}
        </div>
      </section>

      {/* ===== 내 정보 수정 모달 ("내 정보 수정" 버튼으로 열기) ===== */}
      <EditProfileModal open={editing} onClose={() => setEditing(false)} />

      {/* ===== 내가 쓴 책 / 좋아요한 책 탭 ===== */}
      <section className="mypage-section">
        <div className="mypage-tabs" role="tablist" aria-label="내 서재">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              id={`mypage-tab-${t.key}`}
              aria-selected={tab === t.key}
              aria-controls="mypage-tabpanel"
              className={`mypage-tab${tab === t.key ? ' is-active' : ''}`}
              onClick={() => setTab(t.key)}
            >
              {t.label}
              <span className="mypage-tab-count">{t.key === 'books' ? myBooks.length : myLikes.length}</span>
            </button>
          ))}
        </div>

        <div id="mypage-tabpanel" className="mypage-tabpanel" role="tabpanel" aria-labelledby={`mypage-tab-${tab}`}>
          {tabBooks.length === 0 ? (
            // 빈 목록: 다음에 할 일로 바로 가는 버튼
            <div className="empty-state">
              <p>{currentTab.emptyText}</p>
              <Link to={currentTab.emptyLink} className="btn btn-primary">
                {currentTab.emptyButton}
              </Link>
            </div>
          ) : (
            <div className="book-grid">
              {tabBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 하단: 회원 탈퇴 */}
      {accountConfirm !== 'withdraw' && (
        <div className="mypage-account-actions">
          {/* 오류 문구는 버튼 왼쪽에 (버튼이 항상 오른쪽 끝에 오도록) */}
          {accountError.type === 'withdraw' && <span className="mypage-message">{accountError.text}</span>}
          <button type="button" className="btn btn-danger" onClick={() => askAccount('withdraw')}>
            회원 탈퇴
          </button>
        </div>
      )}

      {/* 회원 탈퇴 확인 단계: 되돌릴 수 없으므로 빨간 띠로 경고 */}
      {accountConfirm === 'withdraw' && (
        <div className="mypage-actions mypage-confirm mypage-confirm-danger" role="alert">
          <span className="mypage-confirm-text">정말 탈퇴할까요? 내가 쓴 책과 좋아요가 모두 삭제돼요.</span>
          <button type="button" className="btn btn-danger" onClick={handleWithdraw} disabled={accountBusy}>
            {accountBusy ? '탈퇴 중...' : '네, 탈퇴'}
          </button>
          <button type="button" className="btn" onClick={() => setAccountConfirm(null)} disabled={accountBusy}>
            아니요
          </button>
        </div>
      )}
    </div>
  );
}

export default MyPage;