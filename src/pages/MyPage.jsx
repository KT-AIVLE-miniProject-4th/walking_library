import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { GOOGLE_LOGIN_URL, logout } from '../api/auth.js';
import { deleteMe, getMyBooks, getMyLikes, updateMe } from '../api/members.js';
import BookCard from '../components/BookCard.jsx';
import { formatDate } from '../utils/formatDate.js';
import './MyPage.css';

// 성별 값은 백엔드와 같은 문자열 사용 (팀 합의: MALE / FEMALE / NONE)
const GENDERS = [
  { value: '', label: '선택 안 함' },
  { value: 'MALE', label: '남성' },
  { value: 'FEMALE', label: '여성' },
  { value: 'NONE', label: '밝히지 않음' },
];

// 탭 목록: 내가 쓴 책 / 좋아요한 책 (빈 목록일 때 문구와 이동 버튼 포함)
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
    emptyLink: '/',
  },
];

// 성별 값 → 프로필 뱃지 글자. 선택 안 함('')·밝히지 않음(NONE)이면 빈 문자열 → 뱃지 숨김
const genderLabel = (value) =>
  value === 'NONE' ? '' : (GENDERS.find((g) => g.value === value && value !== '')?.label ?? '');

function MyPage() {
  const { me, setMe, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', birthyear: '', gender: '' });
  const [myBooks, setMyBooks] = useState([]);
  const [myLikes, setMyLikes] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [editing, setEditing] = useState(false); // "내 정보 수정" 모달 열림 여부
  const dialogRef = useRef(null); // 수정 모달(<dialog>)
  const [confirming, setConfirming] = useState(false); // 저장 전 "이렇게 저장할까요?" 단계
  const [accountConfirm, setAccountConfirm] = useState(null); // 하단 확인 단계: null | 'logout' | 'withdraw'
  const [accountBusy, setAccountBusy] = useState(false); // 로그아웃·탈퇴 요청 중
  const [accountError, setAccountError] = useState({ type: null, text: '' }); // 어느 버튼 옆에 띄울지 type으로 구분
  const [tab, setTab] = useState('books'); // 현재 탭: 'books' | 'likes'

  // 폼 입력값을 현재 회원 정보로 채우기
  const resetForm = () => {
    setForm({
      username: me.username ?? '',
      birthyear: me.birthyear ?? '',
      gender: me.gender ?? '',
    });
  };

  // 로그인 정보가 오면 폼 채우고, 내 책·좋아요한 책 불러오기
  useEffect(() => {
    if (!me) return;
    setForm({
      username: me.username ?? '',
      birthyear: me.birthyear ?? '',
      gender: me.gender ?? '',
    });
    getMyBooks().then(setMyBooks).catch(() => setMyBooks([]));
    getMyLikes().then(setMyLikes).catch(() => setMyLikes([]));
  }, [me]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setConfirming(false); // 값을 다시 고치면 확인 단계 취소
  };

  // editing 값에 맞춰 모달 열고 닫기 (showModal: 뒤 화면 클릭 막힘 + Esc로 닫힘)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (editing && !dialog.open) dialog.showModal();
    if (!editing && dialog.open) dialog.close();
  }, [editing]);

  const openEditing = () => {
    setMessage('');
    setEditing(true);
  };

  const closeEditing = () => setEditing(false);

  // 모달이 닫힐 때(취소·Esc·저장 모두): 저장 안 한 입력값은 버림
  const handleDialogClose = () => {
    setEditing(false);
    setConfirming(false);
    resetForm();
  };

  // 모달 바깥(어두운 배경) 클릭 시 닫기
  const handleDialogClick = (e) => {
    if (e.target === dialogRef.current && !saving) closeEditing();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username.trim()) {
      setMessage('닉네임을 입력해 주세요.');
      return;
    }
    // 첫 번째 "저장" 클릭: 모달 안에서 확인 단계로 전환 (window.confirm 대신)
    if (!confirming) {
      setMessage('');
      setConfirming(true);
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const patch = { username: form.username.trim() };
      if (form.birthyear !== '') patch.birthyear = Number(form.birthyear);
      if (form.gender !== '') patch.gender = form.gender;
      const updated = await updateMe(patch);
      setMe(updated); // 헤더 이름·프로필 카드도 바로 바뀜
      setEditing(false); // 저장하면 모달 닫기 (카드가 바로 바뀌므로 완료 문구는 따로 안 띄움)
    } catch (err) {
      setMessage(err.message);
      setConfirming(false); // 실패하면 다시 고칠 수 있게 처음 버튼으로
    } finally {
      setSaving(false);
    }
  };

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

        <dl className="mypage-stats">
          <div className="mypage-stat">
            <dt>쓴 책</dt>
            <dd>{myBooks.length}</dd>
          </div>
          <div className="mypage-stat">
            <dt>좋아요</dt>
            <dd>{myLikes.length}</dd>
          </div>
        </dl>

        {/* 상자 하단 왼쪽: "내 정보 수정 | 로그아웃" — 로그아웃을 누르면 오른쪽에 확인 문구가 이어서 나옴 */}
        <div className="mypage-profile-actions">
          <button type="button" className="btn mypage-text-btn" onClick={openEditing} aria-haspopup="dialog">
            내 정보 수정
          </button>
          <span className="mypage-divider" aria-hidden="true">
            |
          </span>
          <button
            type="button"
            className="btn mypage-text-btn"
            onClick={() => askAccount('logout')}
            aria-expanded={accountConfirm === 'logout'}
          >
            로그아웃
          </button>

          {accountConfirm === 'logout' && (
            <span className="mypage-inline-confirm" role="status">
              <span className="mypage-confirm-text">진짜 로그아웃할까요?</span>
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
          )}

          {accountError.type === 'logout' && <span className="mypage-message">{accountError.text}</span>}
        </div>
      </section>

      {/* ===== 내 정보 수정 모달 ("내 정보 수정" 버튼으로 열기) ===== */}
      <dialog
        ref={dialogRef}
        className="mypage-dialog"
        aria-labelledby="mypage-dialog-title"
        onClose={handleDialogClose}
        onClick={handleDialogClick}
      >
        <form className="mypage-form" onSubmit={handleSubmit}>
          <h2 id="mypage-dialog-title" className="mypage-subtitle">
            내 정보 수정
          </h2>
          <label className="mypage-field">
            닉네임
            <input name="username" value={form.username} onChange={handleChange} maxLength={20} />
          </label>
          <label className="mypage-field">
            출생연도
            <input name="birthyear" type="number" min="1900" max="2026" value={form.birthyear} onChange={handleChange} />
          </label>
          <label className="mypage-field">
            성별
            <select name="gender" value={form.gender} onChange={handleChange}>
              {GENDERS.map((g) => (
                <option key={g.value} value={g.value}>
                  {g.label}
                </option>
              ))}
            </select>
          </label>
          {confirming ? (
            // 확인 단계: 같은 자리에서 한 번 더 묻기
            <div className="mypage-actions mypage-confirm" role="status">
              <span className="mypage-confirm-text">이렇게 저장할까요?</span>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? '저장 중...' : '네, 저장'}
              </button>
              <button type="button" className="btn" onClick={() => setConfirming(false)} disabled={saving}>
                다시 고치기
              </button>
            </div>
          ) : (
            <div className="mypage-actions">
              <button type="submit" className="btn btn-primary">
                저장
              </button>
              <button type="button" className="btn" onClick={closeEditing}>
                취소
              </button>
              {/* 오류 메시지 (닉네임 비었음, 서버 오류) */}
              {message && <span className="mypage-message">{message}</span>}
            </div>
          )}
        </form>
      </dialog>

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

        <div id="mypage-tabpanel" role="tabpanel" aria-labelledby={`mypage-tab-${tab}`}>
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