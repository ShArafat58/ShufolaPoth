import { forwardRef, useId, type InputHTMLAttributes } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
};

const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, id, className = "", ...rest },
  ref
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-bold text-slate-900">
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={`min-h-[48px] rounded-xl border bg-white/60 px-4 backdrop-blur-sm focus:bg-white text-base text-slate-900 placeholder:text-slate-400 focus:border-leaf-500 ${error ? "border-risk-high" : "border-leaf-200"} ${className}`}
        {...rest}
      />
      {error ? (
        <p id={`${inputId}-error`} className="text-sm text-risk-high">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="text-sm font-medium text-slate-800">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

export default Input;