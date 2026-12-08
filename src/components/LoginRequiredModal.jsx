import { useEffect, useRef } from 'react';
import { GOOGLE_LOGIN_URL } from '../api/auth.js';
import './LoginRequiredModal.css';

// "로그인이 필요합니다" 확인 팝업 (브라우저 기본 alert/confirm 대신 사용)
// open: 열림 여부 / onClose: 닫기 요청 (아니요·Esc·바깥 클릭)
// message: 무엇을 하려면 로그인이 필요한지 (예: '좋아요 기능을 사용하기 위해서는')
function LoginRequiredModal({ open, onClose, message }) {
  const dialogRef = useRef(null);

  // open 값에 맞춰 모달 열고 닫기 (showModal: 뒤 화면 클릭 막힘 + Esc로 닫힘)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // 모달 바깥(어두운 배경) 클릭 시 닫기
  const handleDialogClick = (e) => {
    if (e.target === dialogRef.current) onClose();
  };

  // 예: 구글 로그인 화면으로 이동 (헤더의 구글 로그인 버튼과 같은 주소)
  const handleLogin = () => {
    window.location.href = GOOGLE_LOGIN_URL;
  };

  return (
    <dialog
      ref={dialogRef}
      className="login-modal"
      aria-labelledby="login-modal-title"
      onClose={onClose}
      onClick={handleDialogClick}
    >
      <div className="login-modal-body">
        <h2 id="login-modal-title" className="login-modal-title">
          로그인이 필요합니다
        </h2>
        <p className="login-modal-text">
          {message} 로그인이 필요합니다.
          <br />
          로그인 하시겠습니까?
        </p>
        <div className="login-modal-actions">
          <button type="button" className="btn btn-primary" onClick={handleLogin}>
            예
          </button>
          <button type="button" className="btn" onClick={onClose}>
            아니요
          </button>
        </div>
      </div>
    </dialog>
  );
}

export default LoginRequiredModal;
