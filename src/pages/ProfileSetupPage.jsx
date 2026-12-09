import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { GOOGLE_LOGIN_URL } from '../api/auth.js';
import { setupProfile } from '../api/members.js';
import ProfilePhotoPicker from '../components/ProfilePhotoPicker.jsx';
import { PEN_NAME_MAX, usePenNameCheck, validatePenName } from '../hooks/usePenNameCheck.js';
import './ProfileSetupPage.css';

// 프로필 만들기: 구글 로그인 후 처음 한 번 (필명 + 프로필 사진)
// 프로필을 아직 안 만든 회원은 Layout이 어느 페이지에서든 이곳으로 보냄
function ProfileSetupPage() {
  const { me, loading } = useAuth();

  if (loading) return <p className="empty-state">불러오는 중...</p>;

  if (!me) {
    return (
      <div className="empty-state">
        <p>프로필을 만들려면 먼저 로그인해 주세요.</p>
        <button type="button" className="btn btn-primary" onClick={() => (window.location.href = GOOGLE_LOGIN_URL)}>
          구글 로그인
        </button>
      </div>
    );
  }

  // 이미 만든 회원은 첫 화면으로 (수정은 마이페이지에서)
  if (me.profileCompleted !== false) return <Navigate to="/" replace />;

  // 로그인 정보가 온 뒤에 폼을 만들어야 처음 값(구글 사진·기존 이름)이 채워짐
  return <ProfileSetupForm me={me} />;
}

function ProfileSetupForm({ me }) {
  const { setMe } = useAuth();
  const navigate = useNavigate();
  const [penName, setPenName] = useState(me.username ?? '');
  const [photo, setPhoto] = useState(me.profileImageUrl ?? me.googleImageUrl ?? null);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');
  const [submitted, setSubmitted] = useState(false); // 시작하기를 한 번 눌렀으면 형식 오류도 보여줌

  // 기존 회원의 지금 이름은 중복 검사에서 "내 것"으로 봄
  const check = usePenNameCheck(penName, me.username);
  const blocked = check.status === 'checking' || check.status === 'taken';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (validatePenName(penName) || blocked) return;
    setSaving(true);
    setServerError('');
    try {
      const updated = await setupProfile({ username: penName.trim(), profileImageUrl: photo });
      setMe(updated);
      navigate('/', { replace: true });
    } catch (err) {
      setServerError(err.message); // 409: 이미 사용 중인 필명입니다.
      setSaving(false);
    }
  };

  // 입력칸 아래 안내: 오류(빨강) / 사용 가능·확인 중 / 기본 설명
  const showError = check.status === 'taken' || (check.status === 'invalid' && submitted);
  const showCheck = showError || (check.message && check.status !== 'invalid');
  const hintClass = showError ? ' profile-setup-hint-error' : check.status === 'available' ? ' profile-setup-hint-ok' : '';

  return (
    <section className="profile-setup">
      <div className="profile-setup-heading">
        <span className="profile-setup-eyebrow">WELCOME, WRITER</span>
        <h1>작가 프로필 만들기</h1>
        <p>책에 남을 당신의 이름과 얼굴을 정해 주세요.</p>
      </div>

      <form className="profile-setup-form" onSubmit={handleSubmit} noValidate>
        <ProfilePhotoPicker
          value={photo}
          onChange={setPhoto}
          googleImageUrl={me.googleImageUrl}
          name={penName || me.username}
        />

        <label className="profile-setup-field">
          <span className="profile-setup-label">
            필명 <span className="required" aria-label="필수">*</span>
          </span>
          <input
            value={penName}
            onChange={(e) => {
              setPenName(e.target.value);
              setServerError('');
            }}
            maxLength={PEN_NAME_MAX}
            placeholder="독자에게 보여질 작가 이름"
            aria-invalid={showError}
            autoFocus
          />
          <span className={`profile-setup-hint${hintClass}`} aria-live="polite">
            {showCheck
              ? check.message
              : '책을 등록하면 저자 이름으로 자동으로 들어가요. 마이페이지에서 언제든 바꿀 수 있어요.'}
          </span>
        </label>

        {serverError && <p className="profile-setup-hint profile-setup-hint-error">{serverError}</p>}

        <button type="submit" className="btn btn-primary profile-setup-submit" disabled={saving || blocked}>
          {saving ? '저장 중...' : '시작하기'}
        </button>
      </form>
    </section>
  );
}

export default ProfileSetupPage;
