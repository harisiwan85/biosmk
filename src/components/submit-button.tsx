"use client";

import { useFormStatus } from "react-dom";

type Props = {
  children: React.ReactNode;
  pendingLabel?: string;
  className?: string;
  variant?: "primary" | "secondary" | "danger" | "ghost";
};

const variants: Record<NonNullable<Props["variant"]>, string> = {
  danger:
    "bg-white text-red-600 border border-red-200 hover:bg-red-50 disabled:opacity-50",
  ghost:
    "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 disabled:opacity-50",
  primary:
    "bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 shadow-sm",
  secondary:
    "bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-60",
};

export function SubmitButton({
  children,
  pendingLabel = "Menyimpan…",
  className = "",
  variant = "primary",
}: Props) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      {pending ? pendingLabel : children}
    </button>
  );
}
