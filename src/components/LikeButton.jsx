import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { getLikeCount, isLiked, likeBook, unlikeBook } from '../api/likes.js';
import LoginRequiredModal from './LoginRequiredModal.jsx';
import HeartIcon from './HeartIcon.jsx';
import './LikeButton.css';

// 도서 상세의 좋아요 버튼: 하트 + 개수
function LikeButton({ bookId }) {
  const { me } = useAuth();
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);
  const [pending, setPending] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false); // 로그인 필요 팝업

  // 개수는 누구나, 내가 눌렀는지는 로그인했을 때만 확인
  useEffect(() => {
    getLikeCount(bookId).then(setCount).catch(() => setCount(0));
    if (me) {
      isLiked(bookId).then(setLiked).catch(() => setLiked(false));
    } else {
      setLiked(false);
    }
  }, [bookId, me]);

  const handleClick = async () => {
    // 비로그인: 브라우저 alert 대신 로그인 안내 팝업
    if (!me) {
      setLoginOpen(true);
      return;
    }
    setPending(true);
    try {
      if (liked) {
        await unlikeBook(bookId);
      } else {
        await likeBook(bookId);
      }
      setLiked(!liked);
      setCount(await getLikeCount(bookId)); // 서버 값으로 다시 맞춤
    } catch (err) {
      alert(err.message);
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className={`like-button${liked ? ' like-button-on' : ''}`}
        onClick={handleClick}
        disabled={pending}
        aria-pressed={liked}
        aria-label={liked ? '좋아요 취소' : '좋아요'}
      >
        {/* 눌림/안 눌림 모두 같은 SVG라 크기가 같음 (채우기만 다름) */}
        <HeartIcon filled={liked} className="like-button-icon" />
        {count}
      </button>
      <LoginRequiredModal
        open={loginOpen}
        onClose={() => setLoginOpen(false)}
        message="좋아요 기능을 사용하기 위해서는"
      />
    </>
  );
}

export default LikeButton;
