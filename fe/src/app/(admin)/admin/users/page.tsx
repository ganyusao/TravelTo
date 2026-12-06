import Link from "next/link";
import { auth } from "@/auth";
import { getAdminUsers } from "@/lib/api/private";
import { UserRoleActions } from "./user-role-actions";
import { UserRole } from "@/types/travel";
import { formatDateVi } from "@/lib/format";

interface AdminUsersPageProps {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

function pickStr(v: string | string[] | undefined): string {
  return typeof v === "string" ? v.trim() : "";
}

export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  const session = await auth();
  const token = session?.backendAccessToken;

  const resolved = searchParams ? await searchParams : {};
  const q = pickStr(resolved.q);
  const roleParam = pickStr(resolved.role) as UserRole | "";
  const page = Math.max(0, Number(pickStr(resolved.page) || "1") - 1);

  const usersResponse = token
    ? await getAdminUsers(token, {
        q: q || undefined,
        role: roleParam === "ADMIN" || roleParam === "USER" ? roleParam : undefined,
        page: Number.isFinite(page) ? page : 0,
        size: 15,
      }).catch(() => ({ items: [], totalElements: 0, totalPages: 0, page: 0, size: 15 }))
    : { items: [], totalElements: 0, totalPages: 0, page: 0, size: 15 };

  const users = usersResponse.items || [];
  const totalPages = Math.max(1, usersResponse.totalPages);
  const currentPageDisplay = usersResponse.page + 1;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold text-[#128564]">Quản lý thành viên</p>
        <h2 className="mt-1 text-3xl font-extrabold text-[#0b2820]">
          Người dùng hệ thống ({usersResponse.totalElements})
        </h2>
      </div>

      <form method="GET" action="/admin/users" className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-[#e3efe9] bg-[#f7faf8] p-3.5">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Tìm theo tên, email, SĐT..."
          className="min-h-10 flex-1 min-w-52 rounded-xl border border-[#b8d4c8] bg-white px-3.5 text-sm text-[#0b2820]"
        />
        <select
          name="role"
          defaultValue={roleParam}
          className="min-h-10 rounded-xl border border-[#b8d4c8] bg-white px-3 text-sm text-[#0b2820]"
        >
          <option value="">Tất cả vai trò</option>
          <option value="USER">USER</option>
          <option value="ADMIN">ADMIN</option>
        </select>
        <button
          type="submit"
          className="min-h-10 rounded-xl bg-[#128564] px-4 text-xs font-bold text-white hover:bg-[#0e6f53]"
        >
          Lọc
        </button>
        {(q || roleParam) && (
          <Link
            href="/admin/users"
            className="inline-flex min-h-10 items-center rounded-xl border border-[#d6e6df] bg-white px-3.5 text-xs font-bold text-[#3d5a52]"
          >
            Xóa lọc
          </Link>
        )}
      </form>

      {users.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#b8d4c8] bg-[#f7faf8] p-8 text-center text-sm text-[#3d5a52]">
          Không tìm thấy người dùng phù hợp.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#d6e6df]">
          <table className="min-w-full text-left text-sm">
            <caption className="sr-only">Danh sách người dùng hệ thống TravelTo</caption>
            <thead className="border-b border-[#d6e6df] bg-[#f7faf8] text-xs font-bold text-[#3d5a52]">
              <tr>
                <th scope="col" className="px-4 py-3">Người dùng</th>
                <th scope="col" className="px-4 py-3">Liên hệ</th>
                <th scope="col" className="px-4 py-3">Nguồn & Trạng thái</th>
                <th scope="col" className="px-4 py-3">Phân quyền & Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#edf6f1] bg-white">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-[#fafdfb]">
                  <td className="px-4 py-3.5">
                    <p className="font-bold text-[#0b2820]">{user.fullName || "Chưa đặt tên"}</p>
                    <p className="text-xs text-[#3d5a52]">Tham gia {formatDateVi(user.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-[#0b2820]">{user.email}</p>
                    <p className="text-xs text-[#3d5a52]">{user.phone || "Chưa cập nhật SĐT"}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-[#edf6f1] px-2 py-0.5 text-xs font-bold text-[#128564]">
                        {user.provider}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                          user.locked
                            ? "bg-[#fff2f0] text-[#b9321e]"
                            : "bg-[#f3f9f6] text-[#0b2820]"
                        }`}
                      >
                        {user.locked ? "Đã khóa" : "Hoạt động"}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    {token && (
                      <UserRoleActions
                        token={token}
                        userId={user.id}
                        currentRole={user.role}
                        currentLocked={Boolean(user.locked)}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <nav aria-label="Phân trang người dùng" className="flex justify-center gap-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
            const sp = new URLSearchParams();
            if (q) sp.set("q", q);
            if (roleParam) sp.set("role", roleParam);
            sp.set("page", String(p));
            return (
              <Link
                key={p}
                href={`/admin/users?${sp.toString()}`}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                  p === currentPageDisplay
                    ? "bg-[#128564] text-white"
                    : "border border-[#d6e6df] bg-white text-[#0b2820]"
                }`}
              >
                {p}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
