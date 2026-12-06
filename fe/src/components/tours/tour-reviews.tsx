"use client";

import { useState, useEffect, useCallback } from "react";
import { ReviewResponse } from "@/types/travel";
import { getTourReviews } from "@/lib/api/public";
import { createTourReview, deleteTourReview } from "@/lib/api/private";
import { Star, MessageSquare, Trash2, ShieldCheck, CornerDownRight } from "lucide-react";
import { formatDateVi } from "@/lib/format";
import Link from "next/link";

interface TourReviewsProps {
  tourId: number;
  token?: string;
  currentUserId?: number;
  currentUserRole?: string;
  currentUserName?: string;
  currentUserAvatar?: string;
}

export function TourReviews({
  tourId,
  token,
  currentUserId,
  currentUserRole,
  currentUserName,
}: TourReviewsProps) {
  const [reviews, setReviews] = useState<ReviewResponse[]>([]);
  const [totalElements, setTotalElements] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);

  const [rating, setRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyComment, setReplyComment] = useState("");
  const [isReplying, setIsReplying] = useState(false);

  const fetchReviews = useCallback(
    async (pageNum: number) => {
      setLoading(true);
      try {
        const data = await getTourReviews(tourId, pageNum, 5);
        setReviews(data.items);
        setTotalElements(data.totalElements);
        setPage(data.page);
      } catch {
        // Ignore transient errors
      } finally {
        setLoading(false);
      }
    },
    [tourId],
  );

  useEffect(() => {
    void fetchReviews(0);
  }, [fetchReviews]);

  const handleDelete = async (reviewId: number) => {
    if (!token) return;
    try {
      await deleteTourReview(token, tourId, reviewId);
      void fetchReviews(page);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Không thể xóa bình luận.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setErrorMsg("Vui lòng đăng nhập để gửi đánh giá.");
      return;
    }
    if (!comment.trim()) {
      setErrorMsg("Vui lòng nhập nội dung đánh giá hoặc câu hỏi.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      await createTourReview(token, tourId, {
        comment: comment.trim(),
        ...(rating !== null ? { rating } : {}),
      });
      setSuccessMsg("Cảm ơn bạn! Đánh giá đã được đăng.");
      setComment("");
      setRating(null);
      void fetchReviews(0);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Đã có lỗi xảy ra.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReplySubmit = async (e: React.FormEvent, parentId: number) => {
    e.preventDefault();
    if (!token || !replyComment.trim()) return;
    setIsReplying(true);
    setErrorMsg("");
    try {
      await createTourReview(token, tourId, { comment: replyComment.trim(), parentId });
      setReplyComment("");
      setReplyingTo(null);
      void fetchReviews(page);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Không thể gửi phản hồi.");
    } finally {
      setIsReplying(false);
    }
  };

  const ReviewItem = ({ review, depth = 0 }: { review: ReviewResponse; depth?: number }) => {
    const canDelete = currentUserId === review.user.id || currentUserRole === "ADMIN";
    const isAdminAuthor = review.user.role === "ADMIN";

    return (
      <div className={depth > 0 ? "mt-3 ml-6 border-l-2 border-[#d6e6df] pl-4 sm:ml-10" : "border-b border-[#edf6f1] pb-5 last:border-0"}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#128564] text-sm font-bold text-white">
              {(review.user.fullName || "?").charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-bold text-[#0b2820]">{review.user.fullName}</span>
                {isAdminAuthor && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#edf6f1] px-2 py-0.5 text-[11px] font-bold text-[#128564]">
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    TravelTo Admin
                  </span>
                )}
                <span className="text-xs text-[#3d5a52]">{formatDateVi(review.createdAt)}</span>
              </div>
              {review.rating ? (
                <div className="mt-1 flex items-center gap-0.5" aria-label={`Đánh giá ${review.rating} trên 5 sao`}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`h-3.5 w-3.5 ${star <= review.rating! ? "fill-[#e59a00] text-[#e59a00]" : "text-[#d6e6df]"}`}
                      aria-hidden="true"
                    />
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          {canDelete && (
            <button
              type="button"
              onClick={() => void handleDelete(review.id)}
              aria-label="Xóa bình luận"
              className="rounded-lg p-1.5 text-[#3d5a52] transition hover:bg-[#fff2f0] hover:text-[#b9321e]"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-[#25453c]">{review.comment}</p>

        {token && depth < 2 && (
          <div className="mt-2">
            <button
              type="button"
              onClick={() => {
                setReplyingTo(replyingTo === review.id ? null : review.id);
                setReplyComment("");
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#128564] hover:underline"
            >
              <CornerDownRight className="h-3.5 w-3.5" aria-hidden="true" />
              Phản hồi
            </button>

            {replyingTo === review.id && (
              <form onSubmit={(e) => void handleReplySubmit(e, review.id)} className="mt-2 flex gap-2">
                <input
                  type="text"
                  value={replyComment}
                  onChange={(e) => setReplyComment(e.target.value)}
                  placeholder="Viết phản hồi của bạn..."
                  className="min-h-10 flex-1 rounded-xl border border-[#b8d4c8] bg-white px-3 text-sm text-[#0b2820]"
                  disabled={isReplying}
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={isReplying || !replyComment.trim()}
                  className="rounded-xl bg-[#128564] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0e6f53] disabled:opacity-50"
                >
                  Gửi
                </button>
              </form>
            )}
          </div>
        )}

        {review.replies?.map((reply) => (
          <ReviewItem key={reply.id} review={reply} depth={depth + 1} />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2.5">
        <MessageSquare className="h-5 w-5 text-[#128564]" aria-hidden="true" />
        <h2 className="text-2xl font-bold text-[#0b2820]">Đánh giá & Hỏi đáp ({totalElements})</h2>
      </div>

      {token ? (
        <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-[#e3efe9] bg-[#f7faf8] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-semibold text-[#0b2820]">
              Đăng bình luận với tư cách {currentUserName || "Thành viên"}
            </p>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-[#3d5a52]">Chấm sao (khách đã đặt tour):</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(rating === star ? null : star)}
                  aria-label={`Chọn ${star} sao`}
                  aria-pressed={rating !== null && star <= rating}
                  className="p-0.5 transition hover:scale-110"
                >
                  <Star
                    className={`h-4 w-4 ${rating && star <= rating ? "fill-[#e59a00] text-[#e59a00]" : "text-[#b8d4c8]"}`}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={2}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Chia sẻ trải nghiệm chuyến đi hoặc đặt câu hỏi về lịch trình..."
            className="w-full rounded-xl border border-[#b8d4c8] bg-white px-3.5 py-2.5 text-sm text-[#0b2820] placeholder:text-[#57756c] focus:border-[#128564]"
            disabled={isSubmitting}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div role="status" aria-live="polite" className="text-xs font-medium">
              {errorMsg && <span className="text-[#b9321e]">{errorMsg}</span>}
              {successMsg && <span className="text-[#128564]">{successMsg}</span>}
            </div>
            <button
              type="submit"
              disabled={isSubmitting || !comment.trim()}
              className="rounded-xl bg-[#128564] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0e6f53] disabled:opacity-50"
            >
              {isSubmitting ? "Đang gửi..." : "Gửi đánh giá"}
            </button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#d6e6df] bg-[#f7faf8] p-5">
          <p className="text-sm text-[#3d5a52]">Đăng nhập để gửi câu hỏi hoặc đánh giá sau chuyến đi.</p>
          <Link
            href="/login"
            className="rounded-xl bg-[#128564] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0e6f53]"
          >
            Đăng nhập ngay
          </Link>
        </div>
      )}

      <div className="min-h-32 space-y-5">
        {loading ? (
          <p className="py-6 text-center text-sm text-[#3d5a52]">Đang tải đánh giá...</p>
        ) : reviews.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-[#d6e6df] py-10 text-center text-sm text-[#3d5a52]">
            Chưa có đánh giá nào. Hãy là người đầu tiên chia sẻ trải nghiệm về tour này!
          </p>
        ) : (
          reviews.map((review) => <ReviewItem key={review.id} review={review} />)
        )}

        {totalElements > 5 && (
          <div className="flex justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => void fetchReviews(page - 1)}
              disabled={page === 0}
              className="rounded-xl border border-[#d6e6df] bg-white px-4 py-2 text-sm font-semibold text-[#0b2820] disabled:opacity-40 hover:bg-[#edf6f1]"
            >
              Trang trước
            </button>
            <button
              type="button"
              onClick={() => void fetchReviews(page + 1)}
              disabled={(page + 1) * 5 >= totalElements}
              className="rounded-xl border border-[#d6e6df] bg-white px-4 py-2 text-sm font-semibold text-[#0b2820] disabled:opacity-40 hover:bg-[#edf6f1]"
            >
              Trang sau
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
