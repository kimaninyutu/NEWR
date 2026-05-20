const reviewText = [
  {
    id: 1,
    text: "By submitting, you confirm that all information provided is accurate and complete. Your application will be reviewed by our verification team, which typically takes 1-3 business days.",
  },
  {
    id: 2,
    text: "Once submitted, you will not be able to edit this information Please review carefully before proceeding.",
  },
];

const ReviewDocuments = () => {
  return (
    <div className="mb-8 space-y-5">
      <div className="bg-[#F9F9F9] rounded p-6">
        <h2 className="body-md-semibold text-(--color-text-heading) mb-4">
          Ready to Submit
        </h2>
        {reviewText.map((doc, idx) => (
          <ul
            className={`flex items-start gap-3 ${idx >= 2 ? "" : "mb-2"}`}
            key={doc.id}
          >
            <span className="w-1.5 h-1.5 shrink-0 mt-[6px] rounded-full bg-(--color-text-body)"></span>
            <li className="body-xs-medium text-(--color-text-body)">
              {doc.text}
            </li>
          </ul>
        ))}
      </div>
    </div>
  );
};

export default ReviewDocuments;
