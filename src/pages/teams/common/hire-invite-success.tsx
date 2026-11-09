import SuccessModal from "@/components/shared/success-modal";

export default function HireInviteSuccess({
  name,
  workerType,
  onClose,
}: {
  name: string;
  workerType: "employee" | "contractor";
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-[2px]">
      <div className="bg-white rounded-xl w-[400px] p-2 shadow-xl">
        <SuccessModal
          isOpen
          title="Onboarding Invite Sent"
          message={`You have successfully invited ${name || `the ${workerType}`}.`}
          buttonText="Done"
          onClose={onClose}
        />
      </div>
    </div>
  );
}
