import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { getBooks } from '../api/books.js';
import './AuthorBooksModal.css';

// memberId: 저자 회원 id (있으면 이걸로 묶음 → 같은 필명·다른 사람이 섞이지 않음)
function AuthorBooksModal({ open, onClose, author, memberId, currentBookId }) {
    const dialogRef = useRef(null);
    const navigate = useNavigate();

    const [authorBooks, setAuthorBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // 모달 열기 및 닫기
    useEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        if (open && !dialog.open) dialog.showModal();
        if (!open && dialog.open) dialog.close();
    }, [open]);

    // 해당 저자의 도서 목록 조회
    useEffect(() => {
        if (!open) return;

        let cancelled = false;

        setLoading(true);
        setError(null);
        setAuthorBooks([]);

        getBooks()
            .then((books) => {
                if (cancelled) return;

                const filteredBooks = books
                    // 회원과 연결된 책이면 같은 회원(id)의 책만, 옛날 책(회원 없음)은 저자 이름으로
                    .filter((book) =>
                        memberId != null ? book.member?.id === memberId : book.author === author
                    )
                    .sort((a, b) =>
                        (b.createdAt ?? '').localeCompare(a.createdAt ?? '')
                    );

                setAuthorBooks(filteredBooks);
            })
            .catch((err) => {
                if (!cancelled) setError(err.message);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [open, author, memberId]);

    // 모달 바깥 클릭 시 닫기
    const handleDialogClick = (e) => {
        if (e.target === dialogRef.current) {
            onClose();
        }
    };

    // 선택한 도서의 상세 페이지로 이동
    const handleBookClick = (bookId) => {
        onClose();
        navigate(`/books/${bookId}`);
    };

    return (
        <dialog
            ref={dialogRef}
            className="author-modal"
            aria-labelledby="author-modal-title"
            onClose={onClose}
            onClick={handleDialogClick}
        >
            <div className="author-modal-body">

                {/* 모달 헤더 */}
                <div className="author-modal-header">
                    <div>
            <span className="author-modal-label">
              AUTHOR'S LIBRARY
            </span>

                        <h2 id="author-modal-title">
                            {author} 작가의 작품
                        </h2>

                        {!loading && !error && (
                            <p className="author-modal-count">
                                총 {authorBooks.length}개의 이야기가 있어요.
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        className="author-modal-close"
                        onClick={onClose}
                        aria-label="닫기"
                    >
                        ×
                    </button>
                </div>

                {/* 도서 목록 */}
                <div className="author-modal-list">
                    {loading && (
                        <p className="author-modal-status">
                            작품을 불러오는 중...
                        </p>
                    )}

                    {!loading && error && (
                        <p className="author-modal-status">
                            작품을 불러오지 못했어요: {error}
                        </p>
                    )}

                    {!loading && !error && authorBooks.length === 0 && (
                        <p className="author-modal-status">
                            등록된 작품이 없어요.
                        </p>
                    )}

                    {!loading && !error && authorBooks.map((book) => (
                        <button
                            type="button"
                            key={book.id}
                            className={`author-book-item ${
                                book.id === currentBookId ? 'current' : ''
                            }`}
                            onClick={() => handleBookClick(book.id)}
                        >
                            <div className="author-book-cover">
                                {book.coverImageUrl ? (
                                    <img
                                        src={book.coverImageUrl}
                                        alt={`${book.title} 표지`}
                                    />
                                ) : (
                                    <div className="author-book-placeholder">
                                        {book.title}
                                    </div>
                                )}
                            </div>

                            <div className="author-book-info">
                <span className="author-book-genre">
                  {book.genre}
                </span>

                                <h3>{book.title}</h3>

                                {book.id === currentBookId && (
                                    <span className="author-book-current">
                    현재 읽고 있는 작품
                  </span>
                                )}
                            </div>

                            <span className="author-book-arrow" aria-hidden="true">
                ›
              </span>
                        </button>
                    ))}
                </div>

                <div className="author-modal-footer">
                    <button
                        type="button"
                        className="btn"
                        onClick={onClose}
                    >
                        닫기
                    </button>
                </div>
            </div>
        </dialog>
    );
}

export default AuthorBooksModal;