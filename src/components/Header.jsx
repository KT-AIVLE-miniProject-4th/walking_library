import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { GOOGLE_LOGIN_URL } from '../api/auth.js';
import logoIcon from '../assets/책임 아이콘.png';
import Avatar from './Avatar.jsx';
import './Header.css';

function Header() {
  const { pathname } = useLocation();
  const headerRef = useRef(null);
  const [overHero, setOverHero] = useState(false);
  const { me, loading } = useAuth();

  // 구글 로그인: 백엔드 주소로 페이지 이동 (fetch 아님)
  const handleLogin = () => {
    window.location.href = GOOGLE_LOGIN_URL;
  };

  useEffect(() => {
    if (pathname !== '/') return;

    const update = () => {
      const hero = document.querySelector('.hero');
      const headerHeight = headerRef.current?.offsetHeight ?? 0;
      setOverHero(Boolean(hero) && hero.getBoundingClientRect().bottom > headerHeight);
    };

    const frame = requestAnimationFrame(update);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [pathname]);

  const handleBrandClick = () => {
    if (pathname === '/') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const transparent = pathname === '/' && overHero;

  return (
    <header ref={headerRef} className={`header${transparent ? ' header-transparent' : ''}`}>
      <div className="header-inner">
        <Link to="/" className="header-brand" onClick={handleBrandClick}>
          <span className="header-logo">
            <img src={logoIcon} alt="" className="header-logo-icon" />
            책임
          </span>
          <span className="header-subtitle">
            ; 당신의 이야기를 책으로, 책임.
          </span>
        </Link>
        <nav className="header-nav">
          {/* data-text: hover 시 굵어져도 폭이 안 바뀌게 쓰는 값 (Header.css .header-link::after) */}
          <Link to={{ pathname: '/', hash: '#book-list' }} className="header-link" data-text="도서 목록">
            도서 목록
          </Link>
          {!loading && me && (
            <NavLink to="/books/new" className="btn btn-primary">
              새 도서 등록
            </NavLink>
          )}
          {/* 로그인 상태 확인 중에는 버튼을 숨겨 깜빡임 방지 */}
          {!loading && !me && (
            <button type="button" className="btn btn-primary" onClick={handleLogin}>
              구글 로그인
            </button>
          )}
          {/* 로그아웃 버튼은 마이페이지 하단으로 옮김 */}
          {!loading && me && (
            // 프로필 사진 + 필명 (필명은 프로필 만들기 전이면 '회원')
            <NavLink to="/mypage" className="header-profile">
              <Avatar src={me.profileImageUrl} name={me.username || '회원'} size="sm" />
              <span className="header-link" data-text={`${me.username || '회원'} 님`}>
                {me.username || '회원'} 님
              </span>
            </NavLink>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;