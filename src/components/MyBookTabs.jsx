import { useState } from 'react';
import { Link } from 'react-router-dom';
import BookCard from './BookCard.jsx';
import './MyBookTabs.css';

// 탭 목록: 내가 쓴 책 / 좋아요한 책 (빈 목록일 때 문구와 이동 버튼 포함)
const TABS = [
  {
    key: 'books',
    label: '내가 쓴 책',
    emptyText: '아직 쓴 책이 없어요.',
    emptyButton: '첫 책 쓰러 가기',
    emptyLink: '/books/new',
  },
  {
    key: 'likes',
    label: '좋아요한 책',
    emptyText: '아직 좋아요한 책이 없어요.',
    emptyButton: '책 구경하러 가기',
    emptyLink: '/#book-list',
  },
];

// 마이페이지의 "내가 쓴 책 / 좋아요한 책" 탭
// myBooks, myLikes: 마이페이지에서 불러온 책 목록 (탭 옆 개수도 여기서 계산)
function MyBookTabs({ myBooks, myLikes }) {
  const [tab, setTab] = useState('books'); // 현재 탭: 'books' | 'likes'

  const listOf = (key) => (key === 'books' ? myBooks : myLikes);
  const currentTab = TABS.find((t) => t.key === tab);
  const tabBooks = listOf(tab); // 지금 탭에 보여줄 책

  return (
    <section className="my-book-tabs">
      <div className="my-book-tabs-list" role="tablist" aria-label="내 서재">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            id={`my-book-tab-${t.key}`}
            aria-selected={tab === t.key}
            aria-controls="my-book-tabpanel"
            className={`my-book-tabs-tab${tab === t.key ? ' is-active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
            <span className="my-book-tabs-count">{listOf(t.key).length}</span>
          </button>
        ))}
      </div>

      <div id="my-book-tabpanel" className="my-book-tabs-panel" role="tabpanel" aria-labelledby={`my-book-tab-${tab}`}>
        {tabBooks.length === 0 ? (
          // 빈 목록: 다음에 할 일로 바로 가는 버튼
          <div className="empty-state">
            <p>{currentTab.emptyText}</p>
            <Link to={currentTab.emptyLink} className="btn btn-primary">
              {currentTab.emptyButton}
            </Link>
          </div>
        ) : (
          <div className="book-grid">
            {tabBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default MyBookTabs;
