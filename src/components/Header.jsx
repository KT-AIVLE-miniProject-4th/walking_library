import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { GOOGLE_LOGIN_URL, logout } from '../api/auth.js';
import logoIcon from '../assets/책임 아이콘.png';
import './Header.css';

function Header() {
  const { pathname } = useLocation();
  const headerRef = useRef(null);
  const [overHero, setOverHero] = useState(false);
  const { me, setMe, loading } = useAuth();
  const navigate = useNavigate();

  // 구글 로그인: 백엔드 주소로 페이지 이동 (fetch 아님)
  const handleLogin = () => {
    window.location.href = GOOGLE_LOGIN_URL;
  };

  const handleLogout = async () => {
    try {
      await logout();
      setMe(null);
      navigate('/');
    } catch (err) {
      alert(err.message);
    }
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
          <Link to={{ pathname: '/', hash: '#book-list' }} className="header-link">
            도서 목록
          </Link>
          {/* 로그인한 사람만 도서 등록 가능 */}
          {!loading && me && (
            <NavLink to="/books/new" className="btn btn-primary">
              새 도서 등록
            </NavLink>
          )}
          {/* 로그인 상태 확인 중에는 버튼을 숨겨 깜빡임 방지 */}
          {!loading && !me && (
            <button type="button" className="btn" onClick={handleLogin}>
              구글 로그인
            </button>
          )}
          {!loading && me && (
            <>
              <NavLink to="/mypage" className="header-link">
                {me.username}님
              </NavLink>
              <button type="button" className="header-link header-logout" onClick={handleLogout}>
                로그아웃
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default Header;