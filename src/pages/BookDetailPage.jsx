import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { getBook, deleteBook } from '../api/books.js';
import { formatDate } from '../utils/formatDate.js';
import LikeButton from '../components/LikeButton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { canEditBook } from '../utils/canEditBook.js';
import './BookDetailPage.css';

import AuthorBooksModal from '../components/AuthorBooksModal.jsx';

function BookDetailPage({ onBookDeleted }) {
  const { id } = useParams();
  const navigate = useNavigate();

  // 추가: 로그인 정보
  const { me, loading: authLoading } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deleting, setDeleting] = useState(false);
  // 추가
  const [authorModalOpen, setAuthorModalOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError(null);
    getBook(id)
      .then(setBook)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  // 추가: 수정 및 삭제 권한 확인
  const editable = !authLoading && canEditBook(me, book);

  const handleDelete = async () => {
    // 추가: 삭제 권한 확인
    if (!editable) return;

    if (!window.confirm(`"${book.title}"을(를) 삭제할까요?`)) return;

    setDeleting(true);

    try {
      await deleteBook(book.id);
      onBookDeleted(book.id);
      navigate('/');
    } catch (err) {
      alert(`삭제 실패: ${err.message}`);
      setDeleting(false);
    }
  };

  if (loading) {
    return <p className="empty-state">불러오는 중...</p>;
  }

  if (error) {
    return (
      <div className="empty-state">
        <p>도서를 불러오지 못했어요: {error}</p>
        <Link to="/#book-list" className="btn">
          목록으로 돌아가기
        </Link>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="empty-state">
        <p>도서를 찾을 수 없어요.</p>
        <Link to="/#book-list" className="btn">
          목록으로 돌아가기
        </Link>
      </div>
    );
  }

  return (
    <article className="book-detail">
      <div className="book-detail-cover">
        {book.coverImageUrl ? (
          <img src={book.coverImageUrl} alt={`${book.title} 표지`} />
        ) : (
          <div className="book-detail-placeholder">{book.title}</div>
        )}
      </div>

      <div className="book-detail-info">
        <span className="badge">{book.genre}</span>
        <h1 className="book-detail-title">{book.title}</h1>
        <button
            type="button"
            className="book-detail-author author-link"
            onClick={() => setAuthorModalOpen(true)}
            aria-haspopup="dialog"
        >
          {book.author}
          <span aria-hidden="true"> ↗</span>
        </button>

        <dl className="book-detail-dates">
          <dt>작성일</dt>
          <dd>{formatDate(book.createdAt)}</dd>
          <dt>수정일</dt>
          <dd>{formatDate(book.updatedAt)}</dd>
        </dl>

        <p className="book-detail-content">{book.content}</p>

      <div className="book-detail-actions">
        <LikeButton bookId={book.id} />

        {editable && (
          <>
            <Link to={`/books/${book.id}/edit`} className="btn">
              수정
            </Link>

            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? '삭제 중...' : '삭제'}
            </button>
          </>
        )}
      </div>

        <Link to="/#book-list" className="book-detail-back">
          ← 목록으로
        </Link>
      </div>
      {/* 저자별 작품 목록 모달 */}
      <AuthorBooksModal
          open={authorModalOpen}
          onClose={() => setAuthorModalOpen(false)}
          author={book.author}
          memberId={book.member?.id}
          currentBookId={book.id}
      />
    </article>
  );
}

export default BookDetailPage;