export const Skeleton = ({
  number,
  height,
  width,
}: {
  number: number;
  height: number;
  width: number;
}) => (
  <div className="mt-4 space-y-3 animate-pulse">
    {[...Array(number)].map((_, i) => (
      <div key={i} className="flex items-center justify-between">
        <div
          style={{ height: `${height}px`, width: `${width}px` }}
          className={`bg-(--color-icon-button-disable) rounded`}
        />
        <div className="flex-1 mx-6 h-px bg-(--color-icon-button-disable)" />
        <div
          style={{ height: `${height}px`, width: `8px` }}
          className={`bg-(--color-icon-button-disable) rounded`}
        />
      </div>
    ))}
  </div>
);
