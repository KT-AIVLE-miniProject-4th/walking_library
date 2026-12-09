import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import './Layout.css';
import ScrollToTop from './ScrollToTop.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const PROFILE_SETUP_PATH = '/profile/setup';

function Layout() {
  const { me } = useAuth();
  const { pathname } = useLocation();

  // 프로필(필명·사진)을 아직 안 만든 회원은 어느 페이지에서든 프로필 만들기로
  // (백엔드가 profileCompleted를 아직 안 주면 undefined → 보내지 않음)
  const needsProfile = me?.profileCompleted === false && pathname !== PROFILE_SETUP_PATH;

  return (
    <div className="layout">
      <ScrollToTop />
      <Header />
      <main className="layout-main">
        {needsProfile ? <Navigate to={PROFILE_SETUP_PATH} replace /> : <Outlet />}
      </main>
      <Footer />
    </div>
  );
}

export default Layout;
