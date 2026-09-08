import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

export interface RowActionItem {
  key: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  onClick: () => void;
}

interface RowActionMenuProps {
  /** Optional heading (e.g. the row's name). */
  /** Bounding rect of the "⋯" trigger the menu anchors to. */
  anchorRect: DOMRect;
  items: RowActionItem[];
  onClose: () => void;
}

const MENU_WIDTH = 220;
const GAP = 6;
const MARGIN = 8;

/**
 * Fixed popover anchored to a table row's "⋯" button. Closes on outside
 * click, Escape, or scroll. Used by the employee and pay-run history tables.
 */
export const RowActionMenu = ({
  anchorRect,
  items,
  onClose,
}: RowActionMenuProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  // Anchor below the trigger, but flip above when there isn't room (last rows).
  useLayoutEffect(() => {
    const height = ref.current?.offsetHeight ?? 0;
    const spaceBelow = window.innerHeight - anchorRect.bottom - GAP - MARGIN;
    const openUp =
      spaceBelow < height && anchorRect.top - GAP - MARGIN > height;

    setPos({
      top: openUp
        ? Math.max(MARGIN, anchorRect.top - GAP - height)
        : anchorRect.bottom + GAP,
      left: Math.min(
        Math.max(MARGIN, anchorRect.right - MENU_WIDTH),
        window.innerWidth - MENU_WIDTH - MARGIN,
      ),
    });
  }, [anchorRect]);

  useEffect(() => {
    const onPointer = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) onClose();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onClose, true);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onClose, true);
    };
  }, [onClose]);

  const style: CSSProperties = {
    position: "fixed",
    width: MENU_WIDTH,
    top: pos?.top ?? anchorRect.bottom + GAP,
    left: pos?.left ?? Math.max(MARGIN, anchorRect.right - MENU_WIDTH),
    // Hidden for the first layout pass so height can be measured without a flash.
    visibility: pos ? "visible" : "hidden",
  };

  return (
    <div
      ref={ref}
      style={style}
      className="z-50 rounded-lg border border-[#EEEEF4] bg-white p-1.5 shadow-xl">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => {
            onClose();
            item.onClick();
          }}
          className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-3 body-xs-semibold ${
            item.danger
              ? "text-[#F04C4C] hover:bg-[#FDECEC]"
              : "text-[#363146] hover:bg-[#EEEEF4]"
          }`}>
          {item.icon}
          {item.label}
        </button>
      ))}
    </div>
  );
};
