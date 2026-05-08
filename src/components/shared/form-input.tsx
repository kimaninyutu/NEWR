import type { InputHTMLAttributes, ReactNode } from "react";

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: ReactNode;
}

const FormInput = ({ label, id, icon, ...props }: FormInputProps) => {
  const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");
  return (
    <div>
      <label
        htmlFor={inputId}
        className="block text-sm font-semibold text-[#363146] mb-1.5"
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          type={props.type}
          {...props}
          className="w-full px-3 py-2 border border-[#E5E7EB] rounded text-sm text-[#363146] placeholder:text-[#8B83A4] focus:outline-none focus:border-[#3C329D]"
        />
        {icon && (
          <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
            {icon}
          </div>
        )}
      </div>
    </div>
  );
};

export default FormInput;
