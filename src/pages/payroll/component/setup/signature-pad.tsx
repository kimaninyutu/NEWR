import { useEffect, useRef, useState, type PointerEvent } from "react";

type SignatureMode = "draw" | "type";

interface SignaturePadProps {
  /** An uploaded signature image; shown in place of the pad when set. */
  uploadedImage: string | null;
  /** Reports the current signature: a PNG data URL (draw), the typed name, or null. */
  onChange: (signature: string | null) => void;
  /** "Clear Signature" pressed: also discard any uploaded image. */
  onClear: () => void;
  disabled?: boolean;
}

const STROKE_COLOR = "#1D1A27";

const pointerPosition = (event: PointerEvent<HTMLCanvasElement>) => {
  const rect = event.currentTarget.getBoundingClientRect();
  return { x: event.clientX - rect.left, y: event.clientY - rect.top };
};

/** Draw-or-type signature box used on the tax authorization step. */
export const SignaturePad = ({
  uploadedImage,
  onChange,
  onClear,
  disabled = false,
}: SignaturePadProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const [mode, setMode] = useState<SignatureMode>("draw");
  const [typedName, setTypedName] = useState("");

  // Size the canvas backing store to its rendered size so strokes stay crisp.
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const ratio = window.devicePixelRatio || 1;
    const { width, height } = canvas.getBoundingClientRect();
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.scale(ratio, ratio);
    context.lineWidth = 2;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = STROKE_COLOR;
  }, [mode, uploadedImage]);

  const resetPad = () => {
    const canvas = canvasRef.current;
    canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    setTypedName("");
    onChange(null);
  };

  const clear = () => {
    resetPad();
    onClear();
  };

  const switchMode = (next: SignatureMode) => {
    setMode(next);
    resetPad();
  };

  const startStroke = (event: PointerEvent<HTMLCanvasElement>) => {
    const context = event.currentTarget.getContext("2d");
    if (!context) return;
    const { x, y } = pointerPosition(event);
    event.currentTarget.setPointerCapture(event.pointerId);
    context.beginPath();
    context.moveTo(x, y);
    isDrawing.current = true;
  };

  const continueStroke = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current) return;
    const { x, y } = pointerPosition(event);
    const context = event.currentTarget.getContext("2d");
    context?.lineTo(x, y);
    context?.stroke();
  };

  const endStroke = () => {
    if (!isDrawing.current) return;
    isDrawing.current = false;
    onChange(canvasRef.current?.toDataURL("image/png") ?? null);
  };

  const changeTypedName = (name: string) => {
    setTypedName(name);
    onChange(name.trim() || null);
  };

  return (
    <fieldset disabled={disabled} className="rounded-lg border border-[#DFDFEA]">
      <div className="flex items-start justify-between gap-3 border-b border-[#DFDFEA] px-3.5 py-3">
        <div>
          <legend className="body-sm-medium text-[#1D1A27]">Your signature</legend>
          <p className="mt-1 text-[11px] text-[#514A68]">
            Draw with your mouse or finger, or type your name.
          </p>
        </div>
        <div className="flex rounded bg-[#EEEEF4] p-0.5 body-xs" role="tablist">
          {(["draw", "type"] as const).map((option) => (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={mode === option}
              onClick={() => switchMode(option)}
              className={`rounded px-3 py-1.5 capitalize ${
                mode === option ? "bg-[#3C329D] text-white" : "text-[#514A68]"
              }`}>
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-[170px]">
        {uploadedImage ? (
          <img
            src={uploadedImage}
            alt="Uploaded signature"
            className="h-full w-full object-contain p-4"
          />
        ) : mode === "draw" ? (
          <canvas
            ref={canvasRef}
            aria-label="Signature drawing area"
            className="h-full w-full cursor-crosshair touch-none"
            onPointerDown={disabled ? undefined : startStroke}
            onPointerMove={continueStroke}
            onPointerUp={endStroke}
            onPointerLeave={endStroke}
          />
        ) : (
          <input
            value={typedName}
            onChange={(event) => changeTypedName(event.target.value)}
            placeholder="Type your full name"
            aria-label="Typed signature"
            className="h-full w-full bg-transparent px-6 text-center font-[cursive] text-3xl italic text-[#1D1A27] outline-none"
          />
        )}
        <button
          type="button"
          onClick={clear}
          className="absolute bottom-3 right-3 rounded bg-[#EEEEF4] px-2.5 py-1.5 body-xs text-[#363146]">
          Clear Signature
        </button>
      </div>
    </fieldset>
  );
};
