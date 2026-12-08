
import { Link } from 'react-router-dom';
import { formatDate } from '../utils/formatDate.js';
import HeartIcon from './HeartIcon.jsx';
import './BookCard.css';

// 도서 목록 카드: 기본은 AI 표지, hover/focus 시 간단한 도서 정보 표시
// likeCount: 좋아요 수 (아직 못 불러왔으면 undefined → 표시 안 함)
function BookCard({ book, likeCount }) {
  const summary = (book.content || '').trim();

  return (
    <Link
      to={`/books/${book.id}`}
      className="book-card"
      aria-label={`${book.title} 상세 보기`}
    >
      <div className="book-card-cover">
        {book.coverImageUrl ? (
          <img
            src={book.coverImageUrl}
            alt={`${book.title} 표지`}
            loading="lazy"
          />
        ) : (
          <div className="book-card-placeholder">
            {book.title}
          </div>
        )}

        {/* 마우스를 올렸을 때 표지 위에 나타나는 정보 */}
        <div className="book-card-overlay" aria-hidden="true">
          <span className="book-card-overlay-genre">
            {book.genre || '도서'}
          </span>

          <h3 className="book-card-overlay-title">
            {book.title}
          </h3>

          <p className="book-card-overlay-author">
            {book.author}
          </p>

          <span className="book-card-overlay-rule" />

          <p className="book-card-overlay-summary">
            {summary || '이 도서의 자세한 이야기를 확인해 보세요.'}
          </p>

          <span className="book-card-overlay-cta">
            도서 자세히 보기 <span aria-hidden="true">→</span>
          </span>
        </div>
      </div>

      {/* 기존 카드 하단 정보 유지 */}
      <div className="book-card-body">
        <div className="book-card-row">
          <h3 className="book-card-title">{book.title}</h3>
          <span className="book-card-genre">{book.genre}</span>
        </div>

        {/* 등록 날짜 오른쪽(장르 바로 밑)에 좋아요 수 */}
        <div className="book-card-row">
          <p className="book-card-meta">
            {book.author} · {formatDate(book.createdAt)} 등록
          </p>
          {likeCount !== undefined && (
            <span className="book-card-likes" aria-label={`좋아요 ${likeCount}개`}>
              <HeartIcon className="book-card-likes-icon" />
              {likeCount}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

export default BookCard;
