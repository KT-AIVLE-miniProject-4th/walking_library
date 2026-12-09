# 백엔드 작업 요청: 필명·프로필 사진·프로필 만들기

> 이 문서를 walking_library_backend(Spring Boot)에서 작업할 때 그대로 프롬프트로 쓰면 됩니다.
> 프론트(walking_library)는 이 문서의 API 모양에 맞춰 먼저 만들어 둡니다.

## 배경 (왜 바꾸나)

지금은 책을 등록할 때마다 저자 이름을 직접 입력한다. 그래서 같은 사람이 책마다 다른 이름을 쓰거나, 다른 사람이 같은 이름을 쓸 수 있다. 저자별 작품 보기(작가 이름 클릭 → 그 작가의 책 목록)가 정확하지 않다.

바꾸려는 흐름:

1. 구글 로그인 → (처음이면) **프로필 만들기** 화면에서 **필명**과 **프로필 사진**을 정한다.
2. 책을 등록하면 저자는 **입력 없이 자동으로 내 필명**이 된다.
3. 필명은 마이페이지에서 바꿀 수 있고, 바꾸면 **예전에 쓴 책의 저자 이름도 함께 바뀐다** (책은 회원과 연결되어 있고, 보여줄 때 회원의 현재 필명을 쓴다).

## 결정된 사항

- **필명 = 기존 `Member.username`** 을 그대로 쓴다. 새 칼럼을 만들지 않는다.
- 필명은 **회원 전체에서 중복 불가**. 앞뒤 공백 제거 후 **2~20자**.
- 프로필 사진은 문자열 하나(`profileImageUrl`)로 저장한다. 값은 둘 중 하나:
  - 구글 프로필 사진 주소 (`https://...`)
  - 사용자가 고른 사진: 프론트가 256×256 JPEG로 줄여서 보내는 **data URL** (`data:image/jpeg;base64,...`, 보통 30KB 안팎). 책 표지(`coverImageUrl`)를 이미 이렇게 저장하고 있으므로 같은 방식.
  - `null`이면 프론트가 필명 첫 글자 아바타를 보여준다.
- 처음 가입한 회원과 **이미 가입한 기존 회원 모두** 프로필 만들기를 한 번 거친다 (`profileCompleted = false`로 시작).

## 1. Member 엔티티

| 필드 | 타입 | 설명 |
|------|------|------|
| `username` | String, **unique**, nullable | 필명. 처음 가입할 때는 `null`로 둔다 (구글 이름이 다른 회원과 겹쳐 가입이 실패하지 않도록). 프로필 만들기에서 채운다 |
| `profileImageUrl` | **LONGTEXT/CLOB**, nullable | 프로필 사진 (위 설명) |
| `googleImageUrl` | String(500), nullable | 구글 OAuth `picture` 속성. **로그인할 때마다 최신 값으로 갱신** (프론트에서 "구글 사진 쓰기" 선택지로 보여줌) |
| `profileCompleted` | boolean, not null, 기본 `false` | 프로필 만들기를 마쳤는지 |

- 기존 회원 데이터: `profileCompleted = false`. 기존 `username`은 그대로 두되, 다른 회원과 겹치는 값이 있으면 unique 제약을 걸기 전에 정리(예: 뒤에 회원 id 붙이기)해야 한다.
- 가입 처리(OAuth2UserService 등)에서 구글 이름을 `username`에 넣던 부분은 넣지 않도록(또는 null로) 바꾼다. 구글 `picture`는 `googleImageUrl`에 저장한다.

## 2. API

모든 에러는 지금처럼 `{ status, message, errors? }` 형식. 로그인 필요한 API는 비로그인 시 401.

### GET /api/members/me (수정)

응답에 필드 추가:

```json
{
  "id": 1,
  "email": "a@gmail.com",
  "username": "달빛작가",
  "birthyear": 1999,
  "gender": "NONE",
  "createdAt": "2026-12-01T09:00:00",
  "profileImageUrl": "data:image/jpeg;base64,... 또는 https://... 또는 null",
  "googleImageUrl": "https://lh3.googleusercontent.com/... 또는 null",
  "profileCompleted": false
}
```

### GET /api/members/check-username?username=달빛작가 (신규, 로그인 필요)

필명 사용 가능 여부. 앞뒤 공백 제거 후 검사. **내 현재 필명은 사용 가능**으로 본다.

```json
{ "available": true }
```

형식이 틀리면(2~20자 아님) 400 + message.

### PUT /api/members/me/profile (신규, 로그인 필요)

프로필 만들기 완료. 요청:

```json
{ "username": "달빛작가", "profileImageUrl": "data:image/jpeg;base64,... 또는 https://... 또는 null" }
```

- `username` 필수, 2~20자, 중복이면 **409** + `"이미 사용 중인 필명입니다."`
- `profileImageUrl` 검사: `null`이거나, `https://`로 시작하거나, `data:image/`로 시작하고 길이 **300,000자 이하**. 아니면 400.
- 성공하면 `profileCompleted = true`로 저장하고 **200 + GET /members/me와 같은 모양**의 회원 정보 반환.

### PATCH /api/members/me (수정)

지금 받는 `username`, `birthyear`, `gender`에 **`profileImageUrl` 추가**.
- `username`을 바꿀 때 위와 같은 검사 (2~20자, 중복이면 409).
- `profileImageUrl` 검사는 위와 같음. `null`을 보내면 사진 삭제(첫 글자 아바타로).
- 응답은 GET /members/me와 같은 모양.

### 도서 API (수정)

- **POST /api/books**: 요청의 `author`는 **무시**하고, 로그인한 회원을 `member`로 연결한다. (프론트는 호환을 위해 당분간 `author`에 필명을 같이 보낸다.)
- **PATCH /api/books/:id**: `author`는 **무시** (저자는 필명으로만 바뀜).
- **모든 도서 응답(목록·단건·인기순·내 책·좋아요한 책)**:
  - `author` = `member != null ? member.username : 저장된 author` (**보여줄 때 회원의 현재 필명** → 필명을 바꾸면 예전 책도 바뀜). `member`가 없는 옛날 책은 저장된 글자 그대로.
  - `member`는 **공개해도 되는 값만**: `{ "id": 1, "username": "달빛작가", "profileImageUrl": "..." }`. 이메일·출생연도·성별은 도서 응답에 넣지 않는다.

```json
{
  "id": 10,
  "title": "별 헤는 밤",
  "author": "달빛작가",
  "genre": "에세이",
  "content": "...",
  "coverImageUrl": "...",
  "createdAt": "...",
  "updatedAt": "...",
  "member": { "id": 1, "username": "달빛작가", "profileImageUrl": null }
}
```

## 3. 바꾸지 않는 것

- 로그인 성공 후 돌아가는 주소는 그대로. 프론트가 `profileCompleted`를 보고 프로필 만들기 화면으로 보낸다.
- 좋아요·회원 탈퇴 API는 그대로.

## 4. 확인 방법

1. 새 구글 계정으로 로그인 → `GET /api/members/me`의 `username = null`, `profileCompleted = false`, `googleImageUrl`이 채워짐.
2. `GET /api/members/check-username?username=테스트` → `available: true`. 다른 회원 필명으로 → `false`.
3. `PUT /api/members/me/profile` → 200, 이후 `profileCompleted = true`. 다른 회원 필명으로 → 409.
4. `POST /api/books`에 `author: "아무거나"` → 응답 `author`는 내 필명.
5. `PATCH /api/members/me`로 필명 변경 → `GET /api/books`에서 내 예전 책 `author`도 새 필명.
6. 도서 응답의 `member`에 이메일이 없음.
