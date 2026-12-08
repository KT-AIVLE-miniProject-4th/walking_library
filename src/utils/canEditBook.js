export function canEditBook(me, book) {
    if(!me || !book) return false;

    return book.member == null || book.member.id === me.id;
}