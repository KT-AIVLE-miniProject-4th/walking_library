import './SortToggle.css';

// 목록 정렬 토글: 인기순 / 등록순 / 가나다순
export const SORT_OPTIONS = [
  { label: '등록순', value: 'latest' },
  { label: '인기순', value: 'likes' },
  { label: '가나다순', value: 'title' },
];

function SortToggle({ value, onChange }) {
  return (
    <div className="sort-toggle" role="group" aria-label="정렬">
      {SORT_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`sort-toggle-btn${value === option.value ? ' is-active' : ''}`}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export default SortToggle;
