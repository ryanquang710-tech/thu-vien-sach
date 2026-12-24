// Chuẩn hoá chữ để tìm kiếm không phân biệt dấu, hoa/thường:
// "Nhà Giả Kim" -> "nha gia kim", nên gõ "nha gia kim" vẫn tìm ra.
export function normalizeText(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

// Mã của một đoạn trong trang đọc sách, để mở lại đúng chỗ đang đọc dở
export const blockId = (bookId: string, chapter: number, block: number) => `${bookId}-${chapter}-${block}`;
