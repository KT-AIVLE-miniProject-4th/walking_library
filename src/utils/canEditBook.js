// 이 도서를 수정·삭제할 수 있는지 (백엔드 BookService.checkOwner와 같은 규칙)
// - 로그인 안 했으면 불가
// - 작성자가 없는 도서(샘플 데이터)는 로그인한 누구나 가능
// - 그 외에는 작성자 본인(book.member.id === me.id)만 가능
export function canEditBook(me, book) {
  if (!me || !book) return false;
  if (!book.member) return true;
  return book.member.id === me.id;
}
