import { useRef, useState } from 'react';
import Avatar from './Avatar.jsx';
import { resizeImage } from '../utils/resizeImage.js';
import './ProfilePhotoPicker.css';

// 프로필 사진 고르기: 구글 사진 / 내 사진 올리기 / 사진 없음(필명 첫 글자)
// value: 지금 고른 사진 주소(없으면 null) / onChange(새 주소 또는 null)
// googleImageUrl: 구글 계정 사진 (없으면 선택지 숨김) / name: 첫 글자 아바타에 쓸 필명
function ProfilePhotoPicker({ value, onChange, googleImageUrl, name }) {
  const fileRef = useRef(null);
  const [uploaded, setUploaded] = useState(
    // 이미 올린 내 사진이 있으면 선택지로 유지
    value && value !== googleImageUrl ? value : null,
  );
  const [error, setError] = useState('');

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // 같은 파일을 다시 골라도 동작하게
    if (!file) return;
    setError('');
    try {
      const dataUrl = await resizeImage(file);
      setUploaded(dataUrl);
      onChange(dataUrl);
    } catch (err) {
      setError(err.message);
    }
  };

  // 선택지: [사진 주소, 이름]
  const options = [
    googleImageUrl && { key: 'google', src: googleImageUrl, label: '구글 사진' },
    uploaded && { key: 'upload', src: uploaded, label: '내 사진' },
    { key: 'none', src: null, label: '첫 글자' },
  ].filter(Boolean);

  return (
    <div className="photo-picker">
      <Avatar src={value} name={name} size="xl" className="photo-picker-preview" />

      <div className="photo-picker-options" role="radiogroup" aria-label="프로필 사진 선택">
        {options.map((option) => (
          <button
            key={option.key}
            type="button"
            role="radio"
            aria-checked={value === option.src}
            className={`photo-picker-option${value === option.src ? ' photo-picker-option-on' : ''}`}
            onClick={() => onChange(option.src)}
          >
            <Avatar src={option.src} name={name} size="md" />
            <span>{option.label}</span>
          </button>
        ))}

        {/* 내 사진 올리기: 숨긴 파일 input을 버튼으로 열기 */}
        <button type="button" className="photo-picker-option" onClick={() => fileRef.current?.click()}>
          <span className="photo-picker-upload" aria-hidden="true">
            +
          </span>
          <span>{uploaded ? '다른 사진' : '사진 올리기'}</span>
        </button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleFile} />
      </div>

      {error && <p className="photo-picker-error">{error}</p>}
    </div>
  );
}

export default ProfilePhotoPicker;
