import { cn } from "@/utils/utils";
import type {
  ReactNode,
  ButtonHTMLAttributes,
  AnchorHTMLAttributes,
} from "react";
import { Link } from "react-router";

const VARIANT_CLASSES = {
  PRIMARY: "border border-primary rounded",
  SECONDARY: "border-none rounded-lg",
} as const;

const COLOR_MAPS = {
  WHITE:
    "bg-white text-primary hover:bg-primary-lightest hover:text-primary cursor-pointer",
  BLUE: "bg-[#3C329D] text-white disabled:text-[#A8A3BC] disabled:bg-[#DFDFEA] cursor-pointer",
  TRANSPARENT: "bg-transparent text-primary  cursor-pointer",
} as const;

const SIZE_MAPS = {
  SMALL: "text-sm px-5 py-2",
  NORMAL: "text-base px-10 py-[10px]",
  BIG: "text-lg px-14 py-[10px] w-[50px]",
  EXTRA_WIDE: "text-lg py-3 w-[300px]",
} as const;

type Variant = keyof typeof VARIANT_CLASSES;
type Color = keyof typeof COLOR_MAPS;
type Size = keyof typeof SIZE_MAPS;

type ButtonProps = {
  children: ReactNode;
  href?: string;
  to?: string;
  variant?: Variant;
  size?: Size;
  color?: Color;
  icon?: React.ReactNode;
  disabled?: boolean;
  className?: string;
} & ButtonHTMLAttributes<HTMLButtonElement> &
  AnchorHTMLAttributes<HTMLAnchorElement>;

export default function Button({
  children,
  color = "BLUE",
  variant = "PRIMARY",
  size = "NORMAL",
  disabled = false,
  href,
  to,
  icon,
  className,
  ...rest
}: ButtonProps) {
  const baseClasses = cn(
    "capitalize flex justify-center items-center align-middle font-medium transition-colors duration-300",
    VARIANT_CLASSES[variant],
    COLOR_MAPS[color],
    SIZE_MAPS[size],
    disabled && "opacity-60 cursor-not-allowed pointer-events-none",
    className,
  );

  if (to) {
    return (
      <Link to={to} className={baseClasses} aria-disabled={disabled} {...rest}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={baseClasses} aria-disabled={disabled} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button type="button" disabled={disabled} className={baseClasses} {...rest}>
      {icon}
      {children}
    </button>
  );
}
