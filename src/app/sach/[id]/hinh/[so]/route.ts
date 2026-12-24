import { getImage } from "@/lib/content";

// Hình minh hoạ trong sách: /sach/<id>/hinh/<số>
export async function GET(_request: Request, { params }: RouteContext<"/sach/[id]/hinh/[so]">) {
  const { id, so } = await params;
  const image = /^\d+$/.test(so) ? getImage(decodeURIComponent(id), Number(so)) : null;
  if (!image) return new Response("Không có hình này", { status: 404 });
  return new Response(image.data, {
    headers: {
      "Content-Type": image.mime,
      "Cache-Control": "private, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
