import clsx from "clsx";

// The RollaPay mark traced and filled on a 2.4s loop (rollapay-loading.json);
// the timings live in index.css under "RollaPay loader".
const triangle =
  "M109.491 206.651H31.3349L0 136.573L10.5074 113.198L10.6389 112.893L39.1796 49.3925L67.0358 111.699L86.5537 155.347L106.565 200.102Z";
const slash = "M232.809 254.699H160.169L54.7385 0H118.923Z";

export function RollaLoader({
  size = 64,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 256 256"
      fill="none"
      className={clsx("rolla-loader shrink-0", className)}
    >
      <g transform="translate(128 128) scale(0.86) translate(-116.4 -127.35)">
        <path className="rolla-loader-triangle" pathLength={1} d={triangle} />
        <path className="rolla-loader-slash" pathLength={1} d={slash} />
      </g>
    </svg>
  );
}

// A page or section waiting on data: the loader centred in the space given
// by className, with an optional line under it. Without a message the label
// is read to screen readers only.
export function LoadingState({
  label = "Loading",
  message,
  size = 64,
  className,
}: {
  label?: string;
  message?: string;
  size?: number;
  className?: string;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      className={clsx(
        "flex flex-col items-center justify-center gap-4 text-center",
        className,
      )}
    >
      <RollaLoader size={size} />
      {message ? (
        <p className="body-sm text-(--color-text-body)">{message}</p>
      ) : (
        <span className="sr-only">{label}</span>
      )}
    </div>
  );
}
