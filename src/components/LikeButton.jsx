import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { getLikeCount, isLiked, likeBook, unlikeBook } from '../api/likes.js';
import './LikeButton.css';

// 도서 상세의 좋아요 버튼: 하트 + 개수
function LikeButton({ bookId }) {
  const { me } = useAuth();
  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(0);
  const [pending, setPending] = useState(false);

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
    if (!me) {
      alert('로그인이 필요해요. 오른쪽 위 "구글 로그인"을 눌러 주세요.');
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
    <button
      type="button"
      className={`like-button${liked ? ' like-button-on' : ''}`}
      onClick={handleClick}
      disabled={pending}
      aria-pressed={liked}
      aria-label={liked ? '좋아요 취소' : '좋아요'}
    >
      <span aria-hidden="true">{liked ? '♥' : '♡'}</span>
      {count}
    </button>
  );
}

export default LikeButton;