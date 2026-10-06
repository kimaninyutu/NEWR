interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  className?: string;
}

const Toggle = ({ checked, onChange, className = "" }: ToggleProps) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`w-10 h-6 rounded-full relative transition-colors ${
        checked ? "bg-[#3C329D]" : "bg-[#E5E7EB]"
      } ${className}`}>
      <span
        className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${
          checked ? "transform translate-x-4" : ""
        }`}
      />
    </button>
  );
};

export default Toggle;
