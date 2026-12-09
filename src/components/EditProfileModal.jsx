import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { updateMe } from '../api/members.js';
import { GENDERS } from '../constants/genders.js';
import ProfilePhotoPicker from './ProfilePhotoPicker.jsx';
import { PEN_NAME_MAX, usePenNameCheck, validatePenName } from '../hooks/usePenNameCheck.js';
import './EditProfileModal.css';

// "내 정보 수정" 모달 (마이페이지에서 사용)
// open: 열림 여부 / onClose: 닫아 달라는 요청 (취소·Esc·바깥 클릭·저장 완료)
// 버튼 줄·확인 띠 모양(.mypage-actions, .mypage-confirm 등)은 MyPage.css 것을 같이 씀
function EditProfileModal({ open, onClose }) {
  const { me, setMe } = useAuth();
  const dialogRef = useRef(null);
  const [form, setForm] = useState({ username: '', birthyear: '', gender: '' });
  const [photo, setPhoto] = useState(null); // 프로필 사진 (없으면 필명 첫 글자)
  const [pickerKey, setPickerKey] = useState(0); // 열 때마다 사진 고르기를 새로 만듦 (올렸던 사진 초기화)
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [confirming, setConfirming] = useState(false); // 저장 전 "이렇게 저장할까요?" 단계

  // open 값에 맞춰 모달 열고 닫기 (showModal: 뒤 화면 클릭 막힘 + Esc로 닫힘)
  // 열 때마다 폼을 현재 회원 정보로 채움 → 저장 안 하고 닫은 입력값은 버려짐
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setForm({
        username: me?.username ?? '',
        birthyear: me?.birthyear ?? '',
        gender: me?.gender ?? '',
      });
      setPhoto(me?.profileImageUrl ?? null);
      setPickerKey((k) => k + 1);
      setMessage('');
      setConfirming(false);
      dialog.showModal();
    }
    if (!open && dialog.open) dialog.close();
  }, [open, me]);

  // 필명 중복 검사 (내 지금 필명 그대로면 검사 안 함)
  const check = usePenNameCheck(form.username, me?.username);
  const nameBlocked = check.status === 'checking' || check.status === 'taken';

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setConfirming(false); // 값을 다시 고치면 확인 단계 취소
  };

  // 모달 바깥(어두운 배경) 클릭 시 닫기
  const handleDialogClick = (e) => {
    if (e.target === dialogRef.current && !saving) onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nameError = validatePenName(form.username);
    if (nameError) {
      setMessage(nameError);
      return;
    }
    if (nameBlocked) {
      setMessage(check.status === 'taken' ? check.message : '필명을 확인하는 중이에요.');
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
      if (photo !== (me?.profileImageUrl ?? null)) patch.profileImageUrl = photo; // 바뀐 경우만
      const updated = await updateMe(patch);
      setMe(updated); // 헤더 이름·프로필 카드도 바로 바뀜
      onClose(); // 저장하면 모달 닫기 (카드가 바로 바뀌므로 완료 문구는 따로 안 띄움)
    } catch (err) {
      setMessage(err.message);
      setConfirming(false); // 실패하면 다시 고칠 수 있게 처음 버튼으로
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="profile-modal"
      aria-labelledby="profile-modal-title"
      onClose={onClose}
      onClick={handleDialogClick}
    >
      <form className="profile-modal-form" onSubmit={handleSubmit}>
        <h2 id="profile-modal-title" className="profile-modal-title">
          내 정보 수정
        </h2>
        <ProfilePhotoPicker
          key={pickerKey}
          value={photo}
          onChange={(value) => {
            setPhoto(value);
            setConfirming(false); // 사진을 다시 고르면 확인 단계 취소
          }}
          googleImageUrl={me?.googleImageUrl}
          name={form.username || me?.username}
        />
        <label className="profile-modal-field">
          필명
          <input name="username" value={form.username} onChange={handleChange} maxLength={PEN_NAME_MAX} />
          {/* 중복 확인 결과, 없으면 기본 안내 */}
          <span
            className={`profile-modal-hint${check.status === 'taken' ? ' profile-modal-hint-error' : ''}`}
            aria-live="polite"
          >
            {check.status === 'taken' || check.status === 'checking' || (check.status === 'available' && check.message)
              ? check.message
              : '필명을 바꾸면 내가 쓴 모든 책의 저자 이름도 함께 바뀌어요.'}
          </span>
        </label>
        <label className="profile-modal-field">
          출생연도
          <input name="birthyear" type="number" min="1900" max="2026" value={form.birthyear} onChange={handleChange} />
        </label>
        <label className="profile-modal-field">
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
            <button type="button" className="btn" onClick={onClose}>
              취소
            </button>
            {/* 오류 메시지 (필명 형식·중복, 서버 오류) */}
            {message && <span className="mypage-message">{message}</span>}
          </div>
        )}
      </form>
    </dialog>
  );
}

export default EditProfileModal;
