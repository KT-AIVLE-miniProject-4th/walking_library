import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import HeartIcon from './HeartIcon.jsx';
import './HeroCarousel.css';

const SLIDE_DURATION = 6500;
const RANK_NAMES = ['GOLD', 'SILVER', 'BRONZE'];

function FeaturedCover({ book, rank }) {
  const [failedSrc, setFailedSrc] = useState(null);
  return (
    <div className="featured-cover" aria-hidden="true">
      {book.coverImageUrl && failedSrc !== book.coverImageUrl ? (
        <img src={book.coverImageUrl} alt="" onError={() => setFailedSrc(book.coverImageUrl)} />
      ) : (
        <div className="featured-cover-fallback">
          <span className="featured-cover-edition">CHAEKIM · EDITION {String(rank).padStart(2, '0')}</span>
          <span className="featured-cover-rule" />
          <span className="featured-cover-title">{book.title}</span>
          <span className="featured-cover-author">{book.author}</span>
          <span className="featured-cover-seal">責</span>
        </div>
      )}
    </div>
  );
}

export default function HeroCarousel({ popularBooks, likeCounts, onCreateClick, loginOpen }) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [visible, setVisible] = useState(true);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [cycle, setCycle] = useState(0);
  const heroRef = useRef(null);
  const featured = popularBooks.slice(0, 3);
  const total = featured.length + 1;
  const active = index < total ? index : 0;
  const running = playing && visible && pageVisible && !loginOpen && total > 1;

  useEffect(() => {
    if (index >= total) setIndex(0);
  }, [index, total]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex((active + 1) % total), SLIDE_DURATION);
    return () => window.clearTimeout(timer);
  }, [active, total, running, cycle]);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    const hero = heroRef.current;
    if (hero) observer.observe(hero);
    const handleVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const goTo = (next) => {
    setIndex((next + total) % total);
    setCycle((previous) => previous + 1);
  };

  const handleKeys = (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      goTo(active + (event.key === 'ArrowRight' ? 1 : -1));
    }
  };

  return (
    <section className="hero hero-carousel" ref={heroRef} aria-label="책임 및 오늘의 인기 도서" aria-roledescription="캐러셀">
      <div className="hero-carousel-slides" aria-live={running ? 'off' : 'polite'}>
        <div className={`hero-slide hero-intro${active === 0 ? ' is-active' : ''}`} aria-hidden={active !== 0} inert={active !== 0}>
          <div className="hero-content" onFocusCapture={() => setPlaying(false)}>
            <h1 className="hero-title">책임</h1>
            <p className="hero-text">누구나 작가가 되어 글을 쓰고, 이야기에 어울리는 표지를 만드는 곳</p>
            <Link to="/books/new" className="hero-create-btn" onClick={onCreateClick}>
              <span aria-hidden="true">✎</span>
              나만의 이야기 쓰기
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
        {featured.map((book, i) => {
          const rank = i + 1;
          const count = likeCounts[book.id];
          const rankText = String(rank).padStart(2, '0');
          return (
            <div key={book.id} className={`hero-slide hero-featured hero-rank-${rank}${active === rank ? ' is-active' : ''}`} aria-hidden={active !== rank} inert={active !== rank}>
              <div className="featured-inner" onFocusCapture={() => setPlaying(false)}>
                <div className="featured-info">
                  <div className="featured-eyebrow"><span /> 오늘의 도서 <span className="featured-eyebrow-en">TODAY'S TOP 3</span></div>
                  <div className="featured-rank-label"><span className="featured-rank-number">{rankText}</span><span className="featured-rank-caption">POPULAR BOOK<br />{RANK_NAMES[i]} SELECTION</span></div>
                  <p className="featured-genre">{book.genre || '도서'}</p>
                  <h2 className="featured-title">{book.title}</h2>
                  <p className="featured-author">{book.author} <span>지음</span></p>
                  <p className="featured-description">{book.content?.trim() || '이 책에 담긴 이야기를 만나보세요.'}</p>
                  <div className="featured-actions">
                    <Link className="featured-link" to={`/books/${book.id}`}>도서 자세히 보기 <span aria-hidden="true">↗</span></Link>
                    {count !== undefined && <span className="featured-likes" aria-label={`좋아요 ${count}개`}><HeartIcon /> {Number(count).toLocaleString('ko-KR')}</span>}
                  </div>
                </div>
                <div className="featured-art">
                  <span className="featured-art-number" aria-hidden="true">{rankText}</span>
                  <div className="featured-art-frame" aria-hidden="true" />
                  <FeaturedCover book={book} rank={rank} />
                  <div className="featured-art-caption"><span /> CHAEKIM BOOK SELECTION <span /></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="hero-carousel-bottom">
        {total > 1 && (
          <div className="hero-carousel-controls" role="group" aria-label="슬라이드 조작" onKeyDown={handleKeys}>
            <span className="hero-slide-counter" aria-hidden="true">{String(active + 1).padStart(2, '0')} <span>/</span> {String(total).padStart(2, '0')}</span>
            <div className="hero-slide-bars">
              {Array.from({ length: total }, (_, i) => (
                <button key={i} type="button" className={`hero-slide-bar${active === i ? ' is-current' : ''}`} aria-label={i === 0 ? '책임 메인 화면' : `인기 ${i}위 ${featured[i - 1].title}`} aria-current={active === i ? 'true' : undefined} onClick={() => goTo(i)}><span /></button>
              ))}
            </div>
            <button type="button" className="hero-play-button" aria-label={playing ? '자동 슬라이드 일시정지' : '자동 슬라이드 재생'} title={playing ? '일시정지' : '재생'} onClick={() => setPlaying((previous) => !previous)}>
              {playing ? <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5v10M13 5v10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg> : <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 9 6-9 6z" fill="currentColor" /></svg>}
            </button>
          </div>
        )}
        <a href="#book-list" className="hero-scroll">도서 보기 ↓</a>
      </div>
    </section>
  );
}
