import { cn } from "@/utils/utils";
import { forwardRef, type ReactNode } from "react";

const INPUT_VARIANTS = {
  PRIMARY: "border border-[#E3E5E8] rounded-lg px-4 py-3 bg-[#F7F7F766]",
  SECONDARY: "border-2 border-primary rounded-lg px-4 py-3 bg-white",
  OUTLINE: "border border-gray-300 focus:border-primary rounded-md px-3 py-2",
  LINE: "border-b-2 border-gray-300 focus:border-primary rounded-none px-0 py-2",
};

const SIZE_VARIANTS = {
  SMALL: "text-sm py-2",
  MEDIUM: "text-sm py-3",
  LARGE: "text-base py-4",
};

type Variant = keyof typeof INPUT_VARIANTS;
type Size = keyof typeof SIZE_VARIANTS;

export interface TextareaProps extends Omit<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>,
  "size"
> {
  label?: string;
  icon?: ReactNode;
  name: string;
  size?: Size;
  variant?: Variant;
  disabled?: boolean;
  optional?: boolean;
  required?: boolean;
  placeholder?: string;
  errorMessage?: string;
  successMessage?: string;
  helperText?: string;
  helperTextClassName?: string;
  className?: string;
  iconClassName?: string;
  labelClassName?: string;
  containerClassName?: string;
  onIconClick?: () => void;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      icon,
      label,
      name,
      size = "MEDIUM",
      variant = "PRIMARY",
      disabled = false,
      optional = false,
      placeholder,
      errorMessage,
      successMessage,
      helperText,
      helperTextClassName,
      className = "",
      iconClassName = "",
      labelClassName = "",
      containerClassName = "",
      onIconClick,
      ...rest
    },
    ref,
  ) => {
    const inputClasses = cn(
      "w-full outline-none transition-all duration-200 bg-white text-[#363146] placeholder:text-[#ABB2BA] placeholder:text-xs min-h-[80px]",
      INPUT_VARIANTS[variant],
      SIZE_VARIANTS[size],
      disabled && "bg-gray-50 cursor-not-allowed text-gray-500",
      className,
    );

    const labelClasses = cn(
      "block text-xs md:text-sm font-semibold text-[#363146] mb-2 capitalize",
      disabled && "text-gray-400",
      labelClassName,
    );

    const iconClasses = cn(
      "absolute top-4 right-3 text-gray-400 transition-colors",
      onIconClick && "cursor-pointer hover:text-gray-600",
      iconClassName,
    );

    return (
      <div className={cn("w-full", containerClassName)}>
        {label && (
          <label htmlFor={name} className={labelClasses}>
            {label}
            <span className="text-[#990000]">{optional ? "" : "*"}</span>
          </label>
        )}

        <div className="relative">
          <textarea
            id={name}
            ref={ref}
            name={name}
            disabled={disabled}
            placeholder={placeholder}
            className={inputClasses}
            {...rest}
          />

          {icon && (
            <span className={iconClasses} onClick={onIconClick}>
              {icon}
            </span>
          )}
        </div>

        {errorMessage && (
          <p
            className={cn(
              "text-[10px] md:text-xs mt-1.5 flex items-center gap-2",
              errorMessage ? "text-[#f04c4c]" : "text-green-500",
            )}
          >
            {errorMessage}
          </p>
        )}

        {helperText && (
          <p
            className={cn(
              "text-xs mt-1.5 flex justify-end gap-2",
              helperText ? "text-[#ABB2BA]" : "text-[#f04c4c]",
              helperTextClassName,
            )}
          >
            {helperText}
          </p>
        )}

        {successMessage && (
          <p className="text-xs mt-1.5 flex items-center gap-2 text-green-500">
            {successMessage}
          </p>
        )}
      </div>
    );
  },
);

Textarea.displayName = "Textarea";

export default Textarea;
