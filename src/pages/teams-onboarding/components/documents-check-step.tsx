export const DocumentsCheckStep = ({
  waitingForWorker = false,
}: {
  waitingForWorker?: boolean;
}) => (
  <div className="text-center py-10">
    <div className="flex items-center justify-center flex-col">
      <h1 className="h5 font-bold text-(--color-text-heading)">
        {waitingForWorker
          ? "Waiting for documents to be re-uploaded"
          : "Rolla is reviewing Documents"}
      </h1>
      <p className="w-full max-w-[446px] body text-(--color-text-body) text-start mt-2">
        {waitingForWorker
          ? "The worker has been asked to replace rejected documents. Rolla will review the replacements when they are uploaded."
          : "We are currently reviewing the onboarding documents. You will receive a notification as soon as the review process is complete."}
      </p>
    </div>
    <div className="flex justify-center mt-8">
      <img src="/assets/reviewing-img.png" alt="" />
    </div>
  </div>
);
