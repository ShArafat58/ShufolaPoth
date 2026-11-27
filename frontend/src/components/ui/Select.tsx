import { forwardRef, useId, type SelectHTMLAttributes } from "react";

export type SelectOption = { value: string | number; label: string };

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
  /** Shows a red star and tells screen readers the field is required. */
  required?: boolean;
};

const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, options, placeholder, error, id, required, className = "", ...rest },
  ref
) {
  const autoId = useId();
  const selectId = id ?? autoId;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={selectId} className="text-sm font-bold text-slate-900">
        {label}
        {required && <span className="ml-1 text-risk-high" aria-hidden="true">*</span>}
      </label>
      <select
        ref={ref}
        id={selectId}
        aria-required={required || undefined}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={error ? `${selectId}-error` : undefined}
        className={`min-h-[48px] rounded-xl border bg-white/70 px-4 backdrop-blur-sm focus:bg-white text-base text-slate-900 focus:border-leaf-500 disabled:bg-slate-100 disabled:text-slate-400 ${error ? "border-risk-high" : "border-leaf-200"} ${className}`}
        {...rest}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${selectId}-error`} className="text-sm text-risk-high">
          {error}
        </p>
      )}
    </div>
  );
});

export default Select;
