const SuccessCheckIcon = () => (
  <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="60" cy="60" r="50" stroke="#F1FDF6" strokeWidth="2" strokeDasharray="4 4" />
    <circle cx="60" cy="60" r="42" stroke="#E1FCEF" strokeWidth="2" />
    <circle cx="60" cy="60" r="34" stroke="#D1FADF" strokeWidth="2" />
    <circle cx="60" cy="60" r="22" fill="#4ADE80" />
    <path d="M53 60L58 65L68 53" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

interface ClientSuccessModalProps {
  isOpen: boolean;
  clientName: string;
  onDone: () => void;
}

export const ClientSuccessModal = ({ isOpen, clientName, onDone }: ClientSuccessModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
      <div className="bg-white rounded-lg w-[400px] p-8 shadow-xl flex flex-col items-center text-center" onClick={(e) => e.stopPropagation()}>
        <div className="w-full text-left mb-6">
          <h2 className="text-xl font-semibold text-[#1D1A27]">Client Added</h2>
        </div>
        
        <div className="my-8">
          <SuccessCheckIcon />
        </div>

        <p className="text-[#363146] text-sm mb-8">
          You have successfully added <span className="font-semibold">{clientName}</span>.
        </p>

        <button
          onClick={onDone}
          className="w-full py-3 rounded-lg font-semibold text-white bg-[#3C329D] hover:bg-[#342a8d] transition-colors text-sm"
        >
          Done
        </button>
      </div>
    </div>
  );
};
