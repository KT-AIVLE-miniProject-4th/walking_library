import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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

// 성별 값 → 화면에 보일 글자 (선택 안 했으면 빈 문자열)
const genderLabel = (value) => GENDERS.find((g) => g.value === value && value !== '')?.label ?? '';

function MyPage() {
  const { me, setMe, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', birthyear: '', gender: '' });
  const [myBooks, setMyBooks] = useState([]);
  const [myLikes, setMyLikes] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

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
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.username.trim()) {
      setMessage('닉네임을 입력해 주세요.');
      return;
    }
    setSaving(true);
    setMessage('');
    try {
      const patch = { username: form.username.trim() };
      if (form.birthyear !== '') patch.birthyear = Number(form.birthyear);
      if (form.gender !== '') patch.gender = form.gender;
      const updated = await updateMe(patch);
      setMe(updated); // 헤더 이름도 바로 바뀜
      setMessage('저장했어요.');
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  };

  // 로그아웃: 세션 삭제 후 첫 화면으로 (헤더의 로그아웃과 같은 동작)
  const handleLogout = async () => {
    try {
      await logout();
      setMe(null);
      navigate('/');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleWithdraw = async () => {
    if (!window.confirm('정말 탈퇴할까요? 내가 쓴 책과 좋아요가 모두 삭제돼요.')) return;
    try {
      await deleteMe();
      setMe(null);
      navigate('/');
    } catch (err) {
      alert(`탈퇴 실패: ${err.message}`);
    }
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
          <p className="mypage-email">{me.email}</p>
          {joinedAt && <p className="mypage-joined">가입 {joinedAt}</p>}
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
      </section>

      <form className="mypage-form" onSubmit={handleSubmit}>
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
        <div className="mypage-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? '저장 중...' : '저장'}
          </button>
          {message && <span className="mypage-message">{message}</span>}
        </div>
      </form>

      <section className="mypage-section">
        <h2 className="mypage-subtitle">내가 쓴 책 ({myBooks.length})</h2>
        {myBooks.length === 0 ? (
          <p className="empty-state">아직 쓴 책이 없어요.</p>
        ) : (
          <div className="book-grid">
            {myBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </section>

      <section className="mypage-section">
        <h2 className="mypage-subtitle">좋아요한 책 ({myLikes.length})</h2>
        {myLikes.length === 0 ? (
          <p className="empty-state">아직 좋아요한 책이 없어요.</p>
        ) : (
          <div className="book-grid">
            {myLikes.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </section>

      {/* 하단 계정 버튼: 로그아웃 + 회원 탈퇴 */}
      <div className="mypage-account-actions">
        <button type="button" className="btn" onClick={handleLogout}>
          로그아웃
        </button>
        <button type="button" className="btn btn-danger" onClick={handleWithdraw}>
          회원 탈퇴
        </button>
      </div>
    </div>
  );
}

export default MyPage;