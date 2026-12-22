// Thông tin liên hệ dùng chung cho chân trang và trang Liên hệ: sửa một chỗ này là đủ
export const contact = {
  owner: "Nguyễn Duy Quang",
  email: "duyquangcdc@gmail.com",
  phone: "0986 883 249",
};

export const phoneHref = `tel:${contact.phone.replace(/\s/g, "")}`;
export const emailHref = `mailto:${contact.email}`;