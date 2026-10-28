import Button from "@/components/shared/form/button";
import { useHiringMetadata } from "../../../hooks/hiring-form-context";

export type ContractorCoverage = "full" | "limited";

const plans = [
  {
    id: "full",
    price: "$325.00",
    icon: (
      <svg
        width="18"
        height="22"
        viewBox="0 0 18 22"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M11 1.26953V5.40007C11 5.96012 11 6.24015 11.109 6.45406C11.2049 6.64222 11.3578 6.7952 11.546 6.89108C11.7599 7.00007 12.0399 7.00007 12.6 7.00007H16.7305M11 16H5M13 12H5M17 8.98822V16.2C17 17.8802 17 18.7202 16.673 19.362C16.3854 19.9265 15.9265 20.3854 15.362 20.673C14.7202 21 13.8802 21 12.2 21H5.8C4.11984 21 3.27976 21 2.63803 20.673C2.07354 20.3854 1.6146 19.9265 1.32698 19.362C1 18.7202 1 17.8802 1 16.2V5.8C1 4.11984 1 3.27976 1.32698 2.63803C1.6146 2.07354 2.07354 1.6146 2.63803 1.32698C3.27976 1 4.11984 1 5.8 1H9.01178C9.74555 1 10.1124 1 10.4577 1.08289C10.7638 1.15638 11.0564 1.27759 11.3249 1.44208C11.6276 1.6276 11.887 1.88703 12.4059 2.40589L15.5941 5.59411C16.113 6.11297 16.3724 6.3724 16.5579 6.67515C16.7224 6.94356 16.8436 7.2362 16.9171 7.5423C17 7.88757 17 8.25445 17 8.98822Z"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke="#514A68"
        />
      </svg>
    ),
    benefits: [
      "Unlock global hiring",
      "Rolla acts as the Contractor of Records",
      "We assume full risk protection",
      "We manage full worker classification",
    ],
  },
  {
    id: "limited",
    price: "$50.00",
    icon: (
      <svg
        width="20"
        height="20"
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M19 13V14.2C19 15.8802 19 16.7202 18.673 17.362C18.3854 17.9265 17.9265 18.3854 17.362 18.673C16.7202 19 15.8802 19 14.2 19H5.8C4.11984 19 3.27976 19 2.63803 18.673C2.07354 18.3854 1.6146 17.9265 1.32698 17.362C1 16.7202 1 15.8802 1 14.2V13M5 6L10 1L15 6M10 1V13"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke="#3C329D"
        />
      </svg>
    ),
    benefits: [
      "Unlock global hiring",
      "Financial protection up to $25k",
      "Manages some misclassification cost",
      "You are the employer of records/client",
    ],
  },
] as const;

export default function CoverageOptions({
  onAdd,
  onViewDetails,
}: {
  onAdd: (coverage: ContractorCoverage) => void;
  onViewDetails?: (coverage: ContractorCoverage) => void;
}) {
  const metadata = useHiringMetadata();
  const availablePlans = plans.flatMap((plan) => {
    const option = metadata.coverage_options.find(
      (item) =>
        item.key ===
        (plan.id === "full" ? "full_coverage" : "limited_coverage"),
    );
    return option ? [{ ...plan, title: option.label }] : [];
  });
  return (
    <section className="bg-(--color-surface-primary) p-6 text-(--color-text-body)">
      <h2 className="mb-4 body-md-semibold text-[#363146]">Coverage options</h2>
      <div className="grid gap-6 sm:grid-cols-2">
        {availablePlans.map((plan) => (
          <article
            key={plan.id}
            className="flex flex-col rounded-md border border-(--color-primary) p-4"
          >
            <span className="mb-6 [&_svg]:size-6 [&_path]:stroke-current">
              {plan.icon}
            </span>
            <h3 className="body-sm-semibold text-[#363146]">{plan.title}</h3>
            <p className="my-6 body-md-semibold text-(--color-text-heading)">
              {plan.price}
            </p>
            <ul className="mb-6 flex-1 space-y-3 body-xs text-(--color-text-caption)">
              {plan.benefits.map((benefit, index) => {
                const included = plan.id === "full" || index === 0;
                return (
                  <li key={benefit} className="flex gap-2">
                    <span
                      aria-hidden="true"
                      className="text-xs-medium text-[#514A68]"
                    >
                      {included ? (
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 15 15"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M4.33317 7.33464L6.33317 9.33464L10.3332 5.33464M13.9998 7.33464C13.9998 11.0165 11.0151 14.0013 7.33317 14.0013C3.65127 14.0013 0.666504 11.0165 0.666504 7.33464C0.666504 3.65274 3.65127 0.667969 7.33317 0.667969C11.0151 0.667969 13.9998 3.65274 13.9998 7.33464Z"
                            stroke-width="1.33333"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke="#0DB200"
                          />
                        </svg>
                      ) : (
                        "—"
                      )}
                    </span>
                    {benefit}
                  </li>
                );
              })}
            </ul>
            <Button
              size="SMALL"
              color="WHITE"
              className="body-sm-semibold text-[#514A68]"
              onClick={() => onAdd(plan.id)}
            >
              Add Coverage
            </Button>
            <button
              type="button"
              className="mt-5 body-sm-semibold text-(--color-text-active)"
              disabled={!onViewDetails}
              onClick={() => onViewDetails?.(plan.id)}
            >
              View Details
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
