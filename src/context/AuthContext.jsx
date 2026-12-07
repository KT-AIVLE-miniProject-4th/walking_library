import { createContext, useContext, useEffect, useState } from 'react';
import { getMe } from '../api/auth.js';

// 로그인한 회원 정보를 앱 전체에서 쓰기 위한 Context
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [me, setMe] = useState(null); // 로그인 안 했으면 null
  const [loading, setLoading] = useState(true);

  // 앱 시작 시(구글 로그인 후 돌아왔을 때 포함) 로그인 상태 확인
  useEffect(() => {
    getMe()
      .then(setMe)
      .catch(() => setMe(null))
      .finally(() => setLoading(false));
  }, []);

  return <AuthContext.Provider value={{ me, setMe, loading }}>{children}</AuthContext.Provider>;
}

// 사용법: const { me, setMe } = useAuth();
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}