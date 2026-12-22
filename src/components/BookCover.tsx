// Ảnh bìa sách; sách chưa có ảnh thì hiện ô màu kèm tên sách
type Props = {
  title: string;
  cover: string | null;
  className?: string;
};

export default function BookCover({ title, cover, className = "" }: Props) {
  if (cover) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={cover}
        alt={title}
        loading="lazy"
        className={`aspect-[2/3] w-full rounded-lg object-cover shadow ${className}`}
      />
    );
  }

  return (
    <div
      className={`flex aspect-[2/3] w-full items-center justify-center rounded-lg bg-gradient-to-br from-orange-100 to-amber-200 p-4 text-center font-semibold text-amber-900 shadow ${className}`}
    >
      {title}
    </div>
  );
}
