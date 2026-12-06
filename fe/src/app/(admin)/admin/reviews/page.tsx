import Link from "next/link";
import { redirect } from "next/navigation";
import { Star } from "lucide-react";
import { auth } from "@/auth";
import { getAdminReviews } from "@/lib/api/private";
import { formatDateVi } from "@/lib/format";
import { ReviewModerationActions } from "./review-moderation-actions";

export default async function AdminReviewsPage() {
  const session = await auth();
  if (!session?.backendAccessToken || session.user?.role !== "ADMIN") {
    redirect("/");
  }
  const token = session.backendAccessToken;

  const res = await getAdminReviews(token, { page: 0, size: 40 }).catch(() => ({
    items: [],
    totalElements: 0,
    totalPages: 0,
    page: 0,
    size: 40,
  }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold text-[#128564]">Kiểm duyệt nội dung</p>
        <h2 className="mt-1 text-3xl font-extrabold text-[#0b2820]">
          Đánh giá & Bình luận ({res.totalElements})
        </h2>
        <p className="mt-1 text-sm text-[#3d5a52]">
          Theo dõi phản hồi của khách hàng trên toàn bộ tour và gỡ bỏ nội dung vi phạm.
        </p>
      </div>

      {res.items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#b8d4c8] bg-[#f7faf8] p-8 text-center text-sm text-[#3d5a52]">
          Chưa có đánh giá hoặc bình luận nào.
        </div>
      ) : (
        <div className="space-y-3">
          {res.items.map((r) => (
            <article key={r.id} className="rounded-2xl border border-[#d6e6df] bg-[#fafdfb] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-[#0b2820]">{r.user.fullName}</span>
                    <span className="text-[#3d5a52]">· {formatDateVi(r.createdAt)}</span>
                    {r.rating ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-[#fff8e6] px-2 py-0.5 font-bold text-[#8a5d00]">
                        <Star className="h-3 w-3 fill-[#e59a00] text-[#e59a00]" aria-hidden="true" />
                        {r.rating}/5
                      </span>
                    ) : (
                      <span className="rounded-md bg-[#edf6f1] px-2 py-0.5 font-semibold text-[#128564]">
                        Hỏi đáp / Phản hồi
                      </span>
                    )}
                  </div>
                  {r.tourId && (
                    <Link
                      href={`/tours/${r.tourId}`}
                      className="inline-block text-xs font-semibold text-[#128564] hover:underline"
                    >
                      Tour: {r.tourTitle || `#${r.tourId}`}
                    </Link>
                  )}
                  <p className="text-sm text-[#0b2820]">{r.comment}</p>
                </div>

                <ReviewModerationActions token={token} reviewId={r.id} />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
