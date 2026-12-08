// 백엔드 GlobalExceptionHandler가 보내는 에러 JSON을 읽어 Error로 바꾼다.
// 백엔드 에러 모양: { status: 404, message: "도서를 찾을 수 없습니다. id=999" }
//                  { status: 400, message: "입력값을 확인해 주세요.", errors: { title: "제목은 필수입니다." } }
export async function toError(res) {
  const data = await res.json().catch(() => null); // 본문이 JSON이 아니면 null

  // 검증 실패(400)면 필드별 메시지를 이어 붙여 보여 줌
  const fieldMessages = data?.errors ? Object.values(data.errors).join(' / ') : '';
  const message = fieldMessages || data?.message || `서버 오류 (${res.status})`;

  const error = new Error(message);
  error.status = res.status; // 화면에서 404·403 등을 구분하고 싶을 때 err.status 사용
  return error;
}