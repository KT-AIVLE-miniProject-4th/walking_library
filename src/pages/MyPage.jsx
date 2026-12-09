import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { GOOGLE_LOGIN_URL } from '../api/auth.js';
import { deleteMe, getMyBooks, getMyLikes } from '../api/members.js';
import ProfileCard from '../components/ProfileCard.jsx';
import EditProfileModal from '../components/EditProfileModal.jsx';
import MyBookTabs from '../components/MyBookTabs.jsx';
import WithdrawModal from '../components/WithdrawModal.jsx';
import './MyPage.css';

// onWithdrawn: 탈퇴 후 App의 도서 목록을 서버에서 다시 받는 함수 (내가 쓴 책이 함께 삭제되므로)
function MyPage({ onWithdrawn }) {
  const { me, setMe, loading } = useAuth();
  const navigate = useNavigate();
  const [myBooks, setMyBooks] = useState([]);
  const [myLikes, setMyLikes] = useState([]);
  const [editing, setEditing] = useState(false); // "내 정보 수정" 모달 열림 여부
  const [confirmingWithdraw, setConfirmingWithdraw] = useState(false); // 탈퇴 확인 팝업 열림 여부
  const [withdrawing, setWithdrawing] = useState(false); // 탈퇴 요청 중
  const [withdrawError, setWithdrawError] = useState('');

  // 로그인 정보가 오면 내 책·좋아요한 책 불러오기
  useEffect(() => {
    if (!me) return;
    getMyBooks().then(setMyBooks).catch(() => setMyBooks([]));
    getMyLikes().then(setMyLikes).catch(() => setMyLikes([]));
  }, [me]);

  const handleWithdraw = async () => {
    setWithdrawing(true);
    try {
      await deleteMe();
      await onWithdrawn?.(); // 삭제된 내 책이 목록에서 바로 빠지도록 (실패해도 탈퇴는 완료)
      setMe(null);
      navigate('/');
    } catch (err) {
      setWithdrawError(`탈퇴 실패: ${err.message}`);
      setConfirmingWithdraw(false);
      setWithdrawing(false);
    }
  };

  // 회원 탈퇴 버튼 클릭: 바로 실행하지 않고 확인 단계로
  const askWithdraw = () => {
    setWithdrawError('');
    setConfirmingWithdraw(true);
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

  return (
    <div className="mypage">
      {/* ===== 프로필 카드 (이름·뱃지·이메일, 내 정보 수정 | 로그아웃) ===== */}
      <ProfileCard onEdit={() => setEditing(true)} />

      {/* ===== 내 정보 수정 모달 ("내 정보 수정" 버튼으로 열기) ===== */}
      <EditProfileModal open={editing} onClose={() => setEditing(false)} />

      {/* ===== 내가 쓴 책 / 좋아요한 책 탭 ===== */}
      <MyBookTabs myBooks={myBooks} myLikes={myLikes} />

      {/* 하단: 회원 탈퇴 */}
      <div className="mypage-account-actions">
        {/* 오류 문구는 버튼 왼쪽에 (버튼이 항상 오른쪽 끝에 오도록) */}
        {withdrawError && <span className="mypage-message">{withdrawError}</span>}
        <button type="button" className="btn btn-danger" onClick={askWithdraw}>
          회원 탈퇴
        </button>
      </div>

      {/* 회원 탈퇴 확인 팝업: 되돌릴 수 없으므로 경고 후 한 번 더 확인 */}
      <WithdrawModal
        open={confirmingWithdraw}
        onClose={() => setConfirmingWithdraw(false)}
        onConfirm={handleWithdraw}
        withdrawing={withdrawing}
      />
    </div>
  );
}

export default MyPage;
