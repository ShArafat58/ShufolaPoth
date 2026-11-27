type LoaderProps = { size?: "sm" | "md" | "lg"; label?: string; className?: string };

const SIZES = { sm: "h-4 w-4 border-2", md: "h-8 w-8 border-[3px]", lg: "h-12 w-12 border-4" };

/** Spinning circle. The label is read by screen readers. */
export default function Loader({ size = "md", label, className = "" }: LoaderProps) {
  return (
    <span role="status" className={`inline-flex items-center gap-2 ${className}`}>
      <span
        aria-hidden="true"
        className={`${SIZES[size]} animate-spin rounded-full border-current border-t-transparent`}
      />
      {label ? <span>{label}</span> : <span className="sr-only">Loading</span>}
    </span>
  );
}