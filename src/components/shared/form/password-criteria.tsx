import { cn } from "@/utils/utils";

interface PasswordCriteriaProps {
  password?: string;
}

const CriteriaItem = ({ label, isMet, isEmpty }: { label: string; isMet: boolean; isEmpty: boolean }) => {
  const isError = !isEmpty && !isMet;
  const isSuccess = !isEmpty && isMet;

  return (
    <div
      className={cn(
        "flex items-center gap-2 text-[13px] transition-colors",
        isSuccess ? "text-[#00A343]" : isError ? "text-[#F04C4C]" : "text-[#A8A3BC]"
      )}
    >
      {isSuccess ? (
        <div className="flex items-center justify-center w-5 h-5 bg-[#00A343] rounded-[4px] shrink-0">
          <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      ) : isError ? (
        <div className="flex items-center justify-center w-5 h-5 bg-[#F04C4C] rounded-[4px] shrink-0">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2.5 2.5L7.5 7.5M7.5 2.5L2.5 7.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      ) : (
        <div className="flex items-center justify-center w-5 h-5 bg-[#A8A3BC] rounded-[4px] shrink-0">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2.5 2.5L7.5 7.5M7.5 2.5L2.5 7.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      )}
      <span>{label}</span>
    </div>
  );
};

export const PasswordCriteria = ({ password = "" }: PasswordCriteriaProps) => {
  const criteria = [
    { label: "Min 8 Characters", test: (p: string) => p.length >= 8 },
    { label: "1 Upper Case", test: (p: string) => /[A-Z]/.test(p) },
    { label: "1 Number", test: (p: string) => /[0-9]/.test(p) },
    { label: "1 special character", test: (p: string) => /[^A-Za-z0-9]/.test(p) },
  ];

  const isEmpty = password.length === 0;

  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 mt-2">
      {criteria.map((c) => (
        <CriteriaItem
          key={c.label}
          label={c.label}
          isMet={c.test(password)}
          isEmpty={isEmpty}
        />
      ))}
    </div>
  );
};
