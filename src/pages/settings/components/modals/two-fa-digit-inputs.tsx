import { useRef } from "react";

interface TwoFaDigitInputsProps {
  digits: string[];
  onChange: (digits: string[]) => void;
  hasError?: boolean;
}

const TwoFaDigitInputs = ({ digits, onChange, hasError = false }: TwoFaDigitInputsProps) => {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleInput = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/\D/g, "");

    if (rawVal.length > 1) {
      const nums = rawVal.slice(0, 6 - index).split("");
      const updated = [...digits];
      nums.forEach((n, i) => {
        if (index + i < 6) updated[index + i] = n;
      });
      onChange(updated);
      setTimeout(() => inputRefs.current[Math.min(index + nums.length, 5)]?.focus());
      return;
    }

    const val = rawVal.slice(-1);
    const updated = [...digits];
    updated[index] = val;
    onChange(updated);
    if (val && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData("text");
    const nums = text.replace(/\D/g, "").slice(0, 6).split("");
    const updated = ["", "", "", "", "", ""];
    nums.forEach((n, i) => (updated[i] = n));
    onChange(updated);
    setTimeout(() => inputRefs.current[Math.min(nums.length, 5)]?.focus());
  };

  return (
    <div className="flex gap-2">
      {digits.map((digit, i) => (
        <input
          key={i}
          ref={(el) => {
            inputRefs.current[i] = el;
          }}
          type="text"
          inputMode="numeric"
          value={digit}
          aria-label={`Digit ${i + 1} of 6`}
          onChange={(e) => handleInput(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          className={`w-full aspect-square text-center body-md font-semibold rounded-lg border focus:outline-none focus:border-[#3C329D] transition-colors bg-[#EEEEF4] ${
            hasError ? "border-red-400 bg-red-50" : "border-[#EEEEF4]"
          }`}
        />
      ))}
    </div>
  );
};

export default TwoFaDigitInputs;
