type LogoBadgeProps = { size?: "sm" | "md" | "lg"; className?: string };

const SIZES = { sm: "h-10 w-10 p-1.5", md: "h-16 w-16 p-2", lg: "h-24 w-24 p-3" };

/** Logo inside a white circle so it stays clear on green or photo backgrounds. */
export default function LogoBadge({ size = "md", className = "" }: LogoBadgeProps) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full bg-white shadow-glass ring-1 ring-leaf-100 ${SIZES[size]} ${className}`}
    >
      <img src="/logo.png" alt="" className="h-full w-full object-contain" />
    </span>
  );
}