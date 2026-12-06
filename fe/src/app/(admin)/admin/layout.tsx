import Link from "next/link";
import { auth } from "@/auth";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { signOutAction } from "@/lib/auth-actions";
import { redirect } from "next/navigation";
import { ArrowUpRight } from "lucide-react";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
  const session = await auth();
  if (!session?.backendAccessToken || session.user?.role !== "ADMIN") {
    redirect("/");
  }

  return (
    <div className="app-shell min-h-screen">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 md:px-8 md:py-8">
        <header className="rounded-2xl border border-[#d6e6df] bg-white px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#128564]">TravelTo Admin Console</p>
              <h1 className="mt-0.5 text-2xl font-extrabold text-[#0b2820]">
                Hệ thống quản trị vận hành
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/"
                className="inline-flex items-center gap-1 rounded-xl border border-[#d6e6df] bg-[#f7faf8] px-3.5 py-2 text-xs font-bold text-[#0b2820] transition hover:bg-[#edf6f1]"
              >
                Trang khách hàng
                <ArrowUpRight className="h-3.5 w-3.5 text-[#128564]" aria-hidden="true" />
              </Link>
              <div className="rounded-xl bg-[#edf6f1] px-3.5 py-2 text-xs font-semibold text-[#0b2820]">
                {session.user?.name || session.user?.email}
              </div>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="rounded-xl border border-[#f2c0b4] bg-[#fff5f2] px-3.5 py-2 text-xs font-bold text-[#b9321e] transition hover:bg-[#ffe8e3]"
                >
                  Đăng xuất
                </button>
              </form>
            </div>
          </div>
        </header>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[260px_1fr]">
          <div className="h-fit lg:sticky lg:top-6">
            <AdminSidebar />
          </div>
          <main id="main-content" tabIndex={-1} className="min-w-0 rounded-2xl border border-[#d6e6df] bg-white p-5 md:p-7 outline-none">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
