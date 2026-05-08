import { NavLink } from "react-router";
import { cn } from "../../utils/utils";

interface NavItemProps {
  to: string;
  label: string;
  icon?: React.ReactNode;
}

export const NavItem: React.FC<NavItemProps> = ({ to, label, icon }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-2 px-7 py-2.5 text-sm font-medium transition-colors",
          isActive ? "text-[#3C329D]" : "text-[#514A68]",
        )
      }
    >
      {icon}
      {label}
    </NavLink>
  );
};

export const NavSection: React.FC<{
  title: string;
  children: React.ReactNode;
}> = ({ title, children }) => {
  return (
    <div className="mb-6">
      <h3 className="px-5 mb-4 text-base font-semibold tracking-wider text-[#A8A3BC]">
        {title}
      </h3>
      <div className="flex flex-col gap-1">{children}</div>
    </div>
  );
};
