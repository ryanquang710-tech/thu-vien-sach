// Xem danh sách người đăng ký thẻ thư viện (chỉ đọc, không sửa gì).
// Cách chạy (trong thư mục dự án):  node scripts/xem-dang-ky.mjs

import { DatabaseSync } from "node:sqlite";
import path from "node:path";

const db = new DatabaseSync(path.join(process.cwd(), "db", "thu-vien.db"), { readOnly: true });
const hasTable = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'card_requests'").get();
const rows = hasTable
  ? db.prepare("SELECT *, datetime(created_at, '+7 hours') AS local_time FROM card_requests ORDER BY id DESC").all()
  : [];

if (rows.length === 0) {
  console.log("Chưa có ai đăng ký thẻ.");
} else {
  console.log(`Có ${rows.length} lượt đăng ký, mới nhất ở trên:`);
  console.table(
    rows.map((r) => ({
      "Mã": `TV-${String(r.id).padStart(4, "0")}`,
      "Họ tên": r.name,
      "Điện thoại": r.phone,
      "Email": r.email ?? "",
      "Ghi chú": r.note,
      "Lúc": r.local_time,
    })),
  );
}