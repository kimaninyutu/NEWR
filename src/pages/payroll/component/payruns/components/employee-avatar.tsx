import { cn } from "@/utils/utils";

interface EmployeeAvatarProps {
  name: string;
  className?: string;
}

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

export const EmployeeAvatar = ({ name, className }: EmployeeAvatarProps) => (
  <span
    className={cn(
      "grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#EEEEF4] body-md-semibold text-[#514A68]",
      className,
    )}>
    {initials(name)}
  </span>
);
