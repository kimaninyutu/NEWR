import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { DotsIcon } from "@/components/shared/icons";

export default function HireActionMenu({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const [position, setPosition] = useState<{
    left: number;
    top?: number;
    bottom?: number;
  } | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!position) return;
    function outside(event: MouseEvent) {
      if (
        !menu.current?.contains(event.target as Node) &&
        !trigger.current?.contains(event.target as Node)
      )
        setPosition(null);
    }
    function close() {
      setPosition(null);
    }
    function scroll(event: Event) {
      if (!menu.current?.contains(event.target as Node)) close();
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        trigger.current?.focus();
      }
    }
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", scroll, true);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", scroll, true);
    };
  }, [position]);
  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={label}
        aria-expanded={!!position}
        aria-haspopup="true"
        className="p-2 text-[#514A68]"
        onClick={(event) => {
          event.stopPropagation();
          const rect = event.currentTarget.getBoundingClientRect();
          setPosition(
            position
              ? null
              : {
                  left: Math.max(
                    8,
                    Math.min(rect.right - 184, window.innerWidth - 192),
                  ),
                  ...(window.innerHeight - rect.bottom < 160
                    ? { bottom: window.innerHeight - rect.top + 4 }
                    : { top: rect.bottom + 4 }),
                },
          );
        }}
      >
        <DotsIcon />
      </button>
      {position &&
        createPortal(
          <div
            ref={menu}
            style={position}
            className="fixed z-[100] w-[184px] rounded border border-[#EEEEF4] bg-white p-2 shadow-lg"
            onClick={(event) => {
              event.stopPropagation();
              setPosition(null);
            }}
          >
            {children}
          </div>,
          document.body,
        )}
    </>
  );
}
