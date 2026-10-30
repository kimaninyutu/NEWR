import { useRef, useState, type PointerEvent } from "react";

export function useSignature(initialMode: "draw" | "type" = "draw") {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasDrawing, setHasDrawing] = useState(false);
  const [mode, setMode] = useState<"draw" | "type">(initialMode);
  const [typed, setTyped] = useState("");
  const point = (event: PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) * event.currentTarget.width) / rect.width,
      y:
        ((event.clientY - rect.top) * event.currentTarget.height) / rect.height,
    };
  };
  const start = (event: PointerEvent<HTMLCanvasElement>) => {
    const context = event.currentTarget.getContext("2d");
    if (!context) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = true;
    const { x, y } = point(event);
    context.strokeStyle = getComputedStyle(event.currentTarget).color;
    context.lineWidth = 3;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + 0.1, y + 0.1);
    context.stroke();
    setHasDrawing(true);
  };
  const move = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const context = event.currentTarget.getContext("2d");
    const { x, y } = point(event);
    context?.lineTo(x, y);
    context?.stroke();
  };
  const stop = () => {
    drawing.current = false;
  };
  const clear = () => {
    const element = canvas.current;
    if (element)
      element.getContext("2d")?.clearRect(0, 0, element.width, element.height);
    setHasDrawing(false);
    setTyped("");
  };
  const value = () =>
    mode === "draw"
      ? (canvas.current?.toDataURL("image/png") ?? "")
      : typed.trim();
  return {
    canvas,
    mode,
    setMode,
    typed,
    setTyped,
    hasDrawing,
    start,
    move,
    stop,
    clear,
    value,
  };
}
