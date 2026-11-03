import { useRef, useState, type PointerEvent } from "react";

export type SignatureInputMode = "draw" | "type" | "upload";

// Raw image files are checked before processing; the PNG we produce from them
// is far smaller and must stay under the 1 MB drawn-signature upload limit.
const MAX_SOURCE_BYTES = 5 * 1024 * 1024;
const MAX_OUTPUT_BYTES = 1024 * 1024;
export const SIGNATURE_UPLOAD_ACCEPT = "image/png,image/jpeg,image/webp";

export function useSignature(initialMode: SignatureInputMode = "draw") {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasDrawing, setHasDrawing] = useState(false);
  const [mode, setMode] = useState<SignatureInputMode>(initialMode);
  const [typed, setTyped] = useState("");
  const [uploaded, setUploaded] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [processing, setProcessing] = useState(false);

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

  /** Turns an uploaded image into a transparent PNG the same size as the drawing pad. */
  const upload = async (file: File | null | undefined) => {
    if (!file) return;
    setUploadError("");
    if (!SIGNATURE_UPLOAD_ACCEPT.split(",").includes(file.type)) {
      setUploadError("Upload a PNG, JPG or WebP image.");
      return;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      setUploadError("Signature images must be 5 MB or smaller.");
      return;
    }
    setProcessing(true);
    try {
      const png = await imageToSignaturePng(
        file,
        canvas.current?.width ?? 1000,
        canvas.current?.height ?? 300,
      );
      if (dataUrlBytes(png) > MAX_OUTPUT_BYTES) {
        setUploadError("This image is too detailed. Try a simpler image.");
        return;
      }
      setUploaded(png);
    } catch (failure) {
      setUploadError(
        failure instanceof NoInkError
          ? "We couldn't find a signature in this image. Use dark ink on a light background."
          : "We couldn't read that image. Try another file.",
      );
    } finally {
      setProcessing(false);
    }
  };

  const clear = () => {
    const element = canvas.current;
    if (element)
      element.getContext("2d")?.clearRect(0, 0, element.width, element.height);
    setHasDrawing(false);
    setTyped("");
    setUploaded(null);
    setUploadError("");
  };

  const hasSignature =
    mode === "draw"
      ? hasDrawing
      : mode === "upload"
        ? Boolean(uploaded)
        : Boolean(typed.trim());

  /** Uploads are sent exactly like drawn signatures: as a PNG image. */
  const signatureMode: "draw" | "type" = mode === "type" ? "type" : "draw";

  const value = () =>
    mode === "draw"
      ? (canvas.current?.toDataURL("image/png") ?? "")
      : mode === "upload"
        ? (uploaded ?? "")
        : typed.trim();

  return {
    canvas,
    mode,
    setMode,
    typed,
    setTyped,
    hasDrawing,
    uploaded,
    uploadError,
    processing,
    upload,
    hasSignature,
    signatureMode,
    start,
    move,
    stop,
    clear,
    value,
  };
}

class NoInkError extends Error {}

const dataUrlBytes = (dataUrl: string) =>
  Math.ceil(((dataUrl.length - dataUrl.indexOf(",") - 1) * 3) / 4);

async function imageToSignaturePng(file: File, width: number, height: number) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();

    const output = document.createElement("canvas");
    output.width = width;
    output.height = height;
    const context = output.getContext("2d");
    if (!context) throw new Error("Canvas unavailable");

    // Fit inside the pad with a small margin, keeping the aspect ratio.
    const padding = 0.05;
    const scale = Math.min(
      (width * (1 - padding * 2)) / image.naturalWidth,
      (height * (1 - padding * 2)) / image.naturalHeight,
    );
    const w = image.naturalWidth * scale;
    const h = image.naturalHeight * scale;
    context.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);

    // Photos and scans of a signature on paper come with a white/grey
    // background; make light pixels transparent so only the ink remains.
    const pixels = context.getImageData(0, 0, width, height);
    const data = pixels.data;
    let inkPixels = 0;
    for (let i = 0; i < data.length; i += 4) {
      const lightness = (data[i] + data[i + 1] + data[i + 2]) / 3;
      if (lightness > 215) data[i + 3] = 0;
      else if (lightness > 170)
        data[i + 3] = Math.round((data[i + 3] * (215 - lightness)) / 45);
      if (data[i + 3] > 128) inkPixels++;
    }
    // A blank or very light image would otherwise become a fully transparent
    // PNG and be accepted as a signature.
    if (inkPixels < 50) throw new NoInkError();
    context.putImageData(pixels, 0, 0);

    return output.toDataURL("image/png");
  } finally {
    URL.revokeObjectURL(url);
  }
}
