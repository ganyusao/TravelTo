"use client";

import { ReactNode, useId, useRef } from "react";

interface ConfirmSubmitButtonProps {
  message: string;
  title?: string;
  confirmLabel?: string;
  className?: string;
  children: ReactNode;
}

export default function ConfirmSubmitButton({
  message,
  title = "Xác nhận thao tác",
  confirmLabel = "Xác nhận",
  className,
  children,
}: ConfirmSubmitButtonProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  const openModal = () => {
    dialogRef.current?.showModal();
  };

  const handleConfirm = () => {
    dialogRef.current?.close();
    const form = triggerRef.current?.closest("form");
    form?.requestSubmit();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openModal}
        className={className}
      >
        {children}
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        {...({ closedby: "any" } as Record<string, string>)}
        className="app-dialog"
      >
        <div className="p-6 space-y-4">
          <h1 id={titleId} className="text-xl font-bold text-[#0b2820]">
            {title}
          </h1>
          <p className="text-sm leading-relaxed text-[#3d5a52]">{message}</p>
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              className="rounded-xl border border-[#d6e6df] bg-white px-4 py-2.5 text-sm font-semibold text-[#0b2820] transition hover:bg-[#edf6f1]"
            >
              Hủy bỏ
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="rounded-xl bg-[#b9321e] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#992716]"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
