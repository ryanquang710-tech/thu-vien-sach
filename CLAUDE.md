@AGENTS.md

# Web Thư Viện Sách

Web Next.js chạy nội bộ, kho 888 cuốn. Hướng dẫn cho người dùng nằm ở `HUONG-DAN-BAO-TRI.md`; đổi cách dùng hay đổi chỗ sửa thì cập nhật cả file đó.

## Giao tiếp

- Trả lời bằng tiếng Việt, gọi người dùng là "anh", xưng "em".
- Chỉ commit hoặc push khi anh yêu cầu.

## Quy tắc dữ liệu

- `db/thu-vien.db` là kho sách thật và có thông tin cá nhân của người đăng ký thẻ. `/db/` không lên git, nên mất là mất hẳn: sao lưu trước khi ghi vào file này (mục 5 của `HUONG-DAN-BAO-TRI.md`).
- `db/noi-dung.db` (khoảng 690 MB) chứa nội dung sách, tách riêng khỏi kho. Thiếu file này web vẫn phải chạy, chỉ không có phần đọc.
- File ebook gốc trong `F:\EBOOK` và `F:\Thư viện Calibre` chỉ được đọc, không sửa, không xoá.
- Không phá khoá DRM.
- Không đưa `db/noi-dung.db` lên máy chủ công khai (sách còn bản quyền). Trang `/sach/them` chưa có đăng nhập, phải thêm trước khi đưa web lên internet.

## Quy tắc giao diện

- Đọc sách nằm **trong trang từng cuốn**, là mục cạnh Tóm tắt (`src/app/sach/[id]/BookTabs.tsx`). Anh đã yêu cầu không có thẻ "Đọc sách" ngoài menu và không có trang đọc sách riêng.
- Id đoạn văn phải duy nhất theo sách + chương + đoạn (`blockId` trong `src/lib/text.ts`), vì Next giữ trang cũ ẩn trong DOM.
- Kết nối tới `noi-dung.db` giữ `timeout: 5000`, nếu không web báo "database is locked" khi đang nạp sách.

## Kiểm tra sau khi sửa code

`npx tsc --noEmit`, `npm run lint`, `npm run build`, rồi xem trên http://localhost:3000. Cổng 3000 thường là web anh đang chạy sẵn: dùng luôn, đừng tắt.

## Quy trình nạp nội dung sách

Nhận `.epub` (tốt nhất), `.mobi`, `.azw`, `.prc` (ba loại sau cần Calibre). Không nhận PDF, file DRM, bản scan. `id` là phần cuối địa chỉ `/sach/<id>`; sách phải có trong kho trước.

```powershell
# Một cuốn (thay bản cũ nếu có)
node scripts/import-noi-dung.mjs "F:\EBOOK\ten-file.epub" id-sach
# Cả danh mục (bỏ qua cuốn đã có)
node scripts/import-noi-dung.mjs "F:\EBOOK\Da phan loai\Thu vien sach.html"
# Theo danh sách [{ "id": "...", "files": ["file chính", "file dự phòng"] }]
node scripts/import-noi-dung.mjs db/ghep-file.json
# Gỡ nội dung một cuốn
node scripts/import-noi-dung.mjs --go id-sach
```

- Nạp xong thì khởi động lại web; dùng `npm start` thì phải build lại.
- Dựng lại `noi-dung.db` từ đầu: nạp danh mục, rồi `db/ghep-file.json`, rồi `db/ghep-file-2.json`. Cuốn nạp lẻ không có trong ba nguồn này (vd `hieu-ve-trai-tim`), phải nạp lại riêng.
- Nguồn tìm file: `F:\EBOOK\Da phan loai`, `F:\EBOOK\Ebook prc`, `F:\Thư viện Calibre`.
- Khi ghép hàng loạt: so tên bỏ dấu **và** tác giả, soát tay sách nhiều tập hoặc trùng tên. Từng ghép nhầm *Chuyện Làng Nho* (Ngô Kính Tử) với *Chuyện làng Nhô* (Phạm Ngọc Tiến).
- Kiểm tra DRM của MOBI/PRC: số 2 byte ở vị trí 12 của record 0, bằng 0 là không khoá.

## Tồn tại chưa xử lý (23/12/2026)

807/888 cuốn đã có nội dung, còn thiếu 81. Đã tìm trong cả ba nguồn trên, đừng tìm lại trừ khi anh có file mới. Lấy danh sách hiện tại bằng cách so `books.id` (`thu-vien.db`) với `chapters.book_id` (`noi-dung.db`).

- **34 cuốn chỉ có bản DRM**, cần bản không khoá: Dubrovxki, Mặt Trời Thi Ca Nga, Thơ Và Truyện Thơ, Buratino, Bài Học Của Lịch Sử, Bí Mật Của Hạnh Phúc, Bàn Về Đạo Nho, Chống Đuy-rinh, Djinn, Dragon Strike, Danh Tướng Việt Nam 1–3, Dịch Cân Kinh Thực Hành, Hécnani, Nàng Lika, Truyện ngắn Ivan Bunin, Kotler Bàn Về Tiếp Thị, Quan Thanh Tra, Ramayana, Tư Duy Lại Tương Lai, Truyện Ngắn Maxim Gorky, Truyện Ngắn Roald Dahl, các tuyển tập Raymond Carver, Oscar Wilde, Lỗ Tấn, Hồ Xuân Hương, Nam Cao, Thế Lữ, Vật Lý Vui, Vụ Bí Ẩn Con Ma Xanh, Xứ Đàng Trong Năm 1621, Về Kinh Bắc, Việt Sử Giai Thoại Tập 7.
- **5 cuốn file hỏng** (phần đầu toàn byte 0), không có bản khác: How to Read a Person Like a Book, Kiều Loan, Chiến Lược Đại Dương Xanh, Con Gái Viên Đại Úy, Đèn Lồng Đỏ Treo Cao.
- **1 cuốn hầu như không có chữ**, có thể là bản scan: Illusions – Ảo Ảnh.
- **15 cuốn không tìm thấy file**: Épghênhi Ônhêghin, Alexandr Puskin – Tiểu sử và tác phẩm, Bùi Giáng – Một số bài viết, Chuyện Làng Nho, Chạy Án 1, Hàn Mặc Tử – Thơ và đời, Franklin và Winston, Chế Độ Dân Chủ, Nhà Đầu Tư Thông Minh (bài giới thiệu), Đoạn Hồng Linh Nhạn Ký, Ông Tướng Tình Báo Và Hai Bà Vợ, tuyển tập truyện ngắn của Hemingway, Nguyễn Thị Minh Ngọc, Phan Hồn Nhiên, Tại Sao Phương Tây Vượt Trội.
- **26 cuốn còn lại là sách giấy**, chưa có ebook dùng được (vd Đi Tìm Lẽ Sống, Cà Phê Cùng Tony, Trên Đường Băng).

Chờ anh xác nhận:

- *Đại Đức Kinh* có thể là *Đạo Đức Kinh*. Thư viện Calibre có bản Nguyễn Hiến Lê, chưa nạp vì không chắc cùng bản.
- *Cổ Học Trung Hoa* đang dùng file *Cổ Học Tinh Hoa* (trùng tác giả, có vẻ tên trong kho gõ nhầm).

Chất lượng nội dung:

- 6 cặp sách dùng chung một file nên nội dung giống nhau: Dòng Đời 1/2, Người Mohican 1/2, Ông Già Khốttabít 1/2, Phong Thần Diễn Nghĩa và phần Hồi 51–100, hai bản Romeo Và Juliet, hai bản Vụ Bí Ẩn Con Nhện Bạc.
- Một số cuốn có tên chương vụn hoặc dính dấu chấm mục lục (vd Marketing Căn Bản); file PRC cũ có thể còn lỗi chính tả. *Kama Sutra* gần như chỉ có ảnh. Chưa đọc kiểm từng cuốn.
