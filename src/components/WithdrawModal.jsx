import { useEffect, useRef } from 'react';
import './WithdrawModal.css';

// 회원 탈퇴 확인 팝업 (마이페이지에서 사용)
// open: 열림 여부 / onClose: 닫기 요청 (아니요·Esc·바깥 클릭)
// onConfirm: "탈퇴하기" 클릭 / withdrawing: 탈퇴 요청 중이면 버튼 잠금
function WithdrawModal({ open, onClose, onConfirm, withdrawing }) {
  const dialogRef = useRef(null);

  // open 값에 맞춰 모달 열고 닫기 (showModal: 뒤 화면 클릭 막힘 + Esc로 닫힘)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // 요청 중에는 닫히지 않게 (Esc 포함)
  const handleCancel = (e) => {
    if (withdrawing) e.preventDefault();
  };

  // 모달 바깥(어두운 배경) 클릭 시 닫기
  const handleDialogClick = (e) => {
    if (e.target === dialogRef.current && !withdrawing) onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="withdraw-modal"
      aria-labelledby="withdraw-modal-title"
      aria-describedby="withdraw-modal-warning"
      onClose={onClose}
      onCancel={handleCancel}
      onClick={handleDialogClick}
    >
      <div className="withdraw-modal-body">
        <h2 id="withdraw-modal-title" className="withdraw-modal-title">
          정말 탈퇴하시겠습니까?
        </h2>

        {/* 되돌릴 수 없다는 경고 */}
        <div id="withdraw-modal-warning" className="withdraw-modal-warning" role="alert">
          <p className="withdraw-modal-warning-title">⚠ 탈퇴하시면 다음 정보가 모두 삭제됩니다.</p>
          <ul className="withdraw-modal-list">
            <li>회원 정보 (닉네임, 출생연도, 성별)</li>
            <li>내가 쓴 책</li>
            <li>내가 누른 좋아요</li>
          </ul>
          <p className="withdraw-modal-warning-note">삭제된 정보는 다시 복구할 수 없습니다.</p>
        </div>

        <div className="withdraw-modal-actions">
          <button type="button" className="btn" onClick={onClose} disabled={withdrawing}>
            아니요
          </button>
          <button
            type="button"
            className="btn withdraw-modal-confirm"
            onClick={onConfirm}
            disabled={withdrawing}
          >
            {withdrawing ? '탈퇴 중...' : '탈퇴하기'}
          </button>
        </div>
      </div>
    </dialog>
  );
}

export default WithdrawModal;
