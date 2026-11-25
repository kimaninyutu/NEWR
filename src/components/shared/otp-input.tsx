import { useRef } from "react";
import { cn } from "@/utils/utils";

interface OtpInputProps {
  digits: string[];
  onChange: (digits: string[]) => void;
  digitCount?: number;
  hasError?: boolean;
  className?: string;
}

const OtpInput = ({
  digits,
  onChange,
  digitCount = 6,
  hasError = false,
  className,
}: OtpInputProps) => {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleDigitChange = (index: number, val: string) => {
    const clean = val.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = clean;
    onChange(next);
    if (clean && index < digitCount - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (!pasted) return;
    e.preventDefault();
    const next = Array(digitCount).fill("");
    for (let i = 0; i < digitCount && i < pasted.length; i++) {
      next[i] = pasted[i];
    }
    onChange(next);
    const focusIndex = Math.min(pasted.length, digitCount) - 1;
    inputRefs.current[Math.max(focusIndex, 0)]?.focus();
  };

  return (
    <div
      role="group"
      aria-label="Verification code"
      className={cn("flex justify-between gap-2", className)}
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          aria-label={`Digit ${index + 1} of ${digitCount}`}
          ref={(el) => {
            inputRefs.current[index] = el;
          }}
          type="text"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : undefined}
          value={digit}
          onChange={(e) => handleDigitChange(index, e.target.value)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onPaste={handlePaste}
          className={`w-[49px] h-[52px] text-center rounded-[8px] border focus:border-(--color-primary) focus:ring-0 focus:outline-none body-lg font-semibold transition-colors ${
            hasError
              ? "bg-(--color-surface-error) border-(--color-error) text-(--color-text-error)"
              : "bg-[#F7F7F9] border-transparent text-(--color-text-heading)"
          }`}
        />
      ))}
    </div>
  );
};

export default OtpInput;
