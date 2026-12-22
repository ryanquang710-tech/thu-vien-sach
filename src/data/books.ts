// Khuôn mẫu của một cuốn sách
export type Book = {
  id: string;        // dùng làm đường dẫn: /sach/nha-gia-kim
  title: string;
  author: string;
  category: string;
  year: number;
  cover: string;     // ảnh đặt trong thư mục public/covers/
  description: string;
};

export const books: Book[] = [
  {
    id: "nha-gia-kim",
    title: "Nhà Giả Kim",
    author: "Paulo Coelho",
    category: "Tiểu thuyết",
    year: 1988,
    cover: "/covers/nha-gia-kim.jpg",
    description: "Hành trình theo đuổi ước mơ của chàng chăn cừu Santiago.",
  },
  {
    id: "11-phut",
    title: "11 Phút",
    author: "Paulo Coelho",
    category: "VH nước ngoài",
    year: 2003,
    cover: "/covers/11-phut.jpg",
    description: "Tiểu thuyết của nhà văn Brazil Paulo Coelho, xoay quanh hành trình tự nhận thức về tình yêu và tình dục của cô gái trẻ Maria",
  },
  {
    id: "7-nam-bong-toi",
    title: "7 Năm Bóng Tối",
    author: "Jeong You Jeong",
    category: "VH nước ngoài",
    year: 2011,
    cover: "/covers/7 Năm Bóng Tối.jpg",
    description: "Tiểu thuyết trinh thám tâm lý tội phạm nổi tiếng của nhà văn Hàn Quốc Jeong You Jeong ",
  },
  {
    id: "1984",
    title: "1984",
    author: "George Orwell",
    category: "Văn học kinh điển thế giới",
    year: 1949,
    cover: "/covers/1984 - George Orwell.jpg",
    description: "Đây là cuốn sách hoàn chỉnh thứ chín và cũng là cuốn cuối cùng của Orwell, khám phá cuộc sống dưới một chế độ toàn trị cực đoan.",
  },


];

// Hàm tìm một cuốn theo id
export function getBook(id: string) {
  return books.find((b) => b.id === id);
}