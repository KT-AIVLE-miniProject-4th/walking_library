# 프로젝트 규칙

- KT AIVLE 4차 미니프로젝트 (3반 11조)로 만든 프론트. **5차 미니프로젝트부터 Spring Boot 백엔드(walking_library_backend)와 연동**한다.
- 5차 범위: 도서 CRUD 백엔드 연동 + 팀 추가 기능(구글 로그인, 회원/마이페이지, 좋아요, 인기 도서). 이 범위의 작업은 진행해도 된다.
- 팀 저장소: <https://github.com/KT-AIVLE-miniProject-4th/walking_library> (main 브랜치)
- 스택: React 19 + Vite, JavaScript, react-router-dom, fetch(axios 금지), 순수 CSS + CSS 변수
- 백엔드: Spring Boot (<http://localhost:8080>), API는 /api 접두사. json-server는 더 이상 쓰지 않는다
- 로그인은 구글 OAuth2 + 세션 쿠키: 모든 fetch에 credentials: 'include'. 로그인 상태는 src/context/AuthContext.jsx의 useAuth()로만 읽는다
- 요청한 일차 범위 밖의 기능은 미리 구현하지 않는다 (5차 범위는 위 참고)
- 서버 주소는 src/api/config.js의 API_URL / BACKEND_URL만 사용한다 (fetch는 src/api/ 폴더 안에서만)
- 성별 값은 백엔드와 같은 MALE / FEMALE / NONE
- 도서 필드: id, title, author, genre, content, coverImageUrl, createdAt, updatedAt (장르 목록은 src/constants/genres.js만 사용)
- 상태 업데이트는 불변성 패턴: 추가 [...arr, x] / 수정 map / 삭제 filter
- OpenAI API Key는 코드·파일·localStorage에 절대 저장하지 않고, 화면의 password input으로만 받는다
- 색상·간격·글자 크기는 index.css CSS 변수만 사용한다
- 주석과 설명은 한국어. 작업이 끝나면 바뀐 파일과 각 파일의 역할을 짧게 설명한다
- 커밋 메시지는 한국어, "feat: ..." / "fix: ..." / "docs: ..." 형식. push 전에는 항상 git pull --rebase
