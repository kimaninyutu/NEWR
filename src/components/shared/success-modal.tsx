const SuccessModal = ({
  message,
  title,
  onClose,
}: {
  message: string;
  isOpen: boolean;
  title?: string;
  onClose: () => void;
}) => {
  const handleDone = () => {
    onClose();
  };

  return (
    <div className="w-[373px] h-[393px]  px-6 py-5 space-y-6 text-center">
      <div className="w-full text-left mb-6">
        <h2 className="text-xl font-semibold text-[#1D1A27]">{title}</h2>
      </div>
      <div className="flex justify-center my-6">
        <div className="relative flex items-center justify-center w-40 h-40">
          <div className="absolute w-full h-full rounded-full bg-green-50 opacity-20 animate-ping"></div>
          <div className="absolute w-32 h-32 rounded-full bg-green-50 opacity-40"></div>
          <div className="absolute w-24 h-24 rounded-full bg-green-100 opacity-60"></div>

          <div className="relative w-16 h-16 bg-[#4ADE80] rounded-full flex items-center justify-center shadow-sm z-10">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-8 w-8 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="3"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>
      </div>
      <p className="body-sm text-(--color-text-body) text-start">{message}</p>
      <button
        onClick={handleDone}
        className="w-full py-3.5 rounded-lg bg-[#3C329D] body-sm font-medium text-white  transition-colors"
      >
        Done
      </button>
    </div>
  );
};

export default SuccessModal;
