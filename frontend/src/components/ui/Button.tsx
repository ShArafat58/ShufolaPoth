import type { ButtonHTMLAttributes, ReactNode } from "react";
import Loader from "./Loader";

type Variant = "primary" | "secondary" | "gold" | "ghost" | "danger";
type Size = "md" | "lg";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
  icon?: ReactNode;
};

const VARIANTS: Record<Variant, string> = {
  primary: "bg-leaf-700 text-white hover:bg-leaf-800 shadow-sm",
  secondary: "bg-white/80 text-leaf-800 border border-white/70 backdrop-blur-sm hover:bg-white",
  gold: "bg-gold-500 text-leaf-900 hover:bg-gold-300 shadow-sm",
  ghost: "bg-transparent text-leaf-800 hover:bg-leaf-100",
  danger: "bg-risk-high text-white hover:bg-red-700",
};

const SIZES: Record<Size, string> = {
  md: "min-h-[44px] px-5 text-base",
  lg: "min-h-[52px] px-7 text-lg",
};

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  icon,
  disabled,
  className = "",
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...rest}
    >
      {loading ? <Loader size="sm" /> : icon}
      {children}
    </button>
  );
}