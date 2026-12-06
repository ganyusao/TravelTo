import Link from "next/link";
import { signInWithCredentialsAction, signInWithGoogleAction } from "@/lib/auth-actions";

interface LoginPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function getNotice(params: Record<string, string | string[] | undefined>) {
  const error = typeof params.error === "string" ? params.error : undefined;
  const reason = typeof params.reason === "string" ? params.reason : undefined;
  const registered = typeof params.registered === "string" ? params.registered : undefined;

  if (registered === "1") {
    return { type: "ok" as const, text: "Đăng ký thành công! Vui lòng đăng nhập bằng tài khoản vừa tạo." };
  }
  if (reason === "session-expired") {
    return { type: "err" as const, text: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." };
  }
  if (error === "missing") {
    return { type: "err" as const, text: "Vui lòng nhập đầy đủ email và mật khẩu." };
  }
  if (error === "invalid") {
    return {
      type: "err" as const,
      text: "Email hoặc mật khẩu không chính xác, hoặc tài khoản đã bị tạm khóa.",
    };
  }
  return null;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const resolved = searchParams ? await searchParams : {};
  const notice = getNotice(resolved);

  return (
    <div className="mx-auto max-w-lg rounded-3xl border border-[#d6e6df] bg-white p-6 shadow-[0_18px_40px_rgba(11,40,32,0.08)] sm:p-8">
      <div className="space-y-1.5">
        <p className="text-sm font-semibold text-[#128564]">Chào mừng trở lại</p>
        <h1 className="text-3xl font-extrabold text-[#0b2820]">Đăng nhập TravelTo</h1>
        <p className="text-sm text-[#3d5a52]">
          Quản lý đơn đặt tour, lưu điểm đến yêu thích và nhận ưu đãi thành viên.
        </p>
      </div>

      {notice && (
        <div
          role={notice.type === "err" ? "alert" : "status"}
          className={`mt-5 rounded-xl border px-4 py-3 text-sm font-medium ${
            notice.type === "ok"
              ? "border-[#128564]/30 bg-[#edf6f1] text-[#0b2820]"
              : "border-[#f2c0b4] bg-[#fff5f2] text-[#9e2b14]"
          }`}
        >
          {notice.text}
        </div>
      )}

      <form action={signInWithCredentialsAction} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="block text-sm font-semibold text-[#0b2820]">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            name="email"
            required
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            className="min-h-12 w-full rounded-xl border border-[#b8d4c8] bg-white px-4 py-2.5 text-sm text-[#0b2820] focus:border-[#128564]"
            placeholder="you@example.com"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="login-password" className="block text-sm font-semibold text-[#0b2820]">
              Mật khẩu
            </label>
            <Link href="/forgot-password" className="text-xs font-semibold text-[#128564] hover:underline">
              Quên mật khẩu?
            </Link>
          </div>
          <input
            id="login-password"
            type="password"
            name="password"
            required
            autoComplete="current-password"
            className="min-h-12 w-full rounded-xl border border-[#b8d4c8] bg-white px-4 py-2.5 text-sm text-[#0b2820] focus:border-[#128564]"
            placeholder="Nhập mật khẩu của bạn"
          />
        </div>

        <button
          type="submit"
          className="min-h-12 w-full rounded-xl bg-[#128564] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0e6f53]"
        >
          Đăng nhập
        </button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs font-semibold text-[#3d5a52]">
        <span className="h-px flex-1 bg-[#d6e6df]" />
        Hoặc tiếp tục với
        <span className="h-px flex-1 bg-[#d6e6df]" />
      </div>

      {/* Google OAuth only (no Facebook login) */}
      <form action={signInWithGoogleAction}>
        <button
          type="submit"
          className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#d6e6df] bg-white px-6 py-3 text-sm font-bold text-[#0b2820] transition hover:bg-[#f5faf7]"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.89c2.28-2.1 3.53-5.2 3.53-8.87Z" />
            <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.89-3c-1.08.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.73-4.96H1.25v3.09A12 12 0 0 0 12 24Z" />
            <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.37-2.28V6.63H1.25A12 12 0 0 0 0 12c0 1.94.46 3.77 1.25 5.37l4.02-3.09Z" />
            <path fill="#EA4335" d="M12 4.75c1.76 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.25 6.63l4.02 3.09c.95-2.85 3.6-4.97 6.73-4.97Z" />
          </svg>
          Tiếp tục với Google
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#3d5a52]">
        Chưa có tài khoản?{" "}
        <Link href="/register" className="font-bold text-[#128564] hover:underline">
          Đăng ký miễn phí
        </Link>
      </p>
    </div>
  );
}
