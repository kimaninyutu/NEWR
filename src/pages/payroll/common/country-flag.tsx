import type { ReactNode } from "react";

export type FlagCode = "US" | "CA" | "NG" | "GB" | "FR";

/** Simplified flag artwork on a 20x20 canvas. */
const FLAGS: Record<FlagCode, ReactNode> = {
  US: (
    <>
      <rect width="20" height="20" fill="#fff" />
      {[0, 3, 6, 9, 12, 15, 18].map((y) => (
        <rect key={y} y={y} width="20" height="1.5" fill="#D22F27" />
      ))}
      <rect width="10" height="10.5" fill="#1E50A0" />
    </>
  ),
  CA: (
    <>
      <rect width="20" height="20" fill="#fff" />
      <rect width="5" height="20" fill="#D22F27" />
      <rect x="15" width="5" height="20" fill="#D22F27" />
      <path
        d="M10 5.5l1 2 1.6-.6-.5 2.6 1.6-1-.3 1.6 1.1.3-2.2 1.7.4 1.2-2.2-.4v2.6h-1v-2.6l-2.2.4.4-1.2-2.2-1.7 1.1-.3-.3-1.6 1.6 1-.5-2.6 1.6.6z"
        fill="#D22F27"
      />
    </>
  ),
  NG: (
    <>
      <rect width="20" height="20" fill="#fff" />
      <rect width="6.67" height="20" fill="#008751" />
      <rect x="13.33" width="6.67" height="20" fill="#008751" />
    </>
  ),
  GB: (
    <>
      <rect width="20" height="20" fill="#1E50A0" />
      <path d="M0 0l20 20M20 0L0 20" stroke="#fff" strokeWidth="4" />
      <path d="M0 0l20 20M20 0L0 20" stroke="#D22F27" strokeWidth="1.5" />
      <path d="M10 0v20M0 10h20" stroke="#fff" strokeWidth="6" />
      <path d="M10 0v20M0 10h20" stroke="#D22F27" strokeWidth="3.5" />
    </>
  ),
  FR: (
    <>
      <rect width="20" height="20" fill="#fff" />
      <rect width="6.67" height="20" fill="#1E50A0" />
      <rect x="13.33" width="6.67" height="20" fill="#D22F27" />
    </>
  ),
};

const hasFlag = (code: string | null): code is FlagCode => !!code && code in FLAGS;

/** The country's flag, or nothing for a code there is no artwork for. */
export const CountryFlag = ({ code, size = 18 }: { code: string | null; size?: number }) =>
  hasFlag(code) ? (
    <span
      className="inline-flex shrink-0 overflow-hidden rounded-full"
      style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
        {FLAGS[code]}
      </svg>
    </span>
  ) : null;
