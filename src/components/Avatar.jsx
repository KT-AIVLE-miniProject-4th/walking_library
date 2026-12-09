import './Avatar.css';

// 프로필 사진: 사진이 있으면 사진, 없으면 필명 첫 글자 (초록 원)
// src: 사진 주소(data URL·https) / name: 필명 / size: 'sm'(헤더) | 'md' | 'lg'(프로필 카드·만들기)
function Avatar({ src, name, size = 'md', className = '' }) {
  const initial = (name || '').trim().charAt(0).toUpperCase() || '?';
  return (
    <span className={`avatar avatar-${size} ${className}`} aria-hidden="true">
      {src ? <img src={src} alt="" referrerPolicy="no-referrer" /> : initial}
    </span>
  );
}

export default Avatar;
