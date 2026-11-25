import Button from "@/components/shared/form/button";

/** A failed read: the API's message and a "Try again" that re-reads. */
export function ReadError({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) {
  return (
    <div className="space-y-4 py-6 text-center">
      <p role="alert" className="body-sm text-(--color-text-error)">
        {error}
      </p>
      <Button size="SMALL" className="mx-auto" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}
