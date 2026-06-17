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
        <div className={`h-${height} w-${width} bg-gray-200 rounded`} />
        <div className="flex-1 mx-6 h-px bg-gray-200" />
        <div className={`h-${height} w-8 bg-gray-200 rounded`} />
      </div>
    ))}
  </div>
);
