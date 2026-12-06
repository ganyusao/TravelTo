"use client";

import { updateAdminUserLock, updateAdminUserRole } from "@/lib/api/private";
import { UserRole } from "@/types/travel";
import { Lock, Unlock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function UserRoleActions({
  token,
  userId,
  currentRole,
  currentLocked,
}: {
  token: string;
  userId: number;
  currentRole: UserRole;
  currentLocked: boolean;
}) {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>(currentRole);
  const [locked, setLocked] = useState(currentLocked);
  const [loading, setLoading] = useState(false);

  const handleRoleChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value as UserRole;
    if (newRole === role) return;
    setLoading(true);
    try {
      await updateAdminUserRole(token, userId, newRole);
      setRole(newRole);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  const handleToggleLock = async () => {
    setLoading(true);
    try {
      await updateAdminUserLock(token, userId, !locked);
      setLocked(!locked);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label={`Vai trò người dùng #${userId}`}
        value={role}
        onChange={handleRoleChange}
        disabled={loading}
        className="rounded-lg border border-[#b8d4c8] bg-white px-2.5 py-1.5 text-xs font-bold text-[#0b2820]"
      >
        <option value="USER">USER</option>
        <option value="ADMIN">ADMIN</option>
      </select>

      <button
        type="button"
        onClick={() => void handleToggleLock()}
        disabled={loading}
        className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition disabled:opacity-50 ${
          locked
            ? "border-[#128564]/40 bg-[#edf6f1] text-[#128564] hover:bg-[#128564] hover:text-white"
            : "border-[#f2c0b4] bg-[#fff5f2] text-[#b9321e] hover:bg-[#ffe8e3]"
        }`}
      >
        {locked ? (
          <>
            <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
            Mở khóa
          </>
        ) : (
          <>
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Khóa
          </>
        )}
      </button>
    </div>
  );
}
