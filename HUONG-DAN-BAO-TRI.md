# Hướng dẫn bảo trì web Thư Viện Sách

Cách dùng file này: tìm việc cần làm trong bảng ở **mục 2**, mở đúng file, sửa, bấm `Ctrl+S`, rồi xem kết quả ở http://localhost:3000.

Mẹo trong VS Code:
- `Ctrl+P` rồi gõ tên file để mở nhanh.
- `Ctrl+Shift+F` rồi gõ một dòng chữ đang thấy trên web để biết nó nằm ở file nào.
- `Ctrl+Shift+V` khi đang mở file này để xem bản trình bày đẹp.

**Mục lục:** [1. Chạy web](#1-chạy-web) · [2. Muốn đổi gì thì vào đâu](#2-muốn-đổi-gì-thì-vào-đâu) · [3. Quản lý sách](#3-quản-lý-sách) · [4. Thêm thứ mới](#4-thêm-thứ-mới) · [5. Sao lưu](#5-sao-lưu-quan-trọng) · [6. Việc định kỳ](#6-việc-định-kỳ) · [7. Khi gặp lỗi](#7-khi-gặp-lỗi) · [8. Thư mục nào để làm gì](#8-thư-mục-nào-để-làm-gì)

---

## 1. Chạy web

Mở Terminal trong VS Code (menu Terminal > New Terminal), gõ:

| Việc | Lệnh |
|---|---|
| Chạy web để xem và sửa | `npm run dev` |
| Tắt web | bấm `Ctrl+C` trong terminal đó |
| Kiểm tra web có lỗi không | `npm run lint` rồi `npm run build` |
| Chạy bản chính thức (nhanh hơn, sau khi build) | `npm start` |

- Khi chạy `npm run dev`, sửa file rồi lưu là web tự cập nhật.
- Khi chạy `npm start`, sửa file phải `npm run build` rồi `npm start` lại mới thấy.
- Xem trên điện thoại cùng Wi-Fi: dùng địa chỉ ở dòng `Network` mà `npm run dev` in ra. Địa chỉ này có thể đổi khi máy tính vào mạng lại.

---

## 2. Muốn đổi gì thì vào đâu

### Thông tin và chữ

| Muốn đổi | Mở file | Sửa chỗ nào |
|---|---|---|
| Số điện thoại, email, tên chủ thư viện | `src/data/contact.ts` | Sửa một lần, chân trang và trang Liên hệ cùng đổi |
| Nội dung trang Giới thiệu | `src/app/gioi-thieu/page.tsx` | Đoạn mở đầu; 3 bước nằm ở `steps`. Số liệu tự tính |
| Nội dung trang Liên hệ | `src/app/lien-he/page.tsx` | Thêm địa chỉ, giờ mở cửa ở đây |
| Chữ và các ô của form Đăng ký thẻ | `src/app/dang-ky/page.tsx`, `CardForm.tsx` | Quy định kiểm tra (vd số điện thoại 10 số) ở `actions.ts` cùng thư mục |
| Chân trang | `src/components/Footer.tsx` | Mỗi cột là một khối `<div>` |
| Tên web trên tab trình duyệt | `src/app/layout.tsx` | `title`. Các trang con có dòng `metadata` riêng ở đầu file |

### Menu và đầu trang

| Muốn đổi | Mở file | Sửa chỗ nào |
|---|---|---|
| Các mục menu | `src/components/Header.tsx` | Danh sách `navItems` |
| Nút cam bên phải | `src/components/Header.tsx` | Dòng `cta` |
| Banner (chữ, màu) và logo lớn | `src/components/TopBanner.tsx` | Số cuốn, số thể loại và bìa sách tự lấy từ kho |
| Tên thư viện cạnh logo | `TopBanner.tsx`, `Header.tsx`, `Footer.tsx` | Có ở cả ba file, nhớ đổi đủ |
| Biểu tượng trên tab trình duyệt | `src/app/favicon.ico` | Thay bằng file khác cùng tên |

### Trang chủ (`src/app/page.tsx`)

| Muốn đổi | Sửa chỗ nào |
|---|---|
| Các nút tắt dưới ô tìm kiếm | `quickLinks` |
| Các tủ sách chọn lọc | `shelves` |
| Số sách mỗi hàng, số thể loại hiện ra | `BOOKS_PER_ROW`, `CATEGORY_COUNT` |
| Thứ tự các khối | Cắt cả khối (có ghi chú `1.` đến `5.`) dán sang chỗ khác |

Tên thể loại phải viết **đúng từng chữ** như trong kho, vd `Phát triển bản thân - Tâm lý`. Viết sai thì tủ sách đó không hiện.

"Cuốn sách gợi ý hôm nay" tự đổi mỗi ngày, cách chọn nằm ở hàm `getBookOfTheDay` trong `src/lib/books.ts`.

### Kho sách và trang chi tiết

| Muốn đổi | Mở file | Sửa chỗ nào |
|---|---|---|
| Số sách mỗi trang (đang là 24) | `src/app/sach/BookBrowser.tsx` | `PAGE_SIZE` |
| Bố cục trang một cuốn sách | `src/app/sach/[id]/page.tsx` | |
| Cột danh mục bên phải | `src/components/LibrarySidebar.tsx` | |
| Trang Thể loại | `src/app/the-loai/page.tsx` | Kiểu dáng từng thẻ ở `src/components/CategoryCard.tsx` |
| Ô bìa sách, khung màu khi thiếu bìa | `src/components/BookCover.tsx` | |
| Kiểu chữ bài tóm tắt | `src/components/Markdown.tsx` | |
| Hai mục Tóm tắt, Đọc sách trong trang sách | `src/app/sach/[id]/BookTabs.tsx` | |
| Trang đọc: cỡ chữ, màu nền | `src/app/sach/[id]/doc/[chuong]/Reader.tsx` | `SIZES`, `THEMES` |

### Màu và phông chữ

| Muốn đổi | Mở file | Cách làm |
|---|---|---|
| Màu nền, màu chữ chung | `src/app/globals.css` | `background`, `color` trong `body` |
| Phông chữ | `src/app/layout.tsx` | Thay `Be_Vietnam_Pro`. Chọn phông có `vietnamese` |
| Màu cam của cả web | `src/app/globals.css` | Xem ngay dưới đây |

Màu cam dùng ở rất nhiều file, nên đừng sửa từng chỗ. Hãy thêm khối này vào `globals.css`, ngay dưới dòng `@import`, để đổi tất cả một lần (ví dụ sang xanh lá):

```css
@theme {
  --color-orange-50: #f0fdf4;
  --color-orange-100: #dcfce7;
  --color-orange-200: #bbf7d0;
  --color-orange-300: #86efac;
  --color-orange-400: #4ade80;
  --color-orange-500: #16a34a;
  --color-orange-600: #15803d;
  --color-orange-700: #166534;
}
```

Muốn quay lại màu cam thì xoá khối đó.

---

## 3. Quản lý sách

Toàn bộ sách nằm trong một file database: **`db/thu-vien.db`**.
File `src/data/books.ts` chỉ là sách mẫu lúc đầu, **sửa file đó không làm thay đổi kho**.

### Thêm một cuốn

1. Chép ảnh bìa vào `public/covers/`. Đặt tên không dấu, không khoảng trắng, vd `dac-nhan-tam.jpg`.
2. Mở http://localhost:3000/sach/them và điền form. Ô Ảnh bìa ghi `/covers/dac-nhan-tam.jpg` (không có chữ `public`).

Sách thiếu bìa vẫn có trong Kho sách, nhưng không hiện trên trang chủ. Form chưa có ô Tóm tắt, muốn thêm tóm tắt thì làm theo cách sửa sách ở dưới.

### Sửa hoặc xoá một cuốn

Web chưa có trang sửa và xoá, nên dùng phần mềm miễn phí **DB Browser for SQLite** (https://sqlitebrowser.org):

1. Tắt web (`Ctrl+C`) và **sao lưu trước** (mục 5).
2. Mở file `db/thu-vien.db`, vào thẻ **Browse Data**, chọn bảng `books`.
3. Tìm cuốn sách bằng ô lọc dưới chữ `title`.
4. Bấm vào ô cần sửa và nhập lại. Muốn xoá thì chọn dòng đó rồi bấm nút **Delete Record**.
5. Bấm **Write Changes** để lưu, đóng phần mềm, rồi chạy lại web.

| Cột | Ý nghĩa |
|---|---|
| `id` | Phần cuối của địa chỉ trang, vd `/sach/nha-gia-kim`. Không nên sửa |
| `title`, `author`, `category` | Tên sách, tác giả, thể loại (bắt buộc) |
| `year` | Năm xuất bản, có thể để trống |
| `cover` | Đường dẫn bìa, vd `/covers/dac-nhan-tam.jpg` |
| `description` | Mô tả ngắn |
| `summary` | Bài tóm tắt |

**Cách viết bài tóm tắt:** dòng bắt đầu bằng `## ` là tiêu đề, `- ` là gạch đầu dòng, `**chữ**` là chữ đậm.

**Thể loại** không có danh sách riêng: web tự gom từ cột `category`. Gõ tên mới là có thể loại mới. Muốn đổi tên hoặc gộp thể loại, vào thẻ **Execute SQL**, chạy câu dưới đây rồi bấm **Write Changes**:

```sql
UPDATE books SET category = 'Tên mới' WHERE category = 'Tên cũ';
```

Đổi tên thể loại xong, nhớ sửa lại `quickLinks` và `shelves` ở trang chủ nếu có dùng tên cũ.

### Xem người đăng ký thẻ

```powershell
node scripts/xem-dang-ky.mjs
```

### Nạp nhiều sách một lúc

Các lệnh này chạy lại nhiều lần cũng không tạo sách trùng, nhưng cuốn nào anh đã xoá khỏi kho thì sẽ được nạp lại. Sao lưu trước khi chạy, xong thì khởi động lại web.

```powershell
node scripts/import-ebooks.mjs "F:\EBOOK\Da phan loai\Thu vien sach.html"
```

```powershell
node scripts/import-summaries.mjs db/tom-tat-my-book.json --thu
```

Lệnh đầu nạp thêm sách từ danh mục ebook. Lệnh sau gắn tóm tắt cho sách đã có; chữ `--thu` là chạy thử, bỏ đi thì mới ghi thật.

### Nội dung sách (mục Đọc sách)

Nội dung nằm ở file riêng **`db/noi-dung.db`**, tách khỏi kho sách. Mất file này thì nạp lại được từ file ebook. Không có nó, web vẫn chạy, chỉ không có phần đọc.

Nạp nội dung cho **một cuốn đã có trong kho** (chữ cuối là `id` của sách, vd trang `/sach/nha-gia-kim` thì id là `nha-gia-kim`):

```powershell
node scripts/import-noi-dung.mjs "F:\EBOOK\nha-gia-kim.epub" nha-gia-kim
```

Nạp **cả danh mục ebook**, cuốn nào đã có nội dung thì bỏ qua:

```powershell
node scripts/import-noi-dung.mjs "F:\EBOOK\Da phan loai\Thu vien sach.html"
```

**Gỡ** nội dung một cuốn (sách vẫn còn trong kho):

```powershell
node scripts/import-noi-dung.mjs --go nha-gia-kim
```

- Nhận file `.epub`, `.mobi`, `.azw`, `.prc`. Ba loại sau cần cài Calibre. Chưa nhận PDF, và không đọc được file có khoá bản quyền (DRM).
- `db/ghep-file.json` và `db/ghep-file-2.json` ghi cuốn nào lấy từ file ebook nào. Mất `noi-dung.db` thì nạp danh mục ebook ở trên, rồi chạy thêm `node scripts/import-noi-dung.mjs db/ghep-file.json` và `node scripts/import-noi-dung.mjs db/ghep-file-2.json`.
- Nạp hoặc gỡ xong thì khởi động lại web. Đang dùng `npm start` thì build lại.
- Chỗ đang đọc dở, cỡ chữ và màu nền được nhớ riêng trên trình duyệt của từng người.

---

## 4. Thêm thứ mới

### Thêm một trang, ví dụ Nội quy

1. Tạo thư mục `src/app/noi-quy`, trong đó tạo file `page.tsx`. Tên thư mục chính là địa chỉ trang: `/noi-quy`.
2. Dán nội dung sau rồi sửa chữ:

```tsx
import Breadcrumb from "@/components/Breadcrumb";

export const metadata = { title: "Nội quy | Thư Viện Sách" };

export default function RulesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Breadcrumb items={[{ label: "Trang chủ", href: "/" }, { label: "Nội quy" }]} />
      <h1 className="mt-4 text-3xl font-bold text-stone-900">Nội quy thư viện</h1>
      <p className="mt-3 leading-relaxed text-stone-700">Nội dung ở đây.</p>
    </div>
  );
}
```

3. Đưa lên menu: mở `src/components/Header.tsx`, thêm một dòng vào `navItems`:

```tsx
{ href: "/noi-quy", label: "Nội quy" },
```

Menu máy tính vừa nhất với 5-6 mục. Nhiều hơn thì nên đặt link ở chân trang.

### Thêm một tủ sách trên trang chủ

Mở `src/app/page.tsx`, thêm một dòng vào `shelves`:

```tsx
{ title: "Trinh thám", category: "Trinh thám - Kinh dị - Ly kỳ" },
```

### Thêm ảnh vào một trang

Chép ảnh vào `public/`, vd `public/thu-vien.jpg`, rồi đặt dòng này vào chỗ muốn hiện ảnh:

```tsx
<img src="/thu-vien.jpg" alt="Phòng đọc của thư viện" className="mt-6 rounded-xl" />
```

`npm run lint` sẽ nhắc nên dùng `<Image>`. Đó chỉ là cảnh báo, web vẫn chạy.

### Thêm link ở chân trang

Mở `src/components/Footer.tsx`, tìm cột "Liên kết", chép một dòng `<li>...</li>` rồi sửa địa chỉ và chữ.

### Những việc nên nhờ Claude

Thêm cột mới cho sách, trang sửa và xoá sách, đăng nhập, đếm lượt xem, gửi email tự động. Các việc này đụng tới database và nhiều file cùng lúc.

---

## 5. Sao lưu (quan trọng)

**Thư mục `db` không được đưa lên GitHub**, vì có thông tin cá nhân của người đăng ký thẻ. Nếu hỏng máy mà chưa sao lưu thì mất toàn bộ kho sách.

**Sao lưu database:** tắt web, rồi chạy lệnh sau. Nó tạo một bản có ghi ngày giờ trong thư mục `db`.

```powershell
Copy-Item db\thu-vien.db "db\sao-luu-$(Get-Date -Format yyyy-MM-dd-HHmm).db"
```

Sau đó chép bản sao lưu sang **USB hoặc ổ đĩa khác**.

**Khôi phục:** tắt web, chép bản sao lưu đè lên `db/thu-vien.db`, chạy lại web.

**Lưu code và ảnh bìa lên GitHub:**

```powershell
git add -A
```

```powershell
git commit -m "Mô tả ngắn việc vừa sửa"
```

```powershell
git push
```

Lỡ sửa hỏng một file và chưa commit thì lấy lại bản cũ bằng lệnh dưới. Các thay đổi chưa commit trong file đó sẽ mất:

```powershell
git restore src/app/page.tsx
```

---

## 6. Việc định kỳ

| Khi nào | Làm gì |
|---|---|
| Mỗi tuần | Xem người đăng ký thẻ. Sao lưu database nếu có thêm sách |
| Trước khi sửa lớn | Sao lưu database và commit code |
| Sau khi sửa | `npm run lint` và `npm run build`, không báo lỗi mới commit |
| Vài tháng một lần | `npm audit` để xem thư viện có lỗi bảo mật không |

File `package.json` ghi các thư viện mà web dùng, bình thường **không cần sửa tay**. Khi nâng cấp Next.js, `next` và `eslint-config-next` phải cùng phiên bản, `react` và `react-dom` cũng vậy. Đừng chạy `npm audit fix --force`, vì nó có thể tự đổi sang phiên bản không tương thích.

---

## 7. Khi gặp lỗi

| Hiện tượng | Cách xử lý |
|---|---|
| Đã sửa database mà web vẫn hiện số cũ | Tắt rồi chạy lại `npm run dev`. Đang dùng `npm start` thì build lại |
| Vẫn cũ, hoặc giao diện lạ | Tắt web, xoá thư mục `.next` (tự tạo lại được), chạy lại |
| `Module not found` | Sai đường dẫn hoặc file nằm sai thư mục. `@/` nghĩa là `src/` |
| Không hiện ảnh bìa | Xem file có trong `public/covers` không, tên có đúng cả chữ hoa chữ thường không |
| Báo cổng 3000 đang được dùng | Web đang chạy ở terminal khác, tắt terminal đó |
| `database is locked` | Đóng DB Browser for SQLite |
| Trang trắng hoặc báo lỗi đỏ sau khi sửa | `Ctrl+Z` trong file vừa sửa rồi lưu lại |
| Điện thoại không mở được web | Kiểm tra cùng Wi-Fi và tường lửa Windows cho phép cổng 3000 |
| Chuyển sang máy mới | Cài Node.js bản 24 trở lên, chép dự án **kèm thư mục `db`**, chạy `npm install` |

---

## 8. Thư mục nào để làm gì

```
Web_thu_vien_sach
├── src
│   ├── app            Mỗi thư mục là một trang của web
│   │   ├── page.tsx       Trang chủ
│   │   ├── layout.tsx     Khung chung của mọi trang
│   │   ├── globals.css    Màu nền, màu chữ
│   │   ├── sach           Kho sách, trang một cuốn, form thêm sách
│   │   ├── the-loai       Thể loại
│   │   ├── gioi-thieu     Giới thiệu
│   │   ├── lien-he        Liên hệ
│   │   └── dang-ky        Đăng ký thẻ
│   ├── components     Các mảnh dùng chung: menu, chân trang, banner, bìa sách
│   ├── data           Thông tin liên hệ, sách mẫu
│   └── lib            Phần đọc và ghi database
├── public             Ảnh. Bìa sách ở public/covers
├── scripts            Các lệnh nạp sách, xem đăng ký
├── db                 DATABASE, phải tự sao lưu
├── package.json       Danh sách thư viện và lệnh
├── next.config.ts     Cấu hình Next.js
│
├── node_modules       Tự sinh bằng npm install, không sửa
└── .next              Tự sinh khi chạy web, không sửa
```

## Trước khi đưa web lên internet

- **Trang Thêm sách đang mở cho mọi người.** Phải có đăng nhập trước.
- **Đừng chép `db/noi-dung.db` lên máy chủ công khai.** Phần lớn sách còn bản quyền, chỉ nên đọc trong nội bộ. Bỏ file này ra là sách không còn nội dung để đọc nữa.
- Database là một file trên ổ đĩa, nên cần máy chủ có ổ đĩa lưu lâu dài (VPS). Vercel không giữ được file này, sách mới thêm sẽ mất.
